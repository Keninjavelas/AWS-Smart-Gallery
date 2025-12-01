import boto3
import os
import json
import urllib.parse
from decimal import Decimal

# --- Initialize AWS Clients ---
# We do this outside the handler so they are reused for warm starts (faster)
s3 = boto3.client('s3')
rekognition = boto3.client('rekognition')
dynamodb = boto3.resource('dynamodb')

# Get environment variable (set by our Terraform)
TABLE_NAME = os.environ['TABLE_NAME']
table = dynamodb.Table(TABLE_NAME)

def handler(event, context):
    """
    Triggered by S3 ObjectCreated event.
    Analyzes the image and stores labels in DynamoDB.
    """
    print("Received event:", json.dumps(event))

    # 1. Parse the S3 Event to get file details
    # The event can contain multiple records, loop through them
    for record in event['Records']:
        bucket_name = record['s3']['bucket']['name']
        # File names can be URL encoded (e.g., "my%20photo.jpg"), decode them
        key = urllib.parse.unquote_plus(record['s3']['object']['key'])

        print(f"Processing image: {key} from bucket: {bucket_name}")

        try:
            # 2. Call Amazon Rekognition (The AI Part)
            # We don't download the image; we just point Rekognition to the S3 bucket
            response = rekognition.detect_labels(
                Image={
                    'S3Object': {
                        'Bucket': bucket_name,
                        'Name': key
                    }
                },
                MaxLabels=10,       # Top 10 tags
                MinConfidence=75.0  # Only tags the AI is >75% sure about
            )

            # 3. Process the AI Labels
            labels = []
            for label in response['Labels']:
                print(f"Detected: {label['Name']} ({label['Confidence']:.2f}%)")
                labels.append(label['Name'])

            # 4. Save to DynamoDB
            # We use the file name (key) as the primary ID
            item = {
                'image_id': key,
                'labels': labels,
                'confidence_scores': json.loads(json.dumps(response['Labels']), parse_float=Decimal)
            }
            
            table.put_item(Item=item)
            print(f"Successfully saved tags for {key} to DynamoDB.")

        except Exception as e:
            print(f"Error processing {key}: {str(e)}")
            raise e

    return {"status": "success"}