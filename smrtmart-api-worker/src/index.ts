import { Hono } from 'hono';
import { cors } from 'hono/cors';

import type { Context, Env } from './types';
import { getEnv } from './lib/utils';

// Import routes
import * as products from './routes/products';
import * as categories from './routes/categories';
import * as cart from './routes/cart';
import * as orders from './routes/orders';
import * as vendors from './routes/vendors';
import * as admin from './routes/admin';

const app = new Hono<{ Bindings: Env }>();

// CORS middleware
app.use('/*', cors({
  origin: (origin) => {
    if (!origin) return '*';
    return origin;
  },
  credentials: true,
  allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'Cookie', 'X-App-Url', 'X-User-Id', 'X-User-Role', 'X-Session-Id']
}));

// Health check
app.get('/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }));
app.get('/api/v1/health', (c) => c.json({ status: 'ok', service: 'smrtmart-api' }));

// Debug endpoint - test all wrangler secrets (without exposing values)
app.get('/debug/env', (c) => {
  const env = c.env;
  const results: Record<string, { status: 'ok' | 'missing' | 'error', length?: number, note?: string }> = {};

  // Check all required secrets
  const secrets = [
    'BETTER_AUTH_SECRET',
    'AUTH_SERVICE_URL',
    'APP_URL',
    'STRIPE_SECRET_KEY',
    'STRIPE_WEBHOOK_SECRET',
    'JWT_SECRET',
    'COOKIE_DOMAIN',
    'TRUSTED_ORIGINS',
  ];

  for (const secret of secrets) {
    const value = env[secret as keyof Env];
    if (!value) {
      results[secret] = { status: 'missing', note: 'Secret not set' };
    } else {
      results[secret] = {
        status: 'ok',
        length: value.length,
      };
    }
  }

  // Check DB binding
  if (env.DB) {
    results['DB'] = { status: 'ok', note: 'D1 database bound' };
  } else {
    results['DB'] = { status: 'missing', note: 'D1 database not bound' };
  }

  return c.json({
    timestamp: new Date().toISOString(),
    env: results,
    all_ok: Object.values(results).every(r => r.status === 'ok'),
  });
});

// Auth middleware helpers
function getUserFromHeaders(c: any): { id: string; role: string } | null {
  const userId = c.req.header('x-user-id');
  const role = c.req.header('x-user-role');

  if (!userId) return null;
  return { id: userId, role: role || 'customer' };
}

// Public routes
app.get('/api/v1/products', async (c) => products.getProducts({ req: c.req, env: c.env, ctx: c }));
app.get('/api/v1/products/search', async (c) => products.searchProducts({ req: c.req, env: c.env, ctx: c }));
app.get('/api/v1/products/featured', async (c) => products.getFeaturedProducts({ req: c.req, env: c.env, ctx: c }));
app.get('/api/v1/products/:id', async (c) => products.getProductById({ req: c.req, env: c.env, ctx: c }, c.req.param().id));

app.get('/api/v1/categories', async (c) => categories.getCategories({ req: c.req, env: c.env, ctx: c }));
app.get('/api/v1/categories/:id', async (c) => categories.getCategoryById({ req: c.req, env: c.env, ctx: c }, c.req.param().id));

app.get('/api/v1/cart', async (c) => cart.getCart({ req: c.req, env: c.env, ctx: c }));

// Cart routes (optional auth)
app.post('/api/v1/cart/items', async (c) => cart.addToCart({ req: c.req, env: c.env, ctx: c }));
app.put('/api/v1/cart/items/:id', async (c) => cart.updateCartItem({ req: c.req, env: c.env, ctx: c }, c.req.param().id));
app.delete('/api/v1/cart/items/:id', async (c) => cart.removeFromCart({ req: c.req, env: c.env, ctx: c }, c.req.param().id));
app.delete('/api/v1/cart', async (c) => cart.clearCart({ req: c.req, env: c.env, ctx: c }));
app.post('/api/v1/cart/merge', async (c) => cart.mergeCarts({ req: c.req, env: c.env, ctx: c }));

// Orders (auth required)
app.get('/api/v1/orders', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user) return c.json({ success: false, error: 'Authentication required' }, 401);
  c.req.headers.set('x-user-id', user.id);
  c.req.headers.set('x-user-role', user.role);
  return orders.getOrders({ req: c.req, env: c.env, ctx: c });
});

app.get('/api/v1/orders/:id', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user) return c.json({ success: false, error: 'Authentication required' }, 401);
  c.req.headers.set('x-user-id', user.id);
  c.req.headers.set('x-user-role', user.role);
  return orders.getOrderById({ req: c.req, env: c.env, ctx: c }, c.req.param().id);
});

app.post('/api/v1/orders/checkout', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user) return c.json({ success: false, error: 'Authentication required' }, 401);
  c.req.headers.set('x-user-id', user.id);
  return orders.createCheckout({ req: c.req, env: c.env, ctx: c });
});

app.post('/api/v1/orders/:id/cancel', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user) return c.json({ success: false, error: 'Authentication required' }, 401);
  c.req.headers.set('x-user-id', user.id);
  return orders.cancelOrder({ req: c.req, env: c.env, ctx: c }, c.req.param().id);
});

// Stripe webhook (no auth, uses signature)
app.post('/api/v1/payments/stripe/webhook', async (c) => orders.handleStripeWebhook({ req: c.req, env: c.env, ctx: c }));

// Vendor routes (vendor or admin auth)
app.get('/api/v1/vendor/profile', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user) return c.json({ success: false, error: 'Authentication required' }, 401);

  const vendor = await c.env.DB.prepare('SELECT id FROM vendors WHERE user_id = ?').bind(user.id).first();
  if (!vendor) return c.json({ success: false, error: 'Not a vendor' }, 403);

  return vendors.getVendorProfile({ req: c.req, env: c.env, ctx: c }, vendor.id);
});

app.post('/api/v1/vendor', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user) return c.json({ success: false, error: 'Authentication required' }, 401);
  c.req.headers.set('x-user-id', user.id);
  return vendors.createVendor({ req: c.req, env: c.env, ctx: c });
});

app.get('/api/v1/vendor/products', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user) return c.json({ success: false, error: 'Authentication required' }, 401);

  const vendor = await c.env.DB.prepare('SELECT id FROM vendors WHERE user_id = ?').bind(user.id).first();
  if (!vendor) return c.json({ success: false, error: 'Not a vendor' }, 403);

  return products.getVendorProducts({ req: c.req, env: c.env, ctx: c }, vendor.id);
});

app.post('/api/v1/vendor/products', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user) return c.json({ success: false, error: 'Authentication required' }, 401);

  const vendor = await c.env.DB.prepare('SELECT id FROM vendors WHERE user_id = ?').bind(user.id).first();
  if (!vendor) return c.json({ success: false, error: 'Not a vendor' }, 403);

  c.req.headers.set('x-user-id', user.id);
  const body = await c.req.json();
  body.vendor_id = vendor.id;

  return products.createProduct({ req: c.req, env: c.env, ctx: c });
});

app.put('/api/v1/vendor/products/:id', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user) return c.json({ success: false, error: 'Authentication required' }, 401);

  const vendor = await c.env.DB.prepare('SELECT id FROM vendors WHERE user_id = ?').bind(user.id).first();
  if (!vendor) return c.json({ success: false, error: 'Not a vendor' }, 403);

  // Verify product belongs to vendor
  const product = await c.env.DB.prepare('SELECT id FROM products WHERE id = ? AND vendor_id = ?').bind(c.req.param().id, vendor.id).first();
  if (!product) return c.json({ success: false, error: 'Product not found' }, 404);

  return products.updateProduct({ req: c.req, env: c.env, ctx: c }, c.req.param().id);
});

app.delete('/api/v1/vendor/products/:id', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user) return c.json({ success: false, error: 'Authentication required' }, 401);

  const vendor = await c.env.DB.prepare('SELECT id FROM vendors WHERE user_id = ?').bind(user.id).first();
  if (!vendor) return c.json({ success: false, error: 'Not a vendor' }, 403);

  const product = await c.env.DB.prepare('SELECT id FROM products WHERE id = ? AND vendor_id = ?').bind(c.req.param().id, vendor.id).first();
  if (!product) return c.json({ success: false, error: 'Product not found' }, 404);

  return products.deleteProduct({ req: c.req, env: c.env, ctx: c }, c.req.param().id);
});

app.patch('/api/v1/vendor/products/:id/stock', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user) return c.json({ success: false, error: 'Authentication required' }, 401);

  const vendor = await c.env.DB.prepare('SELECT id FROM vendors WHERE user_id = ?').bind(user.id).first();
  if (!vendor) return c.json({ success: false, error: 'Not a vendor' }, 403);

  const product = await c.env.DB.prepare('SELECT id FROM products WHERE id = ? AND vendor_id = ?').bind(c.req.param().id, vendor.id).first();
  if (!product) return c.json({ success: false, error: 'Product not found' }, 404);

  return products.updateProductStock({ req: c.req, env: c.env, ctx: c }, c.req.param().id);
});

// Admin routes (admin only)
app.get('/api/v1/admin/users', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return admin.getAllUsers({ req: c.req, env: c.env, ctx: c });
});

app.get('/api/v1/admin/users/:id', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return admin.getUserById({ req: c.req, env: c.env, ctx: c }, c.req.param().id);
});

app.put('/api/v1/admin/users/:id/status', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return admin.updateUserStatus({ req: c.req, env: c.env, ctx: c }, c.req.param().id);
});

app.delete('/api/v1/admin/users/:id', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return admin.deleteUser({ req: c.req, env: c.env, ctx: c }, c.req.param().id);
});

app.get('/api/v1/admin/vendors', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return vendors.getAllVendors({ req: c.req, env: c.env, ctx: c });
});

app.get('/api/v1/admin/vendors/:id', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return vendors.getVendorProfile({ req: c.req, env: c.env, ctx: c }, c.req.param().id);
});

app.post('/api/v1/admin/vendors/:id/verify', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return vendors.verifyVendor({ req: c.req, env: c.env, ctx: c }, c.req.param().id);
});

app.put('/api/v1/admin/vendors/:id/status', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return vendors.updateVendorStatus({ req: c.req, env: c.env, ctx: c }, c.req.param().id);
});

app.get('/api/v1/admin/products', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return admin.getAllProductsAdmin({ req: c.req, env: c.env, ctx: c });
});

app.put('/api/v1/admin/products/:id/featured', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return admin.toggleFeatured({ req: c.req, env: c.env, ctx: c }, c.req.param().id);
});

app.put('/api/v1/admin/products/:id/status', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return admin.updateProductStatusAdmin({ req: c.req, env: c.env, ctx: c }, c.req.param().id);
});

app.get('/api/v1/admin/orders', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return admin.getAllOrdersAdmin({ req: c.req, env: c.env, ctx: c });
});

app.put('/api/v1/admin/orders/:id/status', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return admin.updateOrderStatusAdmin({ req: c.req, env: c.env, ctx: c }, c.req.param().id);
});

app.get('/api/v1/admin/categories', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return admin.getAllCategoriesAdmin({ req: c.req, env: c.env, ctx: c });
});

app.post('/api/v1/admin/categories', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return admin.createCategoryAdmin({ req: c.req, env: c.env, ctx: c });
});

app.put('/api/v1/admin/categories/:id', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return categories.updateCategory({ req: c.req, env: c.env, ctx: c }, c.req.param().id);
});

app.delete('/api/v1/admin/categories/:id', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return admin.deleteCategoryAdmin({ req: c.req, env: c.env, ctx: c }, c.req.param().id);
});

app.post('/api/v1/admin/migrate', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return admin.runMigrations({ req: c.req, env: c.env, ctx: c });
});

app.get('/api/v1/admin/migrate/status', async (c) => {
  const user = getUserFromHeaders(c);
  if (!user || user.role !== 'admin') return c.json({ success: false, error: 'Admin access required' }, 403);
  return admin.getMigrationStatus({ req: c.req, env: c.env, ctx: c });
});

// 404 handler
app.notFound((c) => c.json({ success: false, error: 'Not found' }, 404));

export default app;
