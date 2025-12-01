# 🤖 Smart Gallery: Serverless AI Image Recognition

A full-stack, event-driven **cloud application** that uses Computer Vision to automatically tag and categorize images.  
Built with **React, Python, Terraform, and AWS**.

---

## 🚀 Live Demo

🔗 **View Live Application** : http://smart-gallery-frontend-c141e9d6.s3-website-us-east-1.amazonaws.com 
> *(Note: This is a demo endpoint. If it is down, the project has been shut down to reduce costs.)*

---

## 🏗️ Architecture

This project uses a **Serverless architecture** to ensure:
- 💸 **Zero cost when idle**
- 📈 **Automatic scalability** during traffic spikes

### Architecture Flow

User
↓
React Frontend (Vite)
↓ (Direct Upload)
Amazon S3 (Image Storage)
↓ (Event Trigger)
AWS Lambda (Python)
↓
Amazon Rekognition (AI)
↓
Amazon DynamoDB (Metadata Storage)


### Components Breakdown

- **Frontend (React + Vite)**  
  Uploads images directly to S3 for optimal performance.

- **Amazon S3 (Storage)**  
  Stores images and emits event notifications.

- **AWS Lambda (Compute)**  
  Reacts to S3 events and sends images to Rekognition.

- **Amazon Rekognition (AI)**  
  Detects labels like `Dog`, `Nature`, and facial emotions like `Happy`.

- **Amazon DynamoDB (Database)**  
  Stores image metadata and AI-generated tags.

- **CloudFront (Optional CDN)**  
  Enables global distribution of the frontend.

---

## 🛠️ Tech Stack

| Layer | Technology |
|------|-----------|
| Infrastructure | Terraform |
| Cloud | AWS (Free Tier eligible) |
| Frontend | React, Vite, AWS SDK v3 |
| Backend | Python 3.9, Boto3 |
| AI/ML | Amazon Rekognition |
| Database | DynamoDB (On-Demand) |
| Storage | S3 |

---

## ✨ Key Features

✅ **Event-Driven Processing**  
No servers running 24/7. Functions run only on uploads.

✅ **Automated Tagging**  
Deep learning detects scenes, emotions, and objects with high accuracy.

✅ **Infrastructure as Code**  
Fully reproducible environment via Terraform.

✅ **Secure Storage**  
S3 Block Public Access + least-privilege IAM.

---

## ⚙️ Run Locally

### ✅ Prerequisites

- Node.js & npm
- Terraform installed
- AWS CLI configured with **admin access**

---

### 🔧 Provision Infrastructure

```
cd terraform
terraform init
terraform apply
Type yes when prompted.

🖥️ Configure Frontend
Create .env.local inside the frontend/ directory:

VITE_AWS_REGION=us-east-1
VITE_UPLOAD_BUCKET_NAME=smart-gallery-uploads-xxxxx
VITE_TABLE_NAME=smart-gallery-metadata
VITE_ACCESS_KEY_ID=YOUR_AWS_ACCESS_KEY
VITE_SECRET_ACCESS_KEY=YOUR_AWS_SECRET_KEY
▶️ Start Application


cd frontend
npm install
npm run dev
📂 Project Structure

smart-gallery/
├── backend/           # Python Lambda code
│   └── main.py        # AI + Rekognition logic
├── frontend/          # React frontend
│   ├── src/           
│   └── vite.config.js
├── terraform/         # IaC using Terraform
│   ├── main.tf
│   ├── lambda.tf
│   ├── storage.tf
│   ├── database.tf
│   └── iam.tf
└── README.md


🧠 Learnings & Engineering Decisions
✅ Why Lambda over EC2?
Uploads are unpredictable. Lambda avoids paying for idle time.

✅ Why DynamoDB?
Low-latency key-value mapping for ImageID → Tags.

✅ AWS SDK v3 Fix
Resolved getReader() compatibility issues in Vite with:


requestChecksumCalculation: "WHEN_REQUIRED"
🛡️ Security Note
⚠️ Access Keys are included in the frontend for demo purposes only.

Production-ready upgrade:

Use Amazon Cognito Identity Pools

Issue short-lived credentials

Never expose IAM secrets in the browser

💡 This project demonstrates real-world cloud architecture, not just a demo app.
Built with cost optimization, scalability, and security in mind.
