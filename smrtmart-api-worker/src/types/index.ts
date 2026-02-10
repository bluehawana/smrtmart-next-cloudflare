// User roles
export type UserRole = 'customer' | 'vendor' | 'admin';

// Order statuses
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type ProductStatus = 'active' | 'inactive' | 'draft' | 'archived';
export type VendorStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

// User model
export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
  status: 'active' | 'inactive' | 'suspended';
  avatar?: string;
  email_verified: boolean;
  marketing_consent: boolean;
  created_at: string;
  updated_at: string;
}

// Vendor model
export interface Vendor {
  id: string;
  user_id: string;
  business_name: string;
  business_type: string;
  description?: string;
  logo?: string;
  website?: string;
  address: Address;
  status: VendorStatus;
  verified_at?: string;
  created_at: string;
  updated_at: string;
}

// Category model
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parent_id?: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Product model
export interface Product {
  id: string;
  numeric_id?: number;
  vendor_id: string;
  name: string;
  description?: string;
  price: number;
  compare_price?: number;
  sku?: string;
  category: string;
  tags?: string[];
  images?: string[];
  stock: number;
  status: ProductStatus;
  featured: boolean;
  weight?: number;
  dimensions?: Dimensions;
  seo?: SEO;
  created_at: string;
  updated_at: string;
}

// Order model
export interface Order {
  id: string;
  order_number: string;
  customer_id: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method?: string;
  stripe_payment_id?: string;
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  currency: string;
  shipping_address: Address;
  billing_address: Address;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// Order item
export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  vendor_id: string;
  name: string;
  price: number;
  quantity: number;
  total: number;
  created_at: string;
}

// Cart model
export interface Cart {
  id: string;
  user_id?: string;
  session_id?: string;
  created_at: string;
  updated_at: string;
}

// Cart item
export interface CartItem {
  id: string;
  cart_id: string;
  product_id: string;
  quantity: number;
  created_at: string;
}

// Review model
export interface Review {
  id: string;
  product_id: string;
  customer_id: string;
  rating: number;
  title?: string;
  comment?: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

// Supporting types
export interface Address {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
}

export interface Dimensions {
  length: number;
  width: number;
  height: number;
  unit: 'cm' | 'in';
}

export interface SEO {
  meta_title?: string;
  meta_description?: string;
  keywords?: string[];
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// JWT Payload
export interface JWTPayload {
  sub: string;
  email: string;
  role: UserRole;
  exp: number;
  iat: number;
}

// Session from BetterAuth
export interface BetterAuthSession {
  session: {
    id: string;
    userId: string;
    expiresAt: string;
  };
  user: {
    id: string;
    email: string;
    name: string;
    image?: string;
    role: string;
  };
}

// Request context
export interface Context {
  env: Env;
  ctx: ExecutionContext;
  req: Request;
}

export interface Env {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  AUTH_SERVICE_URL: string;
  APP_URL: string;
  STRIPE_SECRET_KEY: string;
  STRIPE_WEBHOOK_SECRET: string;
  JWT_SECRET: string;
  COOKIE_DOMAIN: string;
  TRUSTED_ORIGINS: string;
}
