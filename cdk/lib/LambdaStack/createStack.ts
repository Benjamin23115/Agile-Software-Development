import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { getApiRoutes } from '../ApiGatewayStack/createRoutes';

interface LambdaStackProps extends cdk.StackProps {
  table: dynamodb.Table;
}

export class LambdaStack extends cdk.Stack {
  public readonly lambdaFunctions: Record<string, lambda.Function>;

  constructor(scope: Construct, id: string, props: LambdaStackProps) {
    super(scope, id, props);

    this.lambdaFunctions = getApiRoutes(this);

    for (const fn of Object.values(this.lambdaFunctions)) {
      props.table.grantReadWriteData(fn);
      fn.addEnvironment('POI_TABLE', props.table.tableName);
    }
  }
}
