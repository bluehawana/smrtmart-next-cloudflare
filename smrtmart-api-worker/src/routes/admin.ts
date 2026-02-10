import { Context } from '../types';
import { success, error, generateId } from '../lib/utils';

export async function getAllUsers(ctx: Context): Promise<Response> {
  const { req, env } = ctx;
  const url = new URL(req.url);

  const page = parseInt(url.searchParams.get('page') || '1');
  const limit = parseInt(url.searchParams.get('limit') || '20');
  const role = url.searchParams.get('role');
  const status = url.searchParams.get('status');

  let sql = `SELECT * FROM users WHERE 1=1`;
  const params: any[] = [];

  if (role) { sql += ` AND role = ?`; params.push(role); }
  if (status) { sql += ` AND status = ?`; params.push(status); }

  const countResult = await env.DB.prepare(sql.replace('SELECT *', 'SELECT COUNT(*) as total')).bind(...params).first();
  const total = countResult?.total || 0;

  sql += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  params.push(limit, (page - 1) * limit);

  const result = await env.DB.prepare(sql).bind(...params).all();

  return success({ items: result.results || [], total, page, limit, totalPages: Math.ceil(total / limit) });
}

export async function getUserById(ctx: Context, id: string): Promise<Response> {
  const { env } = ctx;

  const user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();
  if (!user) {
    return error('User not found', 404);
  }

  return success(user);
}

export async function updateUserStatus(ctx: Context, id: string): Promise<Response> {
  const { req, env } = ctx;
  const body = await req.json<any>();

  if (!body.status) {
    return error('Status is required');
  }

  const validStatuses = ['active', 'inactive', 'suspended'];
  if (!validStatuses.includes(body.status)) {
    return error('Invalid status');
  }

  await env.DB.prepare(`UPDATE users SET status = ? WHERE id = ?`).bind(body.status, id).run();

  const user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();
  return success(user, 'User status updated');
}

export async function deleteUser(ctx: Context, id: string): Promise<Response> {
  const { env } = ctx;

  await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(id).run();
  return success(null, 'User deleted');
}

export async function getAllProducts(ctx: Context): Promise<Response> {
  const { req, env } = ctx;
  const url = new URL(req.url);

  const page = parseInt(url.searchParams.get('page') || '1');
  const limit = parseInt(url.searchParams.get('limit') || '20');
  const status = url.searchParams.get('status');

  let sql = `
    SELECT p.*, v.business_name as vendor_name
    FROM products p
    LEFT JOIN vendors v ON p.vendor_id = v.id
    WHERE 1=1
  `;
  const params: any[] = [];

  if (status) { sql += ` AND p.status = ?`; params.push(status); }

  const countResult = await env.DB.prepare(sql.replace('SELECT p.*, v.business_name', 'SELECT COUNT(*) as total')).bind(...params).first();
  const total = countResult?.total || 0;

  sql += ` ORDER BY p.created_at DESC LIMIT ? OFFSET ?`;
  params.push(limit, (page - 1) * limit);

  const result = await env.DB.prepare(sql).bind(...params).all();

  return success({ items: result.results || [], total, page, limit, totalPages: Math.ceil(total / limit) });
}

export async function toggleFeatured(ctx: Context, id: string): Promise<Response> {
  const { env } = ctx;

  await env.DB.prepare(`UPDATE products SET featured = NOT featured WHERE id = ?`).bind(id).run();

  const product = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
  return success(product, 'Product featured status toggled');
}

export async function updateProductStatusAdmin(ctx: Context, id: string): Promise<Response> {
  const { req, env } = ctx;
  const body = await req.json<any>();

  if (!body.status) {
    return error('Status is required');
  }

  await env.DB.prepare(`UPDATE products SET status = ? WHERE id = ?`).bind(body.status, id).run();

  const product = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
  return success(product, 'Product status updated');
}

export async function getAllOrdersAdmin(ctx: Context): Promise<Response> {
  const { req, env } = ctx;
  const url = new URL(req.url);

  const page = parseInt(url.searchParams.get('page') || '1');
  const limit = parseInt(url.searchParams.get('limit') || '20');
  const status = url.searchParams.get('status');

  let sql = `SELECT * FROM orders WHERE 1=1`;
  const params: any[] = [];

  if (status) { sql += ` AND status = ?`; params.push(status); }

  const countResult = await env.DB.prepare(sql.replace('SELECT *', 'SELECT COUNT(*) as total')).bind(...params).first();
  const total = countResult?.total || 0;

  sql += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  params.push(limit, (page - 1) * limit);

  const result = await env.DB.prepare(sql).bind(...params).all();

  return success({ items: result.results || [], total, page, limit, totalPages: Math.ceil(total / limit) });
}

export async function updateOrderStatusAdmin(ctx: Context, id: string): Promise<Response> {
  const { req, env } = ctx;
  const body = await req.json<any>();

  if (!body.status) {
    return error('Status is required');
  }

  await env.DB.prepare(`UPDATE orders SET status = ? WHERE id = ?`).bind(body.status, id).run();

  const order = await env.DB.prepare('SELECT * FROM orders WHERE id = ?').bind(id).first();
  return success(order, 'Order status updated');
}

export async function getAllCategoriesAdmin(ctx: Context): Promise<Response> {
  const { env } = ctx;

  const result = await env.DB.prepare(`
    SELECT c.*, (SELECT COUNT(*) FROM products WHERE category = c.id) as product_count
    FROM categories c
    ORDER BY c.sort_order ASC
  `).all();

  return success(result.results || []);
}

export async function createCategoryAdmin(ctx: Context): Promise<Response> {
  const { req, env } = ctx;
  const body = await req.json<any>();

  const id = generateId();

  await env.DB.prepare(`
    INSERT INTO categories (id, name, slug, description, image, parent_id, sort_order, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    id,
    body.name,
    body.slug || slugify(body.name),
    body.description,
    body.image,
    body.parent_id,
    body.sort_order || 0,
    body.is_active !== false ? 1 : 0
  ).run();

  const category = await env.DB.prepare('SELECT * FROM categories WHERE id = ?').bind(id).first();
  return success(category, 'Category created');
}

export async function deleteCategoryAdmin(ctx: Context, id: string): Promise<Response> {
  const { env } = ctx;

  // Check for products
  const count = await env.DB.prepare('SELECT COUNT(*) as count FROM products WHERE category = ?').bind(id).first<{ count: number }>();
  if (count && count.count > 0) {
    return error('Cannot delete category with products');
  }

  await env.DB.prepare('DELETE FROM categories WHERE id = ?').bind(id).run();
  return success(null, 'Category deleted');
}

export async function runMigrations(ctx: Context): Promise<Response> {
  const { env } = ctx;

  // Read and execute migration file
  // In production, this would be handled by wrangler d1 migrations
  try {
    // Just return success for now - migrations are run via wrangler CLI
    return success({ applied: 0 }, 'Migrations should be run via wrangler CLI');
  } catch (e: any) {
    return error('Migration error: ' + e.message);
  }
}

export async function getMigrationStatus(ctx: Context): Promise<Response> {
  const { env } = ctx;

  // Check if tables exist
  const tables = await env.DB.prepare(`
    SELECT name FROM sqlite_master WHERE type='table' ORDER BY name
  `).all();

  return success({
    tables: (tables.results || []).map((t: any) => t.name),
    database: 'Cloudflare D1'
  });
}

function parseInt(value: string | null, defaultValue: number): number {
  const parsed = value ? parseInt(value, 10) : defaultValue;
  return isNaN(parsed) ? defaultValue : parsed;
}

function slugify(text: string): string {
  return text.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
}

// Alias for getAllProducts to match the import name
export const getAllProductsAdmin = getAllProducts;
