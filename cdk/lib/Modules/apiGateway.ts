import { Construct } from 'constructs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';

export interface MyApiGatewayProps {
  routes: { [route: string]: lambda.IFunction };
  apiName: string;
}

export class MyApiGateway extends Construct {
  constructor(scope: Construct, id: string, props: MyApiGatewayProps) {
    super(scope, id);

    const api = new apigateway.RestApi(this, 'RestApi', {
      restApiName: props.apiName,
    });

    for (const [path, lambdaFn] of Object.entries(props.routes)) {
      const res = api.root.addResource(path);
      res.addMethod('POST', new apigateway.LambdaIntegration(lambdaFn));
    }
  }
}
