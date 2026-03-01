#  S3 → Lambda → DynamoDB Event-Driven Pipeline (AWS CDK)

##  Project Overview

This project implements a fully serverless, event-driven data ingestion pipeline on AWS using AWS CDK (TypeScript).

When a JSON file is uploaded to an S3 bucket:

- S3 automatically triggers a Lambda function
- Lambda reads and validates the JSON file
- The data is stored in DynamoDB

The system is fully event-driven and does not use API Gateway.

---

##  Architecture

Resources provisioned:

- S3 Bucket (Object upload trigger)
- Lambda Function (Python)
- DynamoDB Table (On-Demand Billing)
- IAM Role with Least Privilege
- S3 Event Notification Configuration

Flow:

S3 (JSON Upload)
->
Lambda (Process & Validate)
->
DynamoDB (Store Records)

---

##  Project Structure

This repository uses two main folders:

- `infra/` → Contains AWS CDK stack code
- `services/` → Contains Lambda function code

Structure:

```
project-root/
│
├── infra/
│   ├── bin/
│   │   └── infra.ts
│   └── lib/
│       └── infra-stack.ts
│
├── services/
│   └── lambda_function.py
│
└── README.md
```

---

##  Expected JSON Format

Uploaded files must follow this structure:

```json
{
  "CustomerID": "02",
  "Product": "Coffee",
  "Address": "1602 Prestige Tranquility",
  "Quantity": "5"
}
```

---

#  Deployment Guide

## 🔹 Step 1: Create CDK App

```
cdk init app --language typescript
```

---

## 🔹 Step 2: Copy Project Files

After running the init command:

1. Copy `infra-stack.ts` into:

   ```
   lib/
   ```

2. Copy `infra.ts` into:

   ```
   bin/
   ```

3. Create a folder named:

   ```
   services/
   ```

   Then copy `lambda_function.py` inside it.

Your final folder structure should look like this:

```
infra/
  ├── bin/infra.ts
  └── lib/infra-stack.ts

services/
  └── lambda_function.py
```

---

## 🔹 Step 3: Install Dependencies

```
npm install aws-cdk-lib constructs
```

---

## 🔹 Step 4: Bootstrap (First Time Per Account)

```
cdk bootstrap
```

---

## 🔹 Step 5: Synthesize CloudFormation Template

```
cdk synth
```

---

## 🔹 Step 6: Deploy the Stack

```
cdk deploy
```

Confirm when prompted.

After deployment:

- An S3 bucket will be created
- A Lambda function will be created
- A DynamoDB table will be created
- S3 event trigger will be configured automatically

---

#  Testing

1. Go to the created S3 bucket
2. Upload a JSON file in the required format
3. Check:
   - CloudWatch Logs for Lambda execution
   - DynamoDB table for inserted data

If successful, the item will appear in DynamoDB.

---

#  Destroy Stack (Clean Up)

To delete all deployed resources:

```
cdk destroy
```

---

# Learning Outcomes

This project demonstrates:

- Event-driven architecture
- Infrastructure as Code using AWS CDK
- IAM least privilege implementation
- Environment variable configuration
- S3 event notifications
- DynamoDB integration
- Serverless pipeline design
