import { Context, JWTPayload, BetterAuthSession } from '../types';
import { getEnv, error } from '../utils';

export async function validateBetterAuthSession(
  ctx: Context,
  token?: string
): Promise<BetterAuthSession | null> {
  const authUrl = getEnv(ctx, 'AUTH_SERVICE_URL');
  const appUrl = getEnv(ctx, 'APP_URL');

  try {
    const response = await fetch(`${authUrl}/api/auth/get-session`, {
      headers: {
        'Cookie': token ? `auth_session=${token}` : '',
        'X-App-Url': appUrl
      }
    });

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (e) {
    console.error('Auth validation error:', e);
    return null;
  }
}

export async function validateJWT(ctx: Context): Promise<JWTPayload | null> {
  const secret = getEnv(ctx, 'JWT_SECRET');

  // Get token from header
  const authHeader = ctx.req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7);

  try {
    // In production, use jose library for proper JWT verification
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload as JWTPayload;
  } catch (e) {
    return null;
  }
}

export async function getUserFromRequest(ctx: Context): Promise<BetterAuthSession['user'] | null> {
  // Try BetterAuth first
  const cookie = ctx.req.headers.get('Cookie') || '';
  const sessionMatch = cookie.match(/auth_session=([^;]+)/);
  const sessionToken = sessionMatch ? sessionMatch[1] : undefined;

  const session = await validateBetterAuthSession(ctx, sessionToken);
  if (session) {
    return session.user;
  }

  // Fall back to JWT
  const jwtPayload = await validateJWT(ctx);
  if (jwtPayload) {
    return {
      id: jwtPayload.sub,
      email: jwtPayload.email,
      name: '',
      role: jwtPayload.role
    };
  }

  return null;
}

export function requireAuth(user: any): any {
  if (!user) {
    throw new Error('Authentication required');
  }
  return user;
}

export function requireRole(user: any, roles: string[]): any {
  requireAuth(user);
  if (!roles.includes(user.role)) {
    throw new Error(`Required role: ${roles.join(' or ')}`);
  }
  return user;
}

export function requireVendor(user: any): any {
  return requireRole(user, ['vendor', 'admin']);
}

export function requireAdmin(user: any): any {
  return requireRole(user, ['admin']);
}
