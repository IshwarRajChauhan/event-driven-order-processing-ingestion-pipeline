import json
import boto3
import os
from decimal import Decimal

s3 = boto3.client("s3")
dynamodb = boto3.resource("dynamodb")

TABLE_NAME = os.environ["TABLE_NAME"]
table = dynamodb.Table(TABLE_NAME)

def lambda_handler(event, context):
    try:
        # Extract S3 details from event
        bucket_name = event['Records'][0]['s3']['bucket']['name']
        object_key = event['Records'][0]['s3']['object']['key']

        # Get file from S3
        response = s3.get_object(Bucket=bucket_name, Key=object_key)
        file_content = response['Body'].read().decode("utf-8")
        data = json.loads(file_content)

        # Validate required fields
        required_fields = ["CustomerID", "Product", "Address", "Quantity"]
        for field in required_fields:
            if field not in data:
                raise ValueError(f"Missing required field: {field}")

        customer_id = data["CustomerID"]
        product = data["Product"]
        address = data["Address"]

        # Convert Quantity to number
        quantity = Decimal(data["Quantity"])

        # Store in DynamoDB
        table.put_item(
            Item={
                "CustomerID": customer_id,
                "Product": product,
                "Address": address,
                "Quantity": quantity
            }
        )

        print(f"Stored order for CustomerID: {customer_id}")

        return {
            "statusCode": 200,
            "body": json.dumps({"message": "Order stored successfully"})
        }

    except Exception as e:
        print("Error:", str(e))
        return {
            "statusCode": 500,
            "body": json.dumps({"error": str(e)})
        }