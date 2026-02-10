import { Context, Order, OrderItem } from '../types';
import { success, error, generateId, generateOrderNumber } from '../lib/utils';

export async function getOrders(ctx: Context): Promise<Response> {
  const { req, env } = ctx;
  const userId = ctx.req.headers.get('x-user-id');
  const role = ctx.req.headers.get('x-user-role');
  const url = new URL(req.url);

  const page = parseInt(url.searchParams.get('page') || '1');
  const limit = parseInt(url.searchParams.get('limit') || '20');
  const status = url.searchParams.get('status');

  let sql = `SELECT * FROM orders WHERE 1=1`;
  const params: any[] = [];

  if (role === 'customer' && userId) {
    sql += ` AND customer_id = ?`;
    params.push(userId);
  }

  if (status) {
    sql += ` AND status = ?`;
    params.push(status);
  }

  // Get total count
  const countResult = await env.DB.prepare(sql.replace('SELECT *', 'SELECT COUNT(*) as total')).bind(...params).first();
  const total = countResult?.total || 0;

  sql += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  params.push(limit, (page - 1) * limit);

  const result = await env.DB.prepare(sql).bind(...params).all();

  const orders: any[] = (result.results || []).map((row: any) => ({
    ...row,
    subtotal: row.subtotal / 100,
    tax: row.tax / 100,
    shipping: row.shipping / 100,
    discount: row.discount / 100,
    total: row.total / 100,
    shipping_address: row.shipping_address ? JSON.parse(row.shipping_address) : {},
    billing_address: row.billing_address ? JSON.parse(row.billing_address) : {}
  }));

  return success({ items: orders, total, page, limit, totalPages: Math.ceil(total / limit) });
}

export async function getOrderById(ctx: Context, id: string): Promise<Response> {
  const { req, env } = ctx;
  const userId = ctx.req.headers.get('x-user-id');
  const role = ctx.req.headers.get('x-user-role');

  let sql = `SELECT * FROM orders WHERE id = ?`;
  const params: any[] = [id];

  if (role === 'customer' && userId) {
    sql += ` AND customer_id = ?`;
    params.push(userId);
  }

  const order = await env.DB.prepare(sql).bind(...params).first();

  if (!order) {
    return error('Order not found', 404);
  }

  // Get order items
  const itemsResult = await env.DB.prepare(`
    SELECT * FROM order_items WHERE order_id = ?
  `).bind(id).all();

  const items: any[] = (itemsResult.results || []).map((item: any) => ({
    ...item,
    price: item.price / 100,
    total: item.total / 100
  }));

  const orderData: any = {
    ...order,
    subtotal: order.subtotal / 100,
    tax: order.tax / 100,
    shipping: order.shipping / 100,
    discount: order.discount / 100,
    total: order.total / 100,
    shipping_address: order.shipping_address ? JSON.parse(order.shipping_address) : {},
    billing_address: order.billing_address ? JSON.parse(order.billing_address) : {},
    items
  };

  return success(orderData);
}

export async function createCheckout(ctx: Context): Promise<Response> {
  const { req, env } = ctx;
  const userId = ctx.req.headers.get('x-user-id');
  const body = await req.json<any>();

  let orderItems: any[] = [];
  let subtotal = 0;

  // Check if items are provided directly in the request (direct checkout)
  if (body.items && Array.isArray(body.items) && body.items.length > 0) {
    // Direct checkout with items provided
    for (const item of body.items) {
      const itemTotal = Math.round(item.price * 100) * item.quantity; // Convert to cents
      subtotal += itemTotal;

      orderItems.push({
        id: generateId(),
        product_id: item.product_id,
        vendor_id: item.vendor_id || 'default',
        name: item.name,
        price: Math.round(item.price * 100), // Convert to cents
        quantity: item.quantity,
        total: itemTotal,
        image: item.images && item.images.length > 0 ? item.images[0] : null
      });
    }
  } else {
    // Cart-based checkout
    if (!body.shipping_address) {
      return error('Shipping address is required');
    }

    // Get cart
    const cartResult = await env.DB.prepare(`
      SELECT * FROM carts WHERE user_id = ? OR session_id = ?
    `).bind(userId, ctx.req.headers.get('x-session-id')).first();

    if (!cartResult) {
      return error('Cart not found', 404);
    }

    const itemsResult = await env.DB.prepare(`
      SELECT ci.*, p.id, p.name, p.price, p.stock, p.vendor_id, p.image
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.cart_id = ?
    `).bind(cartResult.id).all();

    if (!itemsResult.results || itemsResult.results.length === 0) {
      return error('Cart is empty');
    }

    // Validate stock and calculate totals
    const vendorOrders: Record<string, any[]> = {};

    for (const item of itemsResult.results as any[]) {
      if (item.stock < item.quantity) {
        return error(`Insufficient stock for ${item.name}. Available: ${item.stock}`);
      }

      const itemTotal = item.price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        id: generateId(),
        product_id: item.id,
        vendor_id: item.vendor_id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        total: itemTotal,
        image: item.image
      });

      // Group by vendor
      if (!vendorOrders[item.vendor_id]) {
        vendorOrders[item.vendor_id] = [];
      }
      vendorOrders[item.vendor_id].push(item);
    }
  }

  const tax = Math.round(subtotal * 0.08); // 8% tax
  const shipping = subtotal > 5000 ? 0 : 500; // Free shipping over $50
  const discount = body.discount || 0;
  const total = subtotal + tax + shipping - discount;

  // Create order
  const orderId = generateId();
  const orderNumber = generateOrderNumber();

  await env.DB.prepare(`
    INSERT INTO orders (id, order_number, customer_id, status, payment_status, subtotal, tax, shipping, discount, total, currency, shipping_address, billing_address, notes)
    VALUES (?, ?, ?, 'pending', 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    orderId,
    orderNumber,
    userId || cartResult.session_id,
    subtotal,
    tax,
    shipping,
    discount,
    total,
    'USD',
    JSON.stringify(body.shipping_address),
    JSON.stringify(body.billing_address || body.shipping_address),
    body.notes || null
  ).run();

  // Create order items
  for (const item of orderItems) {
    await env.DB.prepare(`
      INSERT INTO order_items (id, order_id, product_id, vendor_id, name, price, quantity, total)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      item.id,
      orderId,
      item.product_id,
      item.vendor_id,
      item.name,
      item.price,
      item.quantity,
      item.total
    ).run();
  }

  // Create Stripe checkout session
  const stripeKey = await import('../lib/utils').then(m => m.getEnv(ctx, 'STRIPE_SECRET_KEY'));
  const stripeUrl = 'https://api.stripe.com/v1/checkout/sessions';

  // Build line items with proper formatting for Stripe API
  const lineItemsParams: string[] = [];
  orderItems.forEach((item, index) => {
    lineItemsParams.push(`line_items[${index}][price_data][currency]=usd`);
    lineItemsParams.push(`line_items[${index}][price_data][product_data][name]=${encodeURIComponent(item.name)}`);
    lineItemsParams.push(`line_items[${index}][price_data][unit_amount]=${item.price}`);
    lineItemsParams.push(`line_items[${index}][quantity]=${item.quantity}`);
    
    // Add product image if available - use R2 CDN URL
    if (item.image) {
      const imageUrl = `https://2a35af424f8734e497a5d707344d79d5.r2.cloudflarestorage.com/smrtmart/${item.image}`;
      lineItemsParams.push(`line_items[${index}][price_data][product_data][images][0]=${encodeURIComponent(imageUrl)}`);
    }
  });

  const formBody = [
    'mode=payment',
    `success_url=${encodeURIComponent(body.success_url || `https://www.smrtmart.com/checkout/success?session_id={CHECKOUT_SESSION_ID}`)}`,
    `cancel_url=${encodeURIComponent(body.cancel_url || `https://www.smrtmart.com/checkout/cancel`)}`,
    `customer_email=${encodeURIComponent(body.customer_email || '')}`,
    `metadata[order_id]=${orderId}`,
    ...lineItemsParams
  ].join('&');

  try {
    const stripeRes = await fetch(stripeUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${stripeKey}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: formBody
    });

    if (!stripeRes.ok) {
      const errorData = await stripeRes.json();
      throw new Error(JSON.stringify(errorData));
    }

    const stripeSession = await stripeRes.json();

    // Update order with Stripe payment ID
    if (stripeSession.id) {
      await env.DB.prepare(`
        UPDATE orders SET stripe_payment_id = ? WHERE id = ?
      `).bind(stripeSession.id, orderId).run();
    }

    // Clear cart only if this was a cart-based checkout
    if (!body.items) {
      const cartResult = await env.DB.prepare(`
        SELECT * FROM carts WHERE user_id = ? OR session_id = ?
      `).bind(userId, ctx.req.headers.get('x-session-id')).first();
      
      if (cartResult) {
        await env.DB.prepare('DELETE FROM cart_items WHERE cart_id = ?').bind(cartResult.id).run();
      }
    }

    return success({
      orderId,
      orderNumber,
      total: total / 100,
      checkoutUrl: stripeSession.url,
      session_url: stripeSession.url,
      sessionId: stripeSession.id
    });
  } catch (e: any) {
    // Delete order on failure
    await env.DB.prepare('DELETE FROM order_items WHERE order_id = ?').bind(orderId).run();
    await env.DB.prepare('DELETE FROM orders WHERE id = ?').bind(orderId).run();
    return error('Failed to create checkout session: ' + e.message);
  }
}

export async function handleStripeWebhook(ctx: Context): Promise<Response> {
  const { req, env } = ctx;
  const body = await req.text();
  const signature = ctx.req.headers.get('stripe-signature');

  if (!signature) {
    return error('Missing signature', 400);
  }

  // In production, verify webhook signature here
  // const webhookSecret = await getEnv(ctx, 'STRIPE_WEBHOOK_SECRET');

  try {
    const event = JSON.parse(body);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const orderId = session.metadata?.order_id;

        if (orderId) {
          await env.DB.prepare(`
            UPDATE orders SET payment_status = 'paid', status = 'confirmed' WHERE id = ?
          `).bind(orderId).run();
        }
        break;
      }

      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        await env.DB.prepare(`
          UPDATE orders SET payment_status = 'paid' WHERE stripe_payment_id = ?
        `).bind(paymentIntent.id).run();
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;
        await env.DB.prepare(`
          UPDATE orders SET payment_status = 'failed' WHERE stripe_payment_id = ?
        `).bind(paymentIntent.id).run();
        break;
      }
    }

    return success({ received: true });
  } catch (e: any) {
    return error('Webhook error: ' + e.message, 400);
  }
}

export async function cancelOrder(ctx: Context, id: string): Promise<Response> {
  const { req, env } = ctx;
  const userId = ctx.req.headers.get('x-user-id');
  const role = ctx.req.headers.get('x-user-role');

  let sql = `SELECT * FROM orders WHERE id = ?`;
  const params: any[] = [id];

  if (role === 'customer' && userId) {
    sql += ` AND customer_id = ?`;
    params.push(userId);
  }

  const order = await env.DB.prepare(sql).bind(...params).first();

  if (!order) {
    return error('Order not found', 404);
  }

  if (!['pending', 'confirmed'].includes(order.status)) {
    return error('Order cannot be cancelled at this stage');
  }

  await env.DB.prepare(`
    UPDATE orders SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?
  `).bind(id).run();

  // Restore stock
  const items = await env.DB.prepare(`
    SELECT product_id, quantity FROM order_items WHERE order_id = ?
  `).bind(id).all();

  for (const item of items.results || []) {
    await env.DB.prepare(`
      UPDATE products SET stock = stock + ? WHERE id = ?
    `).bind(item.quantity, item.product_id).run();
  }

  return success(null, 'Order cancelled successfully');
}
