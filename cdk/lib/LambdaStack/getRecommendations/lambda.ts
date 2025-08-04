import { Construct } from 'constructs';
import { Lambda } from '../../Modules/lambda';

export class GetRecommendations extends Construct {
  public readonly lambdaFunction;

  constructor(scope: Construct, id: string) {
    super(scope, id);

    const codePath = __dirname;

    const lambda = new Lambda(this, codePath, {
    });

    this.lambdaFunction = lambda.lambdaFunction;
  }
}
