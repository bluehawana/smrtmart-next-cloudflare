-- Migration: Replace all Supabase Storage URLs with Cloudflare R2 URLs
-- This migration updates all image URLs in the products table (SQLite/D1)
--
-- Supabase URL pattern: https://mqkoydypybxgcwxioqzc.supabase.co/storage/v1/object/public/products/{filename}
-- R2 URL pattern: https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/{filename}

-- Update products with Supabase URLs to use R2 public URLs
-- Format: https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/{filename}

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/macbook.jpg"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name = 'MacBook Pro 16-inch';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/airpods2.jpg"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name = 'AirPods Pro 2nd Generation';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/sony.jpg"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name = 'Sony WH-1000XM5 Headphones';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/xps.jpg"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name = 'Dell XPS 13 Laptop';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/dell.jpg"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name = 'Dell Alienware 34 Curved Monitor';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/ultra.jpg"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name = 'Apple Watch Ultra';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/ai-translate-pro.jpg"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name = 'AI Translate Earphones Pro';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/smart-translator.jpg"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name = 'Smart Language Translator Buds';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/asus.jpg"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name LIKE '%Asus%';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/iphone.jpg"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name LIKE '%iPhone%';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/usb-c-iphone-cable.jpg"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name LIKE '%USB-C Cable%';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/8k-data-cable-dell.jpg"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name LIKE '%8K Data Cable%';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/iphone16-promaxcase.jpg"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name LIKE '%iPhone 16 Pro Max%';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/macbookair-adaptor-and-cable.png"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name LIKE '%MacBook Air Adaptor%';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/macbookair-m3-weaving-case.jpg"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name LIKE '%MacBook Air M3 Weaving%';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/macbook-m4-charging-cable.png"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name LIKE '%MacBook M4 Charging Cable%';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/huaweismartwatch.jpg"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name LIKE '%Huawei%';

UPDATE products
SET images = '["https://pub-f181c83ced9f499bbd048ab1e553216c.r2.dev/uploads/mtrackingtag.jpg"]'
WHERE images LIKE '%mqkoydypybxgcwxioqzc.supabase.co%' AND name LIKE '%Tracking%';
