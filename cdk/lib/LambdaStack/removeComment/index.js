import { CognitoJwtVerifier } from "aws-jwt-verify";
import { DynamoDBClient, DeleteItemCommand, GetItemCommand } from "@aws-sdk/client-dynamodb";

const client = new DynamoDBClient();

const verifier = CognitoJwtVerifier.create({
  userPoolId: import.meta.env.VITE_AWS_USER_POOL_ID,
  tokenUse: "id",
  clientId: import.meta.env.VITE_AWS_USER_POOL_CLIENT_ID,
});

export const handler = async (event) => {
  try {
    const { poiUUID, accessToken, commentUUID } = JSON.parse(event.payload);


    const decoded = await verifier.verify(accessToken);
    const username = decoded["cognito:username"];

    const pk = `point-of-interest-uuid-${poiUUID}`;
    const sk = `point-of-interest-comment-uuid-${commentUUID}`;

    const getResult = await client.send(new GetItemCommand({
      TableName: "poi-table",
      Key: {
        PK: { S: pk },
        SK: { S: sk },
      },
      ProjectionExpression: "username"
    }));

    const item = getResult.Item;

    if (!item || item.username?.S !== username) {
      throw new Error(); // return generic failure
    }

    await client.send(new DeleteItemCommand({
      TableName: "poi-table",
      Key: {
        PK: { S: pk },
        SK: { S: sk },
      },
    }));

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true }),
    };
  } catch {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to delete comment" }),
    };
  }
};
