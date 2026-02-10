import { Context, Vendor } from '../types';
import { success, error, generateId } from '../lib/utils';

export async function getVendorProfile(ctx: Context, vendorId: string): Promise<Response> {
  const { env } = ctx;

  const result = await env.DB.prepare(`
    SELECT v.*, u.email, u.name as user_name, u.phone as user_phone
    FROM vendors v
    JOIN users u ON v.user_id = u.id
    WHERE v.id = ? AND v.status = 'approved'
  `).bind(vendorId).first();

  if (!result) {
    return error('Vendor not found', 404);
  }

  const vendor: any = {
    ...result,
    address: result.address ? JSON.parse(result.address) : {}
  };

  return success(vendor);
}

export async function createVendor(ctx: Context): Promise<Response> {
  const { req, env } = ctx;
  const userId = ctx.req.headers.get('x-user-id');

  if (!userId) {
    return error('Authentication required', 401);
  }

  // Check if user already has a vendor
  const existing = await env.DB.prepare('SELECT id FROM vendors WHERE user_id = ?').bind(userId).first();
  if (existing) {
    return error('You already have a vendor account');
  }

  const body = await req.json<any>();
  const id = generateId();

  await env.DB.prepare(`
    INSERT INTO vendors (id, user_id, business_name, business_type, description, logo, website, address, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
  `).bind(
    id,
    userId,
    body.business_name,
    body.business_type,
    body.description,
    body.logo,
    body.website,
    body.address ? JSON.stringify(body.address) : null
  ).run();

  const vendor = await env.DB.prepare('SELECT * FROM vendors WHERE id = ?').bind(id).first();
  return success(vendor, 'Vendor application submitted');
}

export async function updateVendorProfile(ctx: Context, vendorId: string): Promise<Response> {
  const { req, env } = ctx;
  const userId = ctx.req.headers.get('x-user-id');
  const role = ctx.req.headers.get('x-user-role');

  // Verify ownership or admin
  const vendor = await env.DB.prepare('SELECT * FROM vendors WHERE id = ?').bind(vendorId).first();
  if (!vendor) {
    return error('Vendor not found', 404);
  }

  if (role !== 'admin' && vendor.user_id !== userId) {
    return error('Not authorized to update this vendor', 403);
  }

  const body = await req.json<any>();
  const updates: string[] = [];
  const params: any[] = [];

  if (body.business_name !== undefined) { updates.push('business_name = ?'); params.push(body.business_name); }
  if (body.business_type !== undefined) { updates.push('business_type = ?'); params.push(body.business_type); }
  if (body.description !== undefined) { updates.push('description = ?'); params.push(body.description); }
  if (body.logo !== undefined) { updates.push('logo = ?'); params.push(body.logo); }
  if (body.website !== undefined) { updates.push('website = ?'); params.push(body.website); }
  if (body.address !== undefined) { updates.push('address = ?'); params.push(JSON.stringify(body.address)); }

  if (updates.length === 0) {
    return error('No fields to update');
  }

  params.push(vendorId);

  await env.DB.prepare(`UPDATE vendors SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();

  const updated = await env.DB.prepare('SELECT * FROM vendors WHERE id = ?').bind(vendorId).first();
  return success(updated, 'Vendor profile updated');
}

export async function getVendorOrders(ctx: Context, vendorId: string): Promise<Response> {
  const { req, env } = ctx;
  const url = new URL(req.url);

  const page = parseInt(url.searchParams.get('page') || '1');
  const limit = parseInt(url.searchParams.get('limit') || '20');
  const status = url.searchParams.get('status');

  let sql = `
    SELECT o.*, GROUP_CONCAT(oi.name || ' x' || oi.quantity) as items
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    WHERE oi.vendor_id = ?
  `;
  const params: any[] = [vendorId];

  if (status) {
    sql += ` AND o.status = ?`;
    params.push(status);
  }

  sql += ` GROUP BY o.id ORDER BY o.created_at DESC LIMIT ? OFFSET ?`;
  params.push(limit, (page - 1) * limit);

  const result = await env.DB.prepare(sql).bind(...params).all();

  const orders: any[] = (result.results || []).map((row: any) => ({
    ...row,
    total: row.total / 100,
    subtotal: row.subtotal / 100
  }));

  return success({ items: orders, page, limit });
}

export async function updateOrderStatus(ctx: Context, vendorId: string, orderId: string): Promise<Response> {
  const { req, env } = ctx;
  const body = await req.json<any>();

  if (!body.status) {
    return error('Status is required');
  }

  // Verify order belongs to this vendor
  const orderItem = await env.DB.prepare(`
    SELECT oi.* FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    WHERE oi.order_id = ? AND oi.vendor_id = ?
    LIMIT 1
  `).bind(orderId, vendorId).first();

  if (!orderItem) {
    return error('Order not found', 404);
  }

  const validStatuses = ['confirmed', 'processing', 'shipped', 'delivered'];
  if (!validStatuses.includes(body.status)) {
    return error('Invalid status');
  }

  await env.DB.prepare(`
    UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?
  `).bind(body.status, orderId).run();

  const order = await env.DB.prepare('SELECT * FROM orders WHERE id = ?').bind(orderId).first();
  return success(order, 'Order status updated');
}

// Admin routes for vendor management
export async function getAllVendors(ctx: Context): Promise<Response> {
  const { env } = ctx;
  const url = new URL(env.REQUEST?.url || 'http://localhost');
  const page = parseInt(url.searchParams.get('page') || '1');
  const limit = parseInt(url.searchParams.get('limit') || '20');
  const status = url.searchParams.get('status');

  let sql = `
    SELECT v.*, u.email, u.name as user_name
    FROM vendors v
    JOIN users u ON v.user_id = u.id
    WHERE 1=1
  `;
  const params: any[] = [];

  if (status) {
    sql += ` AND v.status = ?`;
    params.push(status);
  }

  const countResult = await env.DB.prepare(sql.replace('SELECT v.*, u.email', 'SELECT COUNT(*) as total')).bind(...params).first();
  const total = countResult?.total || 0;

  sql += ` ORDER BY v.created_at DESC LIMIT ? OFFSET ?`;
  params.push(limit, (page - 1) * limit);

  const result = await env.DB.prepare(sql).bind(...params).all();

  const vendors: any[] = (result.results || []).map((row: any) => ({
    ...row,
    address: row.address ? JSON.parse(row.address) : {}
  }));

  return success({ items: vendors, total, page, limit, totalPages: Math.ceil(total / limit) });
}

export async function verifyVendor(ctx: Context, vendorId: string): Promise<Response> {
  const { env } = ctx;

  await env.DB.prepare(`
    UPDATE vendors SET status = 'approved', verified_at = datetime('now') WHERE id = ?
  `).bind(vendorId).run();

  const vendor = await env.DB.prepare('SELECT * FROM vendors WHERE id = ?').bind(vendorId).first();
  return success(vendor, 'Vendor verified successfully');
}

export async function updateVendorStatus(ctx: Context, vendorId: string): Promise<Response> {
  const { req, env } = ctx;
  const body = await req.json<any>();

  if (!body.status) {
    return error('Status is required');
  }

  const validStatuses = ['pending', 'approved', 'rejected', 'suspended'];
  if (!validStatuses.includes(body.status)) {
    return error('Invalid status');
  }

  await env.DB.prepare(`
    UPDATE vendors SET status = ? WHERE id = ?
  `).bind(body.status, vendorId).run();

  const vendor = await env.DB.prepare('SELECT * FROM vendors WHERE id = ?').bind(vendorId).first();
  return success(vendor, 'Vendor status updated');
}

function parseInt(value: string | null, defaultValue: number): number {
  const parsed = value ? parseInt(value, 10) : defaultValue;
  return isNaN(parsed) ? defaultValue : parsed;
}
