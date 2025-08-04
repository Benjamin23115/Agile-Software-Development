import { CognitoJwtVerifier } from "aws-jwt-verify";
import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";
import { v4 as uuidv4 } from "uuid";

const client = new DynamoDBClient();

const verifier = CognitoJwtVerifier.create({
  userPoolId: import.meta.env.VITE_AWS_USER_POOL_ID,
  tokenUse: "id",
  clientId: import.meta.env.VITE_AWS_USER_POOL_CLIENT_ID,
});

export const handler = async (event) => {
  try {
    const { poiUUID, accessToken, comment } = JSON.parse(event.payload);

    const decoded = await verifier.verify(accessToken);

    const commentUUID = uuidv4();
    const pk = `point-of-interest-uuid-${poiUUID}`;
    const sk = `point-of-interest-comment-uuid-${commentUUID}`;
    const username = decoded["cognito:username"] || "anonymous";

    const item = {
      PK: { S: pk },
      SK: { S: sk },
      comment: { S: comment },
      username: { S: username },
      timestamp: { S: new Date().toISOString() },
    };

    await client.send(new PutItemCommand({
      TableName: "poi-table",
      Item: item,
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
