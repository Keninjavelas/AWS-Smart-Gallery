# 🤖 Smart Gallery — Serverless AI Image Recognition

![Smart Gallery screenshot](./image.png)

A full‑stack, event‑driven cloud application that uses Computer Vision to automatically tag and categorize images. Built with React, Python, Terraform, and AWS.

---

## 🚀 Live Demo

**View Live Application:**  
http://smart-gallery-frontend-c141e9d6.s3-website-us-east-1.amazonaws.com

> Note: This is a demo endpoint. If it is down the project may have been shut down to reduce costs.

---

GitHub Copilot Chat Assistant

## Table of contents
- [Architecture](#architecture)  
- [Components](#components)  
- [Tech stack](#tech-stack)  
- [Key features](#key-features)  
- [Run locally](#run-locally)  
- [Project structure](#project-structure)  
- [Learnings & decisions](#learnings--decisions)  
- [Security note](#security-note)  
- [About](#about)

---

## Architecture
A serverless, event-driven architecture optimized for cost efficiency, automatic scaling, and minimal operational overhead. The system processes user uploads in near real-time and persists metadata for search and display.

Goals
- Minimize idle costs (pay-per-use compute)  
- Auto-scale to handle traffic spikes  
- Keep the data plane simple and resilient  
- Enforce least-privilege security boundaries

Flow (high level)
```
User
  ↓
React Frontend (Vite) — direct upload
  ↓
Amazon S3 (object storage) — emits S3 PUT events
  ↓
AWS Lambda (Python) — event processor
  ↓
Amazon Rekognition — image analysis (labels, faces, emotions)
  ↓
Amazon DynamoDB — metadata & tagging storage
```
Optional: CloudFront in front of the static site for global CDN, caching, and TLS termination.

---

## Components
- Frontend (React + Vite)  
  - Directly uploads images to S3 (reduces server bandwidth & latency).  
  - Displays image gallery and tag metadata fetched from DynamoDB.

- Amazon S3 (Storage)  
  - Stores original images and triggers event notifications on object creation.  
  - Enforce encryption-at-rest and Block Public Access.

- AWS Lambda (Compute)  
  - Triggered by S3 events; orchestrates calls to Rekognition and persists results.  
  - Implemented in Python using Boto3.

- Amazon Rekognition (AI)  
  - Provides automated image labeling, object detection, and facial analysis.

- Amazon DynamoDB (Database)  
  - Stores image metadata, tags, confidence scores, timestamps, and user references.  
  - On-demand capacity for unpredictable workloads.

- CloudFront (optional CDN)  
  - Distributes static frontend globally and can help mitigate DDoS with AWS WAF.

---

## Tech stack
| Layer / Concern    | Technology / Tool                     | Notes |
|--------------------|----------------------------------------|-------|
| Infrastructure     | Terraform                              | Infrastructure-as-Code, reproducible deployments |
| Cloud              | AWS                                    | Core cloud provider |
| Frontend           | React, Vite, AWS SDK v3                | Client app, direct S3 uploads |
| Backend (compute)  | AWS Lambda (Python 3.9), Boto3         | Event-driven processing |
| AI / ML            | Amazon Rekognition                     | Labels, faces, emotions |
| Database           | Amazon DynamoDB (On-Demand)            | Low-latency metadata store |
| Storage            | Amazon S3                              | Object storage for uploads |
| Distribution       | Amazon CloudFront (optional)           | CDN, TLS, caching |

---

## Key features
- Event-driven processing — compute runs only on demand (cost-effective).  
- Automated image tagging — Rekognition extracts labels, faces, and emotions.  
- Infrastructure-as-Code — Terraform defines and provisions all cloud resources.  
- Secure defaults — S3 Block Public Access, encryption-at-rest, and least-privilege IAM patterns.  
- Scalable datastore — DynamoDB on-demand supports unpredictable workloads with low latency.

---

## Run locally
Prerequisites
- Node.js & npm  
- Terraform CLI  
- AWS CLI configured (with an account that can provision resources)  
- Optional: local testing with LocalStack or SAM for offline development

Provision infrastructure
```bash
cd terraform
terraform init
terraform apply
# Accept the plan when prompted
```
Notes
- Terraform outputs (bucket names, table names, ARNs, credentials for demo roles) will be printed after apply—use those values when configuring the frontend.

Configure the frontend
1. Create a `.env.local` in `frontend/` with the values produced by Terraform:
```
VITE_AWS_REGION=us-east-1
VITE_UPLOAD_BUCKET_NAME=smart-gallery-uploads-xxxxx
VITE_TABLE_NAME=smart-gallery-metadata
VITE_ACCESS_KEY_ID=YOUR_AWS_ACCESS_KEY     # demo only; see security note
VITE_SECRET_ACCESS_KEY=YOUR_AWS_SECRET_KEY # demo only; see security note
```
2. Replace placeholders with actual values. For production, use short‑lived credentials (Cognito / STS).

Start development server
```bash
cd frontend
npm install
npm run dev
```

Local testing options
- Use LocalStack to emulate S3, Lambda, Rekognition (partial support) for faster dev cycles.  
- Unit test Lambda handlers locally with pytest / moto for AWS mocking.

---

## Project structure
```
smart-gallery/
├── backend/            # Lambda code (Python)
│   └── main.py         # Rekognition & metadata logic
├── frontend/           # React + Vite app
│   ├── src/
│   └── vite.config.js
├── terraform/          # IaC (Terraform modules & resources)
│   ├── main.tf
│   ├── lambda.tf
│   ├── storage.tf
│   ├── database.tf
│   └── iam.tf
└── README.md
```

---

## Learnings & decisions
- Lambda vs. EC2: Lambda eliminates baseline VM costs and simplifies autoscaling for spiky, upload-driven workloads. Trade-off: execution time limits and cold starts need consideration for long-running tasks.  
- DynamoDB: chosen for predictable low-latency reads/writes and on-demand scaling; ideal for metadata keyed by ImageID.  
- Direct S3 uploads: lowers server throughput and reduces latency for clients; requires secure upload policies and CORS configuration.  
- SDK quirks: Vite + AWS SDK v3 required adjustments (for example, requestChecksumCalculation options) to avoid runtime stream/reader incompatibilities.  
- Operational considerations: add observability (CloudWatch logs, metrics, alarms), tracing (X-Ray), and cost-monitoring early.

---

## Security note
This repository includes patterns used for the demo. Do not treat demo configuration as production-safe.

Immediate recommendations
- Never embed long‑lived AWS access keys in client-side code. Remove any exposed credentials.  
- Use Cognito Identity Pools, AWS Amplify Auth, or STS-assumed roles to grant short‑lived credentials to the browser.  
- Apply least-privilege IAM policies scoped to specific resources (buckets, tables, Lambda actions).  
- Enable S3 security features: Block Public Access, SSE (S3‑managed or KMS), bucket policies restricting uploads to signed requests.  
- Enable logging & monitoring: CloudTrail, CloudWatch logs/metrics, and alarms for anomalous activity.  
- Use encryption in transit (HTTPS) for the frontend and CloudFront with TLS.  
- Consider VPC endpoints for DynamoDB and S3 to limit public network exposure.  
- Rotate credentials and audit IAM principals regularly.

---

## About
Smart Gallery is a practical demonstration of a serverless image-processing pipeline built for cost efficiency, scalability, and security. It is intended as a reference and a starting point for production-grade implementations—adapt the security, observability, and deployment practices for your environment.
