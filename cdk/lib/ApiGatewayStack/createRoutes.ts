import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';

import { GetRecommendations } from '../LambdaStack/getRecommendations/lambda';
import { AddComment } from '../LambdaStack/addComment/lambda';
import { GetComments } from '../LambdaStack/getComments/lambda';
import { EditComment } from '../LambdaStack/editComment/lambda';
import { RemoveComment } from '../LambdaStack/removeComment/lambda';

const lambdaConstructs = [GetRecommendations, AddComment, GetComments, EditComment, RemoveComment];

// Convert PascalCase class name to camelCase route name
const toRouteName = (constructName: string) =>
  constructName.replace(/Lambda$/, '').replace(/^./, (c) => c.toLowerCase());

export const getApiRoutes = (scope: Construct): Record<string, lambda.Function> => {
  return Object.fromEntries(
    lambdaConstructs.map((LambdaClass) => {
      const route = toRouteName(LambdaClass.name);
      const lambda = new LambdaClass(scope, route);
      return [route, lambda.lambdaFunction];
    })
  );
};
