import * as cdk from 'aws-cdk-lib/core';
import { Construct } from 'constructs';
// import * as sqs from 'aws-cdk-lib/aws-sqs';

import * as s3 from 'aws-cdk-lib/aws-s3'
import * as iam from 'aws-cdk-lib/aws-iam'
import * as lambda from 'aws-cdk-lib/aws-lambda'
import * as s3n from 'aws-cdk-lib/aws-s3-notifications'
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb'


export class InfraStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    //S3 buckket
    const balancestatus3 = new s3.Bucket(this,'s3bucketlogicalid',{
      bucketName:'amzn-cdk-s3-bucket-001'
    })

    //IAM role
    const iambalancestatusrole = new iam.Role(this,'iambalancerole',{
      roleName:'Demo_banking_role',
      description:'role for lambda to access s3 bucket',
      assumedBy:new iam.ServicePrincipal('lambda.amazonaws.com')
    })
    iambalancestatusrole.addManagedPolicy(iam.ManagedPolicy.fromAwsManagedPolicyName('AmazonS3FullAccess'))
    //DynamoDb table
    const orderTable = new dynamodb.Table(this, 'OrderTable', {
      tableName: "Demo_banking_Table",
      partitionKey: { name: 'CustomerID', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'Product', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY 
    })

    //Lambda function
    const bankinglambdafunction = new lambda.Function(this,'lambdalogicalid',{
      functionName: "Demo_Banking_function",
      handler:'lambda_function.lambda_handler',
      runtime:lambda.Runtime.PYTHON_3_10,
      code:lambda.Code.fromAsset('../services/'),
      environment: {
        TABLE_NAME: orderTable.tableName
      }
    })
    balancestatus3.grantRead(bankinglambdafunction);

    orderTable.grantWriteData(bankinglambdafunction)

    //EventNotification
    balancestatus3.addEventNotification(s3.EventType.OBJECT_CREATED,new s3n.LambdaDestination(bankinglambdafunction),{ suffix: '.json' });

    
  }
}
