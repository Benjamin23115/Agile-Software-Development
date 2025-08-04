import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { ApiGatewayStack } from './ApiGatewayStack/createStack';
import { LambdaStack } from './LambdaStack/createStack';
import { DynamoDBStack } from './DynamoDBStack/createStack';

export class CdkStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const dynamoStack = new DynamoDBStack(this, 'DynamoDBStack');
    const lambdaStack = new LambdaStack(this, 'LambdaStack', { table: dynamoStack.table });
    new ApiGatewayStack(this, 'ApiGatewayStack', {
      lambdaFunctions: lambdaStack.lambdaFunctions,
    });
  }
}
