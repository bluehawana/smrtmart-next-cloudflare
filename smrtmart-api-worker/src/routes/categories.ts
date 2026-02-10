import { Context, Category } from '../types';
import { success, error } from '../lib/utils';

export async function getCategories(ctx: Context): Promise<Response> {
  const { env } = ctx;

  const result = await env.DB.prepare(`
    SELECT c.*,
           (SELECT COUNT(*) FROM products WHERE category = c.id) as product_count
    FROM categories c
    WHERE c.is_active = 1
    ORDER BY c.sort_order ASC, c.name ASC
  `).all();

  const categories: Category[] = (result.results || []).map((row: any) => ({
    ...row,
    parent_id: row.parent_id || undefined
  }));

  return success(categories);
}

export async function getCategoryById(ctx: Context, id: string): Promise<Response> {
  const { env } = ctx;

  const result = await env.DB.prepare(`
    SELECT c.*,
           (SELECT COUNT(*) FROM products WHERE category = c.id) as product_count
    FROM categories c
    WHERE c.id = ? AND c.is_active = 1
  `).bind(id).first();

  if (!result) {
    return error('Category not found', 404);
  }

  const category: Category = {
    ...result,
    parent_id: result.parent_id || undefined
  };

  return success(category);
}

export async function createCategory(ctx: Context): Promise<Response> {
  const { req, env } = ctx;
  const body = await req.json<any>();

  const id = crypto.randomUUID();
  const slug = body.slug || generateSlug(body.name);

  // Check for duplicate slug
  const existing = await env.DB.prepare('SELECT id FROM categories WHERE slug = ?').bind(slug).first();
  if (existing) {
    return error('Category with this slug already exists');
  }

  await env.DB.prepare(`
    INSERT INTO categories (id, name, slug, description, image, parent_id, sort_order, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    id,
    body.name,
    slug,
    body.description,
    body.image,
    body.parent_id,
    body.sort_order || 0,
    body.is_active !== false ? 1 : 0
  ).run();

  const category = await env.DB.prepare('SELECT * FROM categories WHERE id = ?').bind(id).first();
  return success(category, 'Category created successfully');
}

export async function updateCategory(ctx: Context, id: string): Promise<Response> {
  const { req, env } = ctx;
  const body = await req.json<any>();

  const updates: string[] = [];
  const params: any[] = [];

  if (body.name !== undefined) { updates.push('name = ?'); params.push(body.name); }
  if (body.slug !== undefined) { updates.push('slug = ?'); params.push(body.slug); }
  if (body.description !== undefined) { updates.push('description = ?'); params.push(body.description); }
  if (body.image !== undefined) { updates.push('image = ?'); params.push(body.image); }
  if (body.parent_id !== undefined) { updates.push('parent_id = ?'); params.push(body.parent_id); }
  if (body.sort_order !== undefined) { updates.push('sort_order = ?'); params.push(body.sort_order); }
  if (body.is_active !== undefined) { updates.push('is_active = ?'); params.push(body.is_active ? 1 : 0); }

  if (updates.length === 0) {
    return error('No fields to update');
  }

  params.push(id);

  await env.DB.prepare(`UPDATE categories SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();

  const category = await env.DB.prepare('SELECT * FROM categories WHERE id = ?').bind(id).first();
  return success(category, 'Category updated successfully');
}

export async function deleteCategory(ctx: Context, id: string): Promise<Response> {
  const { env } = ctx;

  // Check for products in category
  const productCount = await env.DB.prepare('SELECT COUNT(*) as count FROM products WHERE category = ?').bind(id).first<{ count: number }>();
  if (productCount && productCount.count > 0) {
    return error('Cannot delete category with products. Move or delete products first.');
  }

  await env.DB.prepare('DELETE FROM categories WHERE id = ?').bind(id).run();
  return success(null, 'Category deleted successfully');
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
