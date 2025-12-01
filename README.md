🤖 Smart Gallery: Serverless AI Image Recognition

A full-stack, event-driven cloud application that uses Computer Vision to automatically tag and categorize images. Built with React, Python, Terraform, and AWS.

🚀 Live Demo

View Live Application
(Note: This is a demo link. If it is down, the project has been spun down to save costs.)

🏗️ Architecture

This project leverages a Serverless architecture to ensure zero cost when idle and infinite scalability during bursts of traffic.

Frontend (React + Vite): Uploads images directly to S3 (bypassing the server for speed).

S3 Bucket (Storage): Stores the raw images and triggers an event notification.

AWS Lambda (Compute): Captures the S3 event and sends the image to Amazon Rekognition.

Amazon Rekognition (AI): Analyzes the image for labels ("Dog", "Outdoors") and emotions ("Happy").

Amazon DynamoDB (Database): Stores the image metadata and AI tags for fast retrieval.

CloudFront (CDN): (Optional) Caches the frontend for global low-latency access.

🛠️ Tech Stack

Infrastructure as Code: Terraform

Cloud Provider: AWS (Free Tier eligible)

Frontend: React, Vite, AWS SDK v3

Backend: Python 3.9 (Boto3)

AI/ML: Amazon Rekognition

Database: DynamoDB (On-Demand Capacity)

Storage: Amazon S3

✨ Key Features

Event-Driven Processing: No servers running 24/7. The backend only "wakes up" when an image is uploaded.

Automated Tagging: Uses Deep Learning to detect objects, scenes, and facial emotions with >90% confidence.

Infrastructure as Code: The entire environment (IAM roles, Buckets, Tables, Functions) is provisioned via Terraform, ensuring reproducibility.

Secure Storage: Uses S3 Block Public Access configurations and least-privilege IAM policies.

⚙️ How to Run Locally

Prerequisites

Node.js & npm

Terraform installed

AWS CLI configured with Administrator access

1. Provision Infrastructure

cd terraform
terraform init
terraform apply
# Type 'yes' to confirm. This creates the S3 buckets, DynamoDB table, and Lambda function.


2. Configure Frontend

Create a .env.local file in the frontend directory with the outputs from Terraform:

VITE_AWS_REGION=us-east-1
VITE_UPLOAD_BUCKET_NAME=smart-gallery-uploads-xxxxxx
VITE_TABLE_NAME=smart-gallery-metadata
VITE_ACCESS_KEY_ID=YOUR_AWS_ACCESS_KEY
VITE_SECRET_ACCESS_KEY=YOUR_AWS_SECRET_KEY


3. Start the App

cd frontend
npm install
npm run dev


📂 Project Structure

smart-gallery/
├── backend/             # Python Lambda function code
│   └── main.py          # The AI processing logic
├── frontend/            # React application
│   ├── src/             # Components and CSS
│   └── vite.config.js   # Build configuration
├── terraform/           # Infrastructure as Code
│   ├── main.tf          # Provider setup
│   ├── lambda.tf        # Function & S3 Triggers
│   ├── storage.tf       # S3 Buckets & Policies
│   ├── database.tf      # DynamoDB definitions
│   └── iam.tf           # Security roles & policies
└── README.md


🧠 Lessons Learned & Decisions

Why Lambda over EC2?
Since image uploads are sporadic, running an EC2 instance 24/7 would be a waste of money. Lambda allows us to pay only for the milliseconds of compute used to process an image.

Why DynamoDB?
We need a fast key-value store to map ImageID -> Tags. DynamoDB's "On-Demand" mode fits the serverless model perfectly compared to RDS.

Handling AWS SDK v3 Compatibility:
Encountered issues with Vite and the AWS SDK stream handling (getReader error). Solved by configuring the S3 Client with requestChecksumCalculation: "WHEN_REQUIRED".

🛡️ Security Note

This project uses IAM Access Keys in the frontend for demonstration simplicity. In a production enterprise environment, I would upgrade this to use Amazon Cognito Identity Pools to exchange temporary tokens for guest users, keeping long-term credentials out of the browser.