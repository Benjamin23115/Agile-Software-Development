import { Construct } from "constructs";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as path from "path";

// MAKE CHANGES TO ABSTRACT LAMBDA CONSTRUCT HERE
export interface LambdaProps {
    environment?: { [key: string]: string };
}

export class Lambda extends Construct {
    public readonly lambdaFunction: lambda.Function;

    constructor(scope: Construct, codePath: string, props: LambdaProps) {
        const folderName = path.basename(codePath);
        super(scope, folderName);

        this.lambdaFunction = new lambda.Function(this, `${folderName}`, {
            runtime: lambda.Runtime.NODEJS_20_X,
            handler: 'index.handler',
            code: lambda.Code.fromAsset(codePath),
            functionName: `${folderName}`,
            environment: props.environment ?? {},
        });
    }
}
