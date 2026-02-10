#!/usr/bin/env python3
"""Verify all Supabase files exist in R2."""

import requests
import urllib.parse

# Files from Supabase storage (from list_supabase_files.py output)
SUPABASE_FILES = [
    "8k data cable dell.jpg",
    "Screenshot 2025-09-10 at 09.46.43.png",
    "ai-translate-pro.jpg",
    "airpods2.jpg",
    "asus.jpg",
    "dell-xps-15-2023.jpg",
    "dell.jpg",
    "huaweismartwatch.jpg",
    "iphone.jpg",
    "iphone16 promaxcase.jpg",
    "macbook m4 charging cable.png",
    "macbook.jpg",
    "macbookair adaptor and cable.png",
    "macbookair case.png",
    "macbookair m3 weaving case.jpg",
    "monecard.png",
    "mtrackingtag.png",
    "smart tracking card.jpg",
    "smart-translator.jpg",
    "sony.jpg",
    "ultra.jpg",
    "usb c iphone cable.jpg",
    "xps.jpg",
]

R2_BASE_URL = "https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads"

print("=" * 70)
print("Verifying migration from Supabase to R2")
print("=" * 70)
print(f"R2 Base URL: {R2_BASE_URL}")
print(f"Total files to check: {len(SUPABASE_FILES)}")
print("-" * 70)

found = []
missing = []

for filename in SUPABASE_FILES:
    # URL encode the filename
    encoded_filename = urllib.parse.quote(filename)
    url = f"{R2_BASE_URL}/{encoded_filename}"

    try:
        response = requests.head(url, timeout=10)
        if response.status_code == 200:
            found.append(filename)
            print(f"✓ Found: {filename}")
        else:
            missing.append(filename)
            print(f"✗ Missing ({response.status_code}): {filename}")
    except Exception as e:
        missing.append(filename)
        print(f"✗ Error: {filename} - {e}")

print("-" * 70)
print(f"Found in R2: {len(found)}/{len(SUPABASE_FILES)}")
print(f"Missing from R2: {len(missing)}")

if missing:
    print("\n⚠️  MISSING FILES:")
    for f in missing:
        print(f"  - {f}")
else:
    print("\n✅ All files successfully migrated to R2!")
