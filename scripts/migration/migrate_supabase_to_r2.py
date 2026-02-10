#!/usr/bin/env python3
"""
Migrate all images from Supabase Storage (S3) to Cloudflare R2 bucket.

Usage:
1. Setup a virtual environment: python3 -m venv venv; source venv/bin/activate
2. Install dependencies: pip install boto3
3. Run: python migrate_supabase_to_r2.py
"""

import boto3
from botocore.client import Config
from pathlib import Path
import sys

# ========== CONFIGURATION ==========

# Supabase S3 Configuration
# Get these from Supabase Dashboard: Project Settings > API > S3 Protocol
SUPABASE_S3_ENDPOINT = "https://mqkoydypybxgcwxioqzc.storage.supabase.co/storage/v1/s3"
SUPABASE_S3_BUCKET = "products"  # Supabase bucket name (usually 'products' or 'avatars')
SUPABASE_REGION = "eu-north-1"  # Your Supabase region
SUPABASE_ACCESS_KEY_ID = "YOUR_SUPABASE_S3_ACCESS_KEY"  # Get from Supabase Dashboard > Project Settings > API
SUPABASE_SECRET_ACCESS_KEY = "YOUR_SUPABASE_S3_SECRET_KEY"  # Get from Supabase Dashboard > Project Settings > API

# Cloudflare R2 Configuration
# Get these from Cloudflare Dashboard: R2 > Manage R2 API Tokens
R2_ACCOUNT_ID = "YOUR_CLOUDFLARE_ACCOUNT_ID"  # Your Cloudflare Account ID
R2_ACCESS_KEY_ID = "YOUR_R2_ACCESS_KEY"  # R2 Token Access Key ID
R2_SECRET_ACCESS_KEY = "YOUR_R2_SECRET_KEY"  # R2 Token Secret Access Key
R2_BUCKET = "smrtmartproducts"  # Your R2 bucket name

# Local temp directory for downloads
TEMP_DIR = Path("/tmp/supabase_migration")

# ===================================


def create_s3_client(endpoint_url, access_key, secret_key, region="auto"):
    """Create an S3 client for Supabase or R2."""
    return boto3.client(
        's3',
        endpoint_url=endpoint_url,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        config=Config(signature_version='s3v4'),
        region_name=region
    )


def list_all_files(s3_client, bucket_name, prefix=''):
    """List all files in an S3 bucket."""
    files = []
    continuation_token = None

    print(f"Listing files in bucket: {bucket_name}")
    print("-" * 50)

    while True:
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
                files.append(key)
                print(f"  - {key} ({size} bytes)")

        if not response.get('IsTruncated'):
            break

        continuation_token = response.get('NextContinuationToken')

    print("-" * 50)
    print(f"Total files found: {len(files)}")
    return files


def download_file(s3_client, bucket_name, key, local_path):
    """Download a file from S3 to local storage."""
    print(f"  Downloading: {key}")
    local_path.parent.mkdir(parents=True, exist_ok=True)
    s3_client.download_file(bucket_name, key, str(local_path))


def upload_file(r2_client, bucket_name, key, local_path):
    """Upload a file from local storage to R2."""
    print(f"  Uploading to R2: {key}")
    r2_client.upload_file(str(local_path), bucket_name, key)


def migrate_files():
    """Main migration function."""
    print("=" * 60)
    print("Supabase to Cloudflare R2 Migration Script")
    print("=" * 60)
    print()

    # Check if credentials are set
    if "YOUR_" in SUPABASE_ACCESS_KEY_ID or "YOUR_" in R2_ACCESS_KEY_ID:
        print("ERROR: Please configure the credentials in the script first!")
        print()
        print("Required credentials:")
        print("  1. SUPABASE_ACCESS_KEY_ID - From Supabase Dashboard > Project Settings > API")
        print("  2. SUPABASE_SECRET_ACCESS_KEY - From Supabase Dashboard > Project Settings > API")
        print("  3. R2_ACCOUNT_ID - Your Cloudflare Account ID")
        print("  4. R2_ACCESS_KEY_ID - From Cloudflare Dashboard > R2 > Manage R2 API Tokens")
        print("  5. R2_SECRET_ACCESS_KEY - From Cloudflare Dashboard > R2 > Manage R2 API Tokens")
        print()
        print("See: https://developers.cloudflare.com/r2/api/s3/tokens/")
        sys.exit(1)

    # Create temp directory
    TEMP_DIR.mkdir(parents=True, exist_ok=True)

    # Create S3 clients
    print("Creating S3 clients...")
    s3_source = create_s3_client(
        SUPABASE_S3_ENDPOINT,
        SUPABASE_ACCESS_KEY_ID,
        SUPABASE_SECRET_ACCESS_KEY,
        SUPABASE_REGION
    )
    r2_destination = create_s3_client(
        f"https://{R2_ACCOUNT_ID}.r2.cloudflarestorage.com",
        R2_ACCESS_KEY_ID,
        R2_SECRET_ACCESS_KEY
    )

    print()

    # List all files in Supabase bucket
    print("Step 1: Listing files in Supabase Storage")
    files = list_all_files(s3_source, SUPABASE_S3_BUCKET, "products/")

    if not files:
        print("No files found. Trying without 'products/' prefix...")
        files = list_all_files(s3_source, SUPABASE_S3_BUCKET)
        if not files:
            print("ERROR: No files found in Supabase storage!")
            sys.exit(1)

    print()

    # Process each file
    print("Step 2: Migrating files to R2")
    print("-" * 60)

    success_count = 0
    failed_count = 0

    for key in files:
        local_path = TEMP_DIR / key.replace('/', '_')

        try:
            # Download from Supabase
            download_file(s3_source, SUPABASE_S3_BUCKET, key, local_path)

            # Upload to R2 (with 'uploads/' prefix)
            r2_key = f"uploads/{Path(key).name}"
            upload_file(r2_destination, R2_BUCKET, r2_key, local_path)

            # Clean up local file
            local_path.unlink()

            success_count += 1
            print(f"  ✓ Migrated: {key} -> uploads/{Path(key).name}")

        except Exception as e:
            failed_count += 1
            print(f"  ✗ Failed: {key} - Error: {e}")

    print("-" * 60)
    print()
    print("=" * 60)
    print("Migration Complete!")
    print("=" * 60)
    print(f"  Success: {success_count}")
    print(f"  Failed:  {failed_count}")
    print()

    # Cleanup temp directory
    if TEMP_DIR.exists():
        import shutil
        shutil.rmtree(TEMP_DIR)
        print("Cleaned up temp files.")


if __name__ == "__main__":
    migrate_files()
