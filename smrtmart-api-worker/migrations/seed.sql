-- Insert sample categories
INSERT INTO categories (id, name, slug, description, image, is_active, sort_order, created_at, updated_at) VALUES
('cat-1', 'Electronics', 'electronics', 'Electronic devices and accessories', 'https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads/electronics.jpg', 1, 0, datetime('now'), datetime('now')),
('cat-2', 'Clothing', 'clothing', 'Fashion and apparel', 'https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads/clothing.jpg', 1, 0, datetime('now'), datetime('now')),
('cat-3', 'Home & Garden', 'home-garden', 'Home improvement and garden supplies', 'https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads/home.jpg', 1, 0, datetime('now'), datetime('now'));

-- Insert sample user (admin for testing)
INSERT INTO users (id, email, name, role, status, created_at, updated_at) VALUES
('user-1', 'admin@smrtmart.com', 'Admin User', 'admin', 'active', datetime('now'), datetime('now'));

-- Insert sample vendor
INSERT INTO vendors (id, user_id, business_name, business_type, description, status, created_at, updated_at) VALUES
('vendor-1', 'user-1', 'SmartMart Store', 'retailer', 'Official SmartMart store', 'approved', datetime('now'), datetime('now'));

-- Insert sample products
INSERT INTO products (
  id, numeric_id, vendor_id, name, description, price, compare_price,
  sku, category, tags, images, stock, status, featured,
  weight, dimensions, seo, created_at, updated_at
) VALUES
-- Product 1: Laptop
('prod-1', 1, 'vendor-1', 'Premium Laptop', 'High-performance laptop for professionals', 129900, 149900,
 'LAPTOP-001', 'cat-1', '["laptop","computer","electronics"]', '["https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads/laptop.jpg"]', 50, 'active', 1,
 2.5, '{"length": 35, "width": 25, "height": 2}', '{"title": "Premium Laptop - High Performance", "description": "Best laptop for work"}', datetime('now'), datetime('now')),

-- Product 2: Smartphone
('prod-2', 2, 'vendor-1', 'Smartphone Pro', 'Latest smartphone with advanced features', 79900, 89900,
 'PHONE-001', 'cat-1', '["phone","smartphone","mobile"]', '["https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads/phone.jpg"]', 100, 'active', 1,
 0.2, '{"length": 15, "width": 7, "height": 0.8}', '{"title": "Smartphone Pro - Latest Model", "description": "Advanced smartphone"}', datetime('now'), datetime('now')),

-- Product 3: T-Shirt
('prod-3', 3, 'vendor-1', 'Cotton T-Shirt', 'Comfortable cotton t-shirt', 2999, 3999,
 'SHIRT-001', 'cat-2', '["clothing","tshirt","casual"]', '["https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads/tshirt.jpg"]', 200, 'active', 0,
 0.2, '{"length": 70, "width": 50, "height": 1}', '{"title": "Cotton T-Shirt - Comfortable", "description": "Soft cotton tshirt"}', datetime('now'), datetime('now')),

-- Product 4: Jeans
('prod-4', 4, 'vendor-1', 'Denim Jeans', 'Classic denim jeans', 5999, 7999,
 'JEANS-001', 'cat-2', '["clothing","jeans","denim"]', '["https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads/jeans.jpg"]', 150, 'active', 0,
 0.5, '{"length": 100, "width": 40, "height": 2}', '{"title": "Denim Jeans - Classic Fit", "description": "Comfortable denim jeans"}', datetime('now'), datetime('now')),

-- Product 5: Garden Tools Set
('prod-5', 5, 'vendor-1', 'Garden Tools Set', 'Complete set of garden tools', 8999, 9999,
 'GARDEN-001', 'cat-3', '["garden","tools","outdoor"]', '["https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads/garden-tools.jpg"]', 75, 'active', 1,
 3.0, '{"length": 50, "width": 30, "height": 10}', '{"title": "Garden Tools Set - Complete", "description": "All tools for gardening"}', datetime('now'), datetime('now'));