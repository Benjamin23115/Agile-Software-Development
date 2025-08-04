import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { QueryCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient();

export const handler = async (event) => {
  const { poiUUID } = JSON.parse(event.payload);

  const pk = `point-of-interest-uuid-${poiUUID}`;
  const skPrefix = "point-of-interest-comment-uuid";

  const params = {
    TableName: "poi-table",
    KeyConditionExpression: "PK = :pk and begins_with(SK, :skPrefix)",
    ExpressionAttributeValues: {
      ":pk": pk,
      ":skPrefix": skPrefix
    }
  };

  try {
    const data = await client.send(new QueryCommand(params));

    // Remove PK and SK from each item
    const sanitizedItems = (data.Items || []).map(({ PK, SK, ...rest }) => rest);

    return {
      statusCode: 200,
      body: JSON.stringify(sanitizedItems)
    };
  } catch {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to query comments" })
    };
  }
};
