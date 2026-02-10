#!/usr/bin/env python3
"""Check files in R2 bucket."""

import boto3
from botocore.client import Config

R2_ACCOUNT_ID = "2a35af424f8734e497a5d707344d79d5"
R2_ENDPOINT = f"https://{R2_ACCOUNT_ID}.r2.cloudflarestorage.com"
R2_BUCKET = "smrtmartproducts"

# For R2 S3 access, we need credentials
# Since we're using wrangler withOAuth, let's try without first
try:
    r2 = boto3.client(
        's3',
        endpoint_url=R2_ENDPOINT,
        config=Config(signature_version='s3v4'),
        region_name='auto'
    )

    result = r2.list_objects_v2(Bucket=R2_BUCKET)
    print(f"Objects in {R2_BUCKET}:")
    print("=" * 60)
    if 'Contents' in result:
        for obj in result['Contents']:
            print(f"  {obj['Key']:50s} ({obj['Size']} bytes)")
            print(f"    URL: https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/{obj['Key']}")
    else:
        print("  No files found")
except Exception as e:
    print(f"Error: Need R2 credentials to access bucket")
    print(f"Details: {e}")
