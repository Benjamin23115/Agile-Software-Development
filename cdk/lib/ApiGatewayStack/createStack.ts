import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from "aws-cdk-lib/aws-lambda";

export interface ApiGatewayStackProps extends cdk.StackProps {
  lambdaFunctions: Record<string, lambda.IFunction>;
}

export class ApiGatewayStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: ApiGatewayStackProps) {
    super(scope, id, props);

    const api = new apigateway.RestApi(this, 'MainApi', {
      restApiName: 'AbstractApi',
    });

    // Create the /api base resource
    const apiResource = api.root.addResource('api');

    for (const [route, fn] of Object.entries(props.lambdaFunctions)) {
      // Add each route under /api
      const res = apiResource.addResource(route);
      res.addMethod('POST', new apigateway.LambdaIntegration(fn));
    }
  }
}
