// index.js

import { readFileSync } from "fs";
import { v4 as uuidv4 } from "uuid";
import {
    DynamoDBClient,
    DescribeTableCommand,
    UpdateTableCommand,
    BatchWriteItemCommand
} from "@aws-sdk/client-dynamodb";
import { fromSSO } from "@aws-sdk/credential-provider-sso";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

// Polyfill __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const REGION = "eu-central-1";
const TABLE_NAME = "poi-table"; // DynamoDB table name
const FILE_NAME = join(__dirname, "dynamo_ready_data.json");
const PROFILE = "ASDSS2025-Group28-user"; // Your SSO profile name

/**
 * ITEM_TYPE must be either:
 *   "point-of-interest"
 *   or
 *   "horseback-recommendations"
 *
 * Set as an environment variable before running, e.g.:
 *   ITEM_TYPE=horseback-recommendations node index.js
 */

// TODO: UPDATE
const ITEM_TYPE = "point-of-interest";
if (!ITEM_TYPE || !["point-of-interest", "horseback-recommendations"].includes(ITEM_TYPE)) {
    console.error(
        `❌ Environment variable ITEM_TYPE must be set to either "point-of-interest" or "horseback-recommendations".`
    );
    process.exit(1);
}

// Create a single shared DynamoDB client
const client = new DynamoDBClient({
    region: REGION,
    credentials: fromSSO({ profile: PROFILE })
});

/**
 * Describe the table to fetch its current schema, including any GSIs.
 */
async function describeTable(tableName) {
    const cmd = new DescribeTableCommand({ TableName: tableName });
    const resp = await client.send(cmd);
    return resp.Table;
}

/**
 * Ensure that a GSI named "CategoryMoodIndex" exists on the table.
 * If it doesn't, issue an UpdateTable to create it and wait until it becomes ACTIVE.
 *
 * NOTE: Since the table uses PAY_PER_REQUEST billing, we must omit
 *       any ProvisionedThroughput block from the GSI definition.
 */
async function ensureCategoryMoodGSIExists(tableName) {
    const tableDesc = await describeTable(tableName);
    const existingIndexes = tableDesc.GlobalSecondaryIndexes || [];
    const found = existingIndexes.some(
        idx => idx.IndexName === "CategoryMoodIndex"
    );
    if (found) {
        console.log("→ GSI 'CategoryMoodIndex' already exists. Skipping creation.");
        return;
    }

    console.log("→ Creating GSI 'CategoryMoodIndex' on table", tableName);

    const updateParams = {
        TableName: tableName,
        AttributeDefinitions: [
            // Declare "category" and "mood" if not already in schema
            { AttributeName: "category", AttributeType: "S" },
            { AttributeName: "mood", AttributeType: "S" }
        ],
        GlobalSecondaryIndexUpdates: [
            {
                Create: {
                    IndexName: "CategoryMoodIndex",
                    KeySchema: [
                        { AttributeName: "category", KeyType: "HASH" },
                        { AttributeName: "mood", KeyType: "RANGE" }
                    ],
                    Projection: {
                        ProjectionType: "ALL"
                    }
                    // No ProvisionedThroughput because BillingMode is PAY_PER_REQUEST
                }
            }
        ]
    };

    const updateCmd = new UpdateTableCommand(updateParams);
    const updateResp = await client.send(updateCmd);
    console.log("→ UpdateTable response:", updateResp);

    // Poll until the new GSI becomes ACTIVE
    let indexStatus = "CREATING";
    while (indexStatus !== "ACTIVE") {
        await new Promise(resolve => setTimeout(resolve, 5000)); // 5-second delay
        const currentDesc = await describeTable(tableName);
        const gsi = currentDesc.GlobalSecondaryIndexes?.find(
            i => i.IndexName === "CategoryMoodIndex"
        );
        indexStatus = gsi ? gsi.IndexStatus : "UNKNOWN";
        console.log(`   → Waiting for GSI to become ACTIVE, current status: ${indexStatus}`);
    }
    console.log("→ GSI 'CategoryMoodIndex' is now ACTIVE.");
}

/**
 * Map a JSON‐formatted DynamoDB item from the input file to a DynamoDB PutRequest Item.
 *
 * Input JSON keys look like:
 *   "Category": { "S": "Restaurant" },
 *   "Mood":     { "S": "Calm" },
 *   "Name":     { "S": "La Tavola" },
 *   "Address":  { "SS": ["Hauptplatz 1"] },
 *   etc.
 *
 * We will:
 *   • Always add PK & SK & UUID for our primary key logic, using ITEM_TYPE:
 *       PK: `${ITEM_TYPE}-uuid-${uuid}`
 *       SK: `${ITEM_TYPE}`
 *   • If a "Category" field exists and has an "S" string, add lowercase "category" attribute
 *   • If a "Mood"    field exists and has an "S" string, add lowercase "mood" attribute
 *   • Copy all other top‐level keys verbatim (the JSON is already valid DynamoDB AttributeValue shapes)
 *
 * If neither Category nor Mood is present (or if they are malformed), we still write the item
 * minus those GSI fields.
 */
function mapJsonToDynamoItem(jsonItem) {
    // jsonItem is already in DynamoDB JSON format: keys → { "S": "...", "N": "...", "SS": [...], etc. }

    // Generate new UUID for PK
    const uuid = uuidv4();

    // Build the base PK/SK/UUID
    const item = {
        // Partition key: e.g. "point-of-interest-uuid-<UUID>" or "horseback-recommendations-uuid-<UUID>"
        PK: { S: `${ITEM_TYPE}-uuid-${uuid}` },
        // Sort key: equal to the type, either "point-of-interest" or "horseback-recommendations"
        SK: { S: ITEM_TYPE },
        // Additional unique ID
        UUID: { S: uuid }
    };

    // If a "Category" attribute exists and has an "S" string, add "category"
    if (
        typeof jsonItem.Category === "object" &&
        typeof jsonItem.Category.S === "string"
    ) {
        item.category = { S: jsonItem.Category.S };
    }

    // If a "Mood" attribute exists and has an "S" string, add "mood"
    if (
        typeof jsonItem.Mood === "object" &&
        typeof jsonItem.Mood.S === "string"
    ) {
        item.mood = { S: jsonItem.Mood.S };
    }

    // Copy every attribute from jsonItem into `item`, except skip "Category" & "Mood"
    for (const [key, value] of Object.entries(jsonItem)) {
        if (key === "Category" || key === "Mood") {
            continue;
        }
        // We assume `value` is already in one of the DynamoDB JSON forms:
        //   { "S": "..." }, { "N": "..." }, { "BOOL": true }, { "SS": [...] }, etc.
        item[key] = value;
    }

    return item;
}

/**
 * Read the JSON file, ensure the GSI exists, map each record, and batch-write to DynamoDB.
 */
const uploadData = async () => {
    try {
        // 1) Ensure the GSI exists and is ACTIVE
        await ensureCategoryMoodGSIExists(TABLE_NAME);

        // 2) Read raw JSON from file
        const rawData = readFileSync(FILE_NAME, "utf8");
        const originalItems = JSON.parse(rawData);

        // 3) Map each JSON object to a DynamoDB Item with required attributes
        //    Skip items that aren’t valid JSON objects
        const structuredItems = originalItems
            .map(jsonItem => {
                if (typeof jsonItem !== "object" || jsonItem === null) {
                    console.warn(`⚠️ Skipping non-object item: ${JSON.stringify(jsonItem)}`);
                    return null;
                }
                try {
                    return mapJsonToDynamoItem(jsonItem);
                } catch (err) {
                    console.warn(`⚠️ Skipping item due to mapping error: ${err.message}`);
                    return null;
                }
            })
            .filter(item => item !== null);

        // 4) Batch-write items in groups of 25
        for (let i = 0; i < structuredItems.length; i += 25) {
            const slice = structuredItems.slice(i, i + 25);
            const requests = slice.map(item => ({
                PutRequest: { Item: item }
            }));

            const batchCmd = new BatchWriteItemCommand({
                RequestItems: {
                    [TABLE_NAME]: requests
                }
            });

            try {
                const resp = await client.send(batchCmd);
                if (
                    resp.UnprocessedItems &&
                    Object.keys(resp.UnprocessedItems).length > 0
                ) {
                    console.warn("⚠️ Unprocessed items in this batch:", resp.UnprocessedItems);
                } else {
                    console.log(`✓ Batch ${Math.floor(i / 25) + 1} uploaded successfully.`);
                }
            } catch (err) {
                console.error(`✗ Error in batch ${Math.floor(i / 25) + 1}:`, err);
            }
        }

        console.log("✔ All data uploaded.");
    } catch (mainErr) {
        console.error("Fatal error during upload:", mainErr);
    }
};

uploadData();
