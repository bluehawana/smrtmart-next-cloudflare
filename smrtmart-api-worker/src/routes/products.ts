import { Context, ApiResponse, Product, PaginatedResponse } from '../types';
import { error, success, parseInt, parseFloat, createPaginatedResponse } from '../lib/utils';
import { getEnv } from '../lib/utils';

export async function getProducts(ctx: Context): Promise<Response> {
  const { req, env } = ctx;
  const url = new URL(req.url);

  const page = parseInt(url.searchParams.get('page') || '1');
  const limit = parseInt(url.searchParams.get('limit') || '20');
  const category = url.searchParams.get('category');
  const status = url.searchParams.get('status') || 'active';
  const minPrice = parseFloat(url.searchParams.get('min_price') || '0');
  const maxPrice = parseFloat(url.searchParams.get('max_price') || '0');
  const featured = url.searchParams.get('featured');
  const sortBy = url.searchParams.get('sort') || 'created_at';
  const sortOrder = url.searchParams.get('order') || 'DESC';
  const search = url.searchParams.get('search');

  let sql = `
    SELECT p.*, v.business_name as vendor_name
    FROM products p
    LEFT JOIN vendors v ON p.vendor_id = v.id
    WHERE 1=1
  `;
  const params: any[] = [];

  if (category) {
    sql += ` AND p.category = ?`;
    params.push(category);
  }

  if (status) {
    sql += ` AND p.status = ?`;
    params.push(status);
  }

  if (minPrice > 0) {
    sql += ` AND p.price >= ?`;
    params.push(Math.round(minPrice * 100));
  }

  if (maxPrice > 0) {
    sql += ` AND p.price <= ?`;
    params.push(Math.round(maxPrice * 100));
  }

  if (featured === 'true') {
    sql += ` AND p.featured = 1`;
  }

  if (search) {
    sql += ` AND (p.name LIKE ? OR p.description LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`);
  }

  // Get total count
  const countSql = sql.replace('SELECT p.*, v.business_name as vendor_name', 'SELECT COUNT(*) as total');
  const countResult = await env.DB.prepare(countSql).bind(...params).first();
  const total = countResult?.total || 0;

  // Add sorting
  const validSortColumns = ['created_at', 'price', 'name', 'stock'];
  const sortColumn = validSortColumns.includes(sortBy) ? sortBy : 'created_at';
  const validOrders = ['ASC', 'DESC'];
  const order = validOrders.includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

  sql += ` ORDER BY p.${sortColumn} ${order}`;
  sql += ` LIMIT ? OFFSET ?`;
  params.push(limit, (page - 1) * limit);

  const result = await env.DB.prepare(sql).bind(...params).all();

  const products: Product[] = (result.results || []).map((row: any) => ({
    ...row,
    tags: row.tags ? JSON.parse(row.tags) : [],
    images: row.images ? JSON.parse(row.images) : [],
    dimensions: row.dimensions ? JSON.parse(row.dimensions) : null,
    seo: row.seo ? JSON.parse(row.seo) : null,
    price: row.price / 100,
    compare_price: row.compare_price ? row.compare_price / 100 : null
  }));

  return success(createPaginatedResponse(products, total, page, limit));
}

export async function getProductById(ctx: Context, id: string): Promise<Response> {
  const { env } = ctx;

  // Try UUID first, then numeric_id
  let sql = `SELECT p.*, v.business_name as vendor_name FROM products p LEFT JOIN vendors v ON p.vendor_id = v.id WHERE p.id = ?`;
  let result = await env.DB.prepare(sql).bind(id).first();

  if (!result) {
    const numericId = parseInt(id, 10);
    if (!isNaN(numericId)) {
      sql = `SELECT p.*, v.business_name as vendor_name FROM products p LEFT JOIN vendors v ON p.vendor_id = v.id WHERE p.numeric_id = ?`;
      result = await env.DB.prepare(sql).bind(numericId).first();
    }
  }

  if (!result) {
    return error('Product not found', 404);
  }

  const product: Product = {
    ...result,
    tags: result.tags ? JSON.parse(result.tags) : [],
    images: result.images ? JSON.parse(result.images) : [],
    dimensions: result.dimensions ? JSON.parse(result.dimensions) : null,
    seo: result.seo ? JSON.parse(result.seo) : null,
    price: result.price / 100,
    compare_price: result.compare_price ? result.compare_price / 100 : null
  };

  return success(product);
}

export async function getFeaturedProducts(ctx: Context): Promise<Response> {
  const { env } = ctx;

  const result = await env.DB.prepare(`
    SELECT p.*, v.business_name as vendor_name
    FROM products p
    LEFT JOIN vendors v ON p.vendor_id = v.id
    WHERE p.featured = 1 AND p.status = 'active' AND p.stock > 0
    ORDER BY p.created_at DESC
    LIMIT 20
  `).all();

  const products: Product[] = (result.results || []).map((row: any) => ({
    ...row,
    tags: row.tags ? JSON.parse(row.tags) : [],
    images: row.images ? JSON.parse(row.images) : [],
    price: row.price / 100,
    compare_price: row.compare_price ? row.compare_price / 100 : null
  }));

  return success(products);
}

export async function searchProducts(ctx: Context): Promise<Response> {
  const { req, env } = ctx;
  const url = new URL(req.url);
  const query = url.searchParams.get('q');

  if (!query || query.length < 2) {
    return error('Search query must be at least 2 characters');
  }

  const result = await env.DB.prepare(`
    SELECT p.*, v.business_name as vendor_name,
           ts_rank(to_tsvector('english', p.name || ' ' || COALESCE(p.description, '')), to_tsquery('english', ?)) as rank
    FROM products p
    LEFT JOIN vendors v ON p.vendor_id = v.id
    WHERE p.status = 'active'
      AND (p.name LIKE ? OR p.description LIKE ? OR p.sku LIKE ?)
    ORDER BY rank DESC, p.name ASC
    LIMIT 50
  `).bind(
    query.split(' ').join(' & '),
    `%${query}%`,
    `%${query}%`,
    `%${query}%`
  ).all();

  const products: Product[] = (result.results || []).map((row: any) => ({
    ...row,
    tags: row.tags ? JSON.parse(row.tags) : [],
    images: row.images ? JSON.parse(row.images) : [],
    price: row.price / 100,
    compare_price: row.compare_price ? row.compare_price / 100 : null
  }));

  return success(products);
}

export async function getVendorProducts(ctx: Context, vendorId: string): Promise<Response> {
  const { req, env } = ctx;
  const url = new URL(req.url);
  const page = parseInt(url.searchParams.get('page') || '1');
  const limit = parseInt(url.searchParams.get('limit') || '20');
  const status = url.searchParams.get('status');

  let sql = `SELECT * FROM products WHERE vendor_id = ?`;
  const params: any[] = [vendorId];

  if (status) {
    sql += ` AND status = ?`;
    params.push(status);
  }

  const countResult = await env.DB.prepare(sql.replace('SELECT *', 'SELECT COUNT(*) as total')).bind(...params).first();
  const total = countResult?.total || 0;

  sql += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  params.push(limit, (page - 1) * limit);

  const result = await env.DB.prepare(sql).bind(...params).all();

  const products: Product[] = (result.results || []).map((row: any) => ({
    ...row,
    tags: row.tags ? JSON.parse(row.tags) : [],
    images: row.images ? JSON.parse(row.images) : [],
    price: row.price / 100,
    compare_price: row.compare_price ? row.compare_price / 100 : null
  }));

  return success(createPaginatedResponse(products, total, page, limit));
}

export async function createProduct(ctx: Context): Promise<Response> {
  const { req, env } = ctx;
  const body = await req.json<any>();

  const id = crypto.randomUUID();

  // Get next numeric_id
  const maxNumeric = await env.DB.prepare('SELECT COALESCE(MAX(numeric_id), 0) as max FROM products').first<{ max: number }>();
  const numericId = (maxNumeric?.max || 0) + 1;

  const stmt = env.DB.prepare(`
    INSERT INTO products (id, numeric_id, vendor_id, name, description, price, compare_price, sku, category, tags, images, stock, status, featured, weight, dimensions, seo)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  await stmt.bind(
    id,
    numericId,
    body.vendor_id,
    body.name,
    body.description,
    Math.round(body.price * 100),
    body.compare_price ? Math.round(body.compare_price * 100) : null,
    body.sku,
    body.category,
    body.tags ? JSON.stringify(body.tags) : null,
    body.images ? JSON.stringify(body.images) : null,
    body.stock || 0,
    body.status || 'active',
    body.featured ? 1 : 0,
    body.weight,
    body.dimensions ? JSON.stringify(body.dimensions) : null,
    body.seo ? JSON.stringify(body.seo) : null
  ).run();

  const product = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
  return success(product, 'Product created successfully');
}

export async function updateProduct(ctx: Context, id: string): Promise<Response> {
  const { req, env } = ctx;
  const body = await req.json<any>();

  const updates: string[] = [];
  const params: any[] = [];

  if (body.name !== undefined) { updates.push('name = ?'); params.push(body.name); }
  if (body.description !== undefined) { updates.push('description = ?'); params.push(body.description); }
  if (body.price !== undefined) { updates.push('price = ?'); params.push(Math.round(body.price * 100)); }
  if (body.compare_price !== undefined) { updates.push('compare_price = ?'); params.push(body.compare_price ? Math.round(body.compare_price * 100) : null); }
  if (body.sku !== undefined) { updates.push('sku = ?'); params.push(body.sku); }
  if (body.category !== undefined) { updates.push('category = ?'); params.push(body.category); }
  if (body.tags !== undefined) { updates.push('tags = ?'); params.push(JSON.stringify(body.tags)); }
  if (body.images !== undefined) { updates.push('images = ?'); params.push(JSON.stringify(body.images)); }
  if (body.stock !== undefined) { updates.push('stock = ?'); params.push(body.stock); }
  if (body.status !== undefined) { updates.push('status = ?'); params.push(body.status); }
  if (body.featured !== undefined) { updates.push('featured = ?'); params.push(body.featured ? 1 : 0); }
  if (body.weight !== undefined) { updates.push('weight = ?'); params.push(body.weight); }
  if (body.dimensions !== undefined) { updates.push('dimensions = ?'); params.push(JSON.stringify(body.dimensions)); }
  if (body.seo !== undefined) { updates.push('seo = ?'); params.push(JSON.stringify(body.seo)); }

  if (updates.length === 0) {
    return error('No fields to update');
  }

  updates.push('updated_at = datetime("now")');
  params.push(id);

  await env.DB.prepare(`UPDATE products SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();

  const product = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
  return success(product, 'Product updated successfully');
}

export async function deleteProduct(ctx: Context, id: string): Promise<Response> {
  const { env } = ctx;

  await env.DB.prepare('DELETE FROM products WHERE id = ?').bind(id).run();
  return success(null, 'Product deleted successfully');
}

export async function updateProductStock(ctx: Context, id: string): Promise<Response> {
  const { req, env } = ctx;
  const body = await req.json<any>();

  if (body.stock === undefined) {
    return error('Stock value is required');
  }

  await env.DB.prepare('UPDATE products SET stock = ?, updated_at = datetime("now") WHERE id = ?')
    .bind(body.stock, id)
    .run();

  const product = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
  return success(product, 'Stock updated successfully');
}
