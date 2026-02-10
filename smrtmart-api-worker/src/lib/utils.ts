import { Context, ApiResponse } from './types';

export function json<T>(data: T, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

export function error(message: string, status = 400): Response {
  return json<ApiResponse<never>>({ success: false, error: message }, status);
}

export function success<T>(data: T, message?: string): Response {
  return json<ApiResponse<T>>({ success: true, data, message });
}

export function getEnv(ctx: Context, key: string): string {
  const value = ctx.env[key];
  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
}

export function parseBoolean(value: string | undefined): boolean {
  return value === 'true' || value === '1' || value === 'yes';
}

export function parseInt(value: string | undefined, defaultValue = 0): number {
  const parsed = parseInt(value || '0', 10);
  return isNaN(parsed) ? defaultValue : parsed;
}

export function parseFloat(value: string | undefined, defaultValue = 0): number {
  const parsed = parseFloat(value || '0');
  return isNaN(parsed) ? defaultValue : parsed;
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD-${timestamp}-${random}`;
}

export function calculatePagination(page: number, limit: number) {
  const offset = (page - 1) * limit;
  return { offset, limit };
}

export function createPaginatedResponse<T>(
  items: T[],
  total: number,
  page: number,
  limit: number
) {
  const totalPages = Math.ceil(total / limit);
  return {
    items,
    total,
    page,
    limit,
    totalPages
  };
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency
  }).format(amount / 100);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
