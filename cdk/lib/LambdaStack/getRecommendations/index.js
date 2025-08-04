// index.js

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  QueryCommand
} from "@aws-sdk/lib-dynamodb";

/**
 * Create a single, shared DynamoDBDocumentClient (cold‐start only).
 */
const rawClient = new DynamoDBClient({
  // (Region & credentials will be auto‐picked from environment/IAM role)
});
const docClient = DynamoDBDocumentClient.from(rawClient);

/**
 * queryByCategoryMoodAndSk:
 *   Queries the GSI "CategoryMoodIndex" for items matching:
 *     categoryAttr = userCategory
 *   AND moodAttr     = userMood
 *   Then applies a FilterExpression on SKAttr = skValue
 *   to only return items of the desired type (point‐of‐interest or horseback‐recommendations).
 *
 * @param {Object} params
 * @param {string} params.tableName      - DynamoDB table name
 * @param {string} params.indexName      - GSI name (e.g. "CategoryMoodIndex")
 * @param {string} params.categoryAttr   - Attribute name for category (GSI HASH)
 * @param {string} params.moodAttr       - Attribute name for mood (GSI RANGE)
 * @param {string} params.skAttr         - Attribute name for the sort key (e.g. "SK")
 * @param {string} params.userCategory   - Exact category value to match
 * @param {string} params.userMood       - Exact mood value to match
 * @param {string} params.skValue        - Exact SK value to filter on (post‐filter)
 * @returns {Promise<Array<Object>>}      - Array of matching DynamoDB items
 */
async function queryByCategoryMoodAndSk({
  tableName,
  indexName,
  categoryAttr,
  moodAttr,
  skAttr,
  userCategory,
  userMood,
  skValue
}) {
  let items = [];
  let lastEvaluatedKey = undefined;

  const expressionAttributeNames = {
    "#CAT": categoryAttr,
    "#M": moodAttr,
    "#SK": skAttr
  };

  const expressionAttributeValues = {
    ":catVal": userCategory,
    ":moodVal": userMood,
    ":skVal": skValue
  };

  // Build the base parameters for Query on the GSI
  const baseParams = {
    TableName: tableName,
    IndexName: indexName,
    KeyConditionExpression: "#CAT = :catVal AND #M = :moodVal",
    FilterExpression: "#SK = :skVal",
    ExpressionAttributeNames: expressionAttributeNames,
    ExpressionAttributeValues: expressionAttributeValues
  };

  do {
    const params = {
      ...baseParams,
      ExclusiveStartKey: lastEvaluatedKey
    };
    const resp = await docClient.send(new QueryCommand(params));
    if (resp.Items) {
      items.push(...resp.Items);
    }
    lastEvaluatedKey = resp.LastEvaluatedKey;
  } while (lastEvaluatedKey);

  return items;
}

export const handler = async (event) => {
  try {
    // 1) Parse inputs: isArabicUser, userCategory, userMood
    let isArabicUser, userCategory, userMood;

    if (event.queryStringParameters) {
      // HTTP GET case:
      isArabicUser = event.queryStringParameters.isArabicUser;
      userCategory = event.queryStringParameters.userCategory;
      userMood = event.queryStringParameters.userMood;
    } else if (event.body) {
      // HTTP POST (JSON) case:
      const body =
        typeof event.body === "string" ? JSON.parse(event.body) : event.body;
      isArabicUser = body.isArabicUser;
      userCategory = body.userCategory;
      userMood = body.userMood;
    } else {
      throw new Error(
        "Must provide isArabicUser, userCategory, userMood via queryStringParameters or JSON body"
      );
    }

    // Normalize isArabicUser to a boolean
    if (typeof isArabicUser === "string") {
      isArabicUser = isArabicUser.toLowerCase() === "true";
    } else {
      isArabicUser = Boolean(isArabicUser);
    }

    if (
      userCategory == null ||
      userMood == null ||
      isArabicUser == null
    ) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          message:
            "Missing one or more required parameters: isArabicUser, userCategory, userMood"
        })
      };
    }

    // 2) Determine which SK value to filter by
    let skValue;
    if (isArabicUser) {
      // Arabic user → horseback‐recommendations
      skValue = "horseback-recommendations";
    } else {
      // “Normal” user → point‐of‐interest
      skValue = "point-of-interest";
    }

    // 3) Read constants for table and index names, and attribute names
    const tableName = "poi-table";              // Your DynamoDB table
    const indexName = "CategoryMoodIndex";      // GSI name
    const categoryAttr = "category";               // GSI HASH key
    const moodAttr = "mood";                   // GSI RANGE key
    const skAttr = "SK";                     // Main table’s sort key

    // 4) Query the GSI for (category = userCategory AND mood = userMood),
    //    then post‐filter by SK = skValue
    const rawItems = await queryByCategoryMoodAndSk({
      tableName,
      indexName,
      categoryAttr,
      moodAttr,
      skAttr,
      userCategory,
      userMood,
      skValue
    });

    // 5) Strip PK & SK from each item before returning
    const finalItems = rawItems.map((item) => {
      const copy = { ...item };
      delete copy.PK;
      delete copy.SK;
      return copy;
    });

    // 6) Return success response
    return {
      statusCode: 200,
      body: JSON.stringify({
        matchedCount: finalItems.length,
        items: finalItems
      })
    };
  } catch (err) {
    console.error("Error in Lambda:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: "Internal server error",
        error: err.message
      })
    };
  }
};
