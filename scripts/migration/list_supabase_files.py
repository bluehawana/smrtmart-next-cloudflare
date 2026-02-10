#!/usr/bin/env python3
"""
List all files in Supabase Storage (S3).

Usage:
1. Setup a virtual environment: python3 -m venv venv; source venv/bin/activate
2. Install dependencies: pip install boto3
3. Run: python list_supabase_files.py
"""

import boto3
from botocore.client import Config

# ========== CONFIGURATION ==========
SUPABASE_S3_ENDPOINT = "https://mqkoydypybxgcwxioqzc.storage.supabase.co/storage/v1/s3"
SUPABASE_S3_BUCKET = "products"  # Usually 'products' for the products bucket
SUPABASE_REGION = "eu-north-1"  # Your Supabase region

# Get these from Supabase Dashboard > Project Settings > API
SUPABASE_ACCESS_KEY_ID = "14b82ead922206ab2a0474507f220b8a"
SUPABASE_SECRET_ACCESS_KEY = "4ebc1da74d529f44af708da9db26bed28b7a79374e040beeca09e420e25fdc21"
# ===================================

def create_s3_client(endpoint_url, access_key, secret_key, region="auto"):
    return boto3.client(
        's3',
        endpoint_url=endpoint_url,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        config=Config(signature_version='s3v4'),
        region_name=region
    )

def list_files(s3_client, bucket_name, prefix=''):
    files = []
    continuation_token = None

    print(f"Listing files in bucket: {bucket_name}")
    print(f"Prefix: '{prefix}'")
    print("=" * 80)

    while True:
        try:
            if continuation_token:
                response = s3_client.list_objects_v2(
                    Bucket=bucket_name,
                    Prefix=prefix,
                    ContinuationToken=continuation_token
                )
            else:
                response = s3_client.list_objects_v2(
                    Bucket=bucket_name,
                    Prefix=prefix
                )

            if 'Contents' in response:
                for obj in response['Contents']:
                    key = obj['Key']
                    size = obj['Size']
                    last_modified = obj['LastModified']
                    files.append((key, size, last_modified))
                    print(f"{key:50s}  {size:>10d} bytes  {last_modified}")

            if not response.get('IsTruncated'):
                break

            continuation_token = response.get('NextContinuationToken')

        except Exception as e:
            print(f"Error: {e}")
            break

    print("=" * 80)
    print(f"Total files: {len(files)}")
    return files

if __name__ == "__main__":
    import sys

    if "YOUR_" in SUPABASE_ACCESS_KEY_ID:
        print("ERROR: Please configure SUPABASE_ACCESS_KEY_ID and SUPABASE_SECRET_ACCESS_KEY")
        print()
        print("Get them from:")
        print("  Supabase Dashboard > Project Settings > API > S3 Protocol")
        sys.exit(1)

    s3_client = create_s3_client(
        SUPABASE_S3_ENDPOINT,
        SUPABASE_ACCESS_KEY_ID,
        SUPABASE_SECRET_ACCESS_KEY,
        SUPABASE_REGION
    )

    # Try to list files with and without prefix
    files = list_files(s3_client, SUPABASE_S3_BUCKET, "products/")

    if not files:
        print("\nNo files found with 'products/' prefix. Trying without prefix...")
        files = list_files(s3_client, SUPABASE_S3_BUCKET)
