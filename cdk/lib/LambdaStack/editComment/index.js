import { CognitoJwtVerifier } from "aws-jwt-verify";
import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";

const client = new DynamoDBClient();

const verifier = CognitoJwtVerifier.create({
  userPoolId: import.meta.env.VITE_AWS_USER_POOL_ID,
  tokenUse: "id",
  clientId: import.meta.env.VITE_AWS_USER_POOL_CLIENT_ID,
});

export const handler = async (event) => {
  try {
    const { poiUUID, accessToken, commentUUID, newComment } = JSON.parse(event.payload);

    const decoded = await verifier.verify(accessToken);
    const username = decoded["cognito:username"];

    const pk = `point-of-interest-uuid-${poiUUID}`;
    const sk = `point-of-interest-comment-uuid-${commentUUID}`;

    await client.send(new PutItemCommand({
      TableName: "poi-table",
      Item: {
        PK: { S: pk },
        SK: { S: sk },
        comment: { S: newComment },
        username: { S: username },
        timestamp: { S: new Date().toISOString() },
      },
      ConditionExpression: "username = :u",
      ExpressionAttributeValues: {
        ":u": { S: username },
      },
    }));

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true }),
    };
  } catch {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to write comment" }),
    };
  }
};
