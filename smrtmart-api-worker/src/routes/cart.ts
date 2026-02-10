import { Context, Cart, CartItem } from '../types';
import { success, error, generateId } from '../lib/utils';

export async function getCart(ctx: Context): Promise<Response> {
  const { req, env } = ctx;
  const userId = ctx.req.headers.get('x-user-id') || undefined;
  const sessionId = ctx.req.headers.get('x-session-id') || crypto.randomUUID();

  // Find or create cart
  let cartResult = await env.DB.prepare(`
    SELECT * FROM carts WHERE user_id = ? OR session_id = ?
  `).bind(userId, sessionId).first();

  if (!cartResult) {
    const cartId = generateId();
    await env.DB.prepare(`
      INSERT INTO carts (id, user_id, session_id) VALUES (?, ?, ?)
    `).bind(cartId, userId || null, userId ? null : sessionId).run();

    cartResult = await env.DB.prepare('SELECT * FROM carts WHERE id = ?').bind(cartId).first();
  }

  // Get cart items with product details
  const itemsResult = await env.DB.prepare(`
    SELECT ci.*, p.name, p.price, p.images, p.stock, p.status, v.business_name as vendor_name
    FROM cart_items ci
    JOIN products p ON ci.product_id = p.id
    LEFT JOIN vendors v ON p.vendor_id = v.id
    WHERE ci.cart_id = ?
  `).bind(cartResult.id).all();

  const items: any[] = (itemsResult.results || []).map((item: any) => ({
    ...item,
    price: item.price / 100,
    images: item.images ? JSON.parse(item.images) : []
  }));

  const subtotal = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);

  return success({
    ...cartResult,
    items,
    subtotal,
    itemCount: items.reduce((sum: number, item: any) => sum + item.quantity, 0)
  });
}

export async function addToCart(ctx: Context): Promise<Response> {
  const { req, env } = ctx;
  const body = await req.json<any>();

  if (!body.product_id || !body.quantity || body.quantity < 1) {
    return error('Product ID and quantity (>= 1) are required');
  }

  const userId = ctx.req.headers.get('x-user-id') || undefined;
  const sessionId = ctx.req.headers.get('x-session-id') || crypto.randomUUID();

  // Get or create cart
  let cartResult = await env.DB.prepare(`
    SELECT * FROM carts WHERE user_id = ? OR session_id = ?
  `).bind(userId, sessionId).first();

  let cartId: string;

  if (!cartResult) {
    cartId = generateId();
    await env.DB.prepare(`
      INSERT INTO carts (id, user_id, session_id) VALUES (?, ?, ?)
    `).bind(cartId, userId || null, userId ? null : sessionId).run();
  } else {
    cartId = cartResult.id;
  }

  // Check if product exists and is available
  const product = await env.DB.prepare(`
    SELECT id, price, stock, status FROM products WHERE id = ?
  `).bind(body.product_id).first();

  if (!product) {
    return error('Product not found', 404);
  }

  if (product.status !== 'active') {
    return error('Product is not available');
  }

  if (product.stock < body.quantity) {
    return error('Insufficient stock');
  }

  // Check if item already in cart
  const existingItem = await env.DB.prepare(`
    SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?
  `).bind(cartId, body.product_id).first();

  if (existingItem) {
    const newQuantity = existingItem.quantity + body.quantity;
    if (newQuantity > product.stock) {
      return error(`Maximum stock is ${product.stock}`);
    }

    await env.DB.prepare(`
      UPDATE cart_items SET quantity = ? WHERE id = ?
    `).bind(newQuantity, existingItem.id).run();
  } else {
    const itemId = generateId();
    await env.DB.prepare(`
      INSERT INTO cart_items (id, cart_id, product_id, quantity) VALUES (?, ?, ?, ?)
    `).bind(itemId, cartId, body.product_id, body.quantity).run();
  }

  return success({ cartId }, 'Item added to cart');
}

export async function updateCartItem(ctx: Context, itemId: string): Promise<Response> {
  const { req, env } = ctx;
  const body = await req.json<any>();

  if (body.quantity === undefined || body.quantity < 0) {
    return error('Quantity is required and must be >= 0');
  }

  if (body.quantity === 0) {
    await env.DB.prepare('DELETE FROM cart_items WHERE id = ?').bind(itemId).run();
    return success(null, 'Item removed from cart');
  }

  // Check stock limit
  const item = await env.DB.prepare(`
    SELECT ci.*, p.stock FROM cart_items ci
    JOIN products p ON ci.product_id = p.id
    WHERE ci.id = ?
  `).bind(itemId).first();

  if (!item) {
    return error('Cart item not found', 404);
  }

  if (body.quantity > item.stock) {
    return error(`Maximum stock is ${item.stock}`);
  }

  await env.DB.prepare(`
    UPDATE cart_items SET quantity = ? WHERE id = ?
  `).bind(body.quantity, itemId).run();

  return success(null, 'Cart item updated');
}

export async function removeFromCart(ctx: Context, itemId: string): Promise<Response> {
  const { env } = ctx;

  await env.DB.prepare('DELETE FROM cart_items WHERE id = ?').bind(itemId).run();
  return success(null, 'Item removed from cart');
}

export async function clearCart(ctx: Context): Promise<Response> {
  const { req, env } = ctx;
  const userId = ctx.req.headers.get('x-user-id') || undefined;
  const sessionId = ctx.req.headers.get('x-session-id') || undefined;

  if (!userId && !sessionId) {
    return error('Cart not found');
  }

  const cartResult = await env.DB.prepare(`
    SELECT id FROM carts WHERE user_id = ? OR session_id = ?
  `).bind(userId, sessionId).first();

  if (cartResult) {
    await env.DB.prepare('DELETE FROM cart_items WHERE cart_id = ?').bind(cartResult.id).run();
  }

  return success(null, 'Cart cleared');
}

export async function mergeCarts(ctx: Context): Promise<Response> {
  const { req, env } = ctx;
  const userId = ctx.req.headers.get('x-user-id');
  const sessionId = ctx.req.headers.get('x-session-id');

  if (!userId || !sessionId) {
    return error('User ID and session ID are required');
  }

  // Get session cart
  const sessionCart = await env.DB.prepare(`
    SELECT * FROM carts WHERE session_id = ?
  `).bind(sessionId).first();

  if (!sessionCart) {
    return success(null, 'No session cart to merge');
  }

  // Get or create user cart
  let userCart = await env.DB.prepare(`
    SELECT * FROM carts WHERE user_id = ?
  `).bind(userId).first();

  if (!userCart) {
    const cartId = generateId();
    await env.DB.prepare(`
      INSERT INTO carts (id, user_id) VALUES (?, ?)
    `).bind(cartId, userId).run();
    userCart = await env.DB.prepare('SELECT * FROM carts WHERE id = ?').bind(cartId).first();
  }

  // Move items from session cart to user cart
  const sessionItems = await env.DB.prepare(`
    SELECT * FROM cart_items WHERE cart_id = ?
  `).bind(sessionCart.id).all();

  for (const item of sessionItems.results || []) {
    const existingItem = await env.DB.prepare(`
      SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?
    `).bind(userCart.id, item.product_id).first();

    if (existingItem) {
      await env.DB.prepare(`
        UPDATE cart_items SET quantity = quantity + ? WHERE id = ?
      `).bind(item.quantity, existingItem.id).run();
    } else {
      await env.DB.prepare(`
        INSERT INTO cart_items (id, cart_id, product_id, quantity) VALUES (?, ?, ?, ?)
      `).bind(generateId(), userCart.id, item.product_id, item.quantity).run();
    }
  }

  // Delete session cart
  await env.DB.prepare('DELETE FROM cart_items WHERE cart_id = ?').bind(sessionCart.id).run();
  await env.DB.prepare('DELETE FROM carts WHERE id = ?').bind(sessionCart.id).run();

  return success(null, 'Carts merged successfully');
}
