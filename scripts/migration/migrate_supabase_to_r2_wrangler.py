#!/usr/bin/env python3
"""
Migrate all images from Supabase Storage to Cloudflare R2 bucket using Python wrangler.
"""

import boto3
from botocore.client import Config
from pathlib import Path
import subprocess
import sys

# Supabase S3 Configuration
SUPABASE_S3_ENDPOINT = "https://mqkoydypybxgcwxioqzc.storage.supabase.co/storage/v1/s3"
SUPABASE_S3_BUCKET = "products"
SUPABASE_REGION = "eu-north-1"
SUPABASE_ACCESS_KEY_ID = "14b82ead922206ab2a0474507f220b8a"
SUPABASE_SECRET_ACCESS_KEY = "4ebc1da74d529f44af708da9db26bed28b7a79374e040beeca09e420e25fdc21"

# R2 Configuration
R2_BUCKET = "smrtmartproducts"
R2_ACCOUNT_ID = "2a35af424f8734e497a5d707344d79d5"

# Local temp directory
TEMP_DIR = Path("/tmp/supabase_migration")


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
                    files.append(obj['Key'])

            if not response.get('IsTruncated'):
                break

            continuation_token = response.get('NextContinuationToken')

        except Exception as e:
            print(f"Error listing files: {e}")
            break

    return files


def download_file(s3_client, bucket_name, key, local_path):
    print(f"  Downloading: {key}")
    local_path.parent.mkdir(parents=True, exist_ok=True)
    s3_client.download_file(bucket_name, key, str(local_path))


def upload_to_r2(local_path, r2_key):
    """Upload file to R2 using wrangler."""
    print(f"  Uploading to R2: {r2_key}")
    cmd = [
        "wrangler",
        "r2", "object", "put",
        f"{R2_BUCKET}/{r2_key}",
        "--file", str(local_path),
        "--remote"
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"  Error uploading: {result.stderr}")
        return False
    return True


def main():
    print("=" * 60)
    print("Supabase to Cloudflare R2 Migration")
    print("=" * 60)
    print()

    # Create temp directory
    TEMP_DIR.mkdir(parents=True, exist_ok=True)

    # Create Supabase S3 client
    s3_client = create_s3_client(
        SUPABASE_S3_ENDPOINT,
        SUPABASE_ACCESS_KEY_ID,
        SUPABASE_SECRET_ACCESS_KEY,
        SUPABASE_REGION
    )

    # List files
    print("Step 1: Listing files in Supabase Storage...")
    files = list_files(s3_client, SUPABASE_S3_BUCKET)
    print(f"Found {len(files)} files")
    print()

    # Filter out placeholder
    files = [f for f in files if f != '.emptyFolderPlaceholder']
    print(f"After filtering placeholder: {len(files)} files")
    print()

    # Process each file
    print("Step 2: Migrating files to R2...")
    print("-" * 60)

    success_count = 0
    failed_count = 0

    for key in files:
        # Clean key name (remove any path components)
        clean_key = key.replace('/', '_')

        # Skip if it's the placeholder
        if clean_key == '.emptyFolderPlaceholder':
            continue

        local_path = TEMP_DIR / clean_key
        r2_key = f"uploads/{clean_key}"

        try:
            # Download from Supabase
            download_file(s3_client, SUPABASE_S3_BUCKET, key, local_path)

            # Upload to R2
            if upload_to_r2(local_path, r2_key):
                # Clean up
                local_path.unlink()
                success_count += 1
                print(f"  ✓ Success: {key}")
            else:
                failed_count += 1
                print(f"  ✗ Failed: {key}")

        except Exception as e:
            failed_count += 1
            print(f"  ✗ Failed: {key} - {e}")

    print("-" * 60)
    print()
    print("=" * 60)
    print("Migration Complete!")
    print("=" * 60)
    print(f"Success: {success_count}")
    print(f"Failed:  {failed_count}")
    print()

    # Cleanup temp directory
    if TEMP_DIR.exists():
        import shutil
        shutil.rmtree(TEMP_DIR)
        print("Cleaned up temp files.")


if __name__ == "__main__":
    main()
