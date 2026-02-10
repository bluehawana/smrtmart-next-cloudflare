import type { Env } from "./env"
import { createAuth } from "./auth"

// Default trusted origins (can be overridden by env.TRUSTED_ORIGINS)
const DEFAULT_TRUSTED_ORIGINS = [
  "http://localhost:3000",
  "http://localhost:3010",
  "http://127.0.0.1:3000",
  "https://www.smrtmart.com",
  "https://smrtmart.com",
]

function getAllowedOrigins(env: Env): Set<string> {
  const envOrigins = (env.TRUSTED_ORIGINS || "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean)
  return new Set([...DEFAULT_TRUSTED_ORIGINS, ...envOrigins])
}

function withCors(request: Request, response: Response, env: Env) {
  const origin = request.headers.get("origin")
  const allowedOrigins = getAllowedOrigins(env)

  const allowOrigin = origin && allowedOrigins.has(origin) ? origin : undefined
  if (allowOrigin) {
    response.headers.set("Access-Control-Allow-Origin", allowOrigin)
    response.headers.set("Access-Control-Allow-Credentials", "true")
    response.headers.set(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization, Cookie, X-Requested-With"
    )
    response.headers.set(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, DELETE, OPTIONS"
    )
  }

  return response
}

async function handleUpdateUser(request: Request, env: Env) {
  try {
    const auth = createAuth(env)
    const session = await auth.api.getSession({
      headers: request.headers,
    })

    if (!session?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      })
    }

    const body = await request.json()
    await auth.api.updateUser({
      userId: session.user.id,
      data: {
        name: body?.name,
        phoneNumber: body?.phoneNumber,
        marketingConsent: body?.marketingConsent,
      },
    })

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })
  } catch (error) {
    console.error("Update user error:", error)
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    )
  }
}

async function handleHealth(env: Env) {
  const errors: string[] = []
  const checks: Record<string, boolean> = {}

  // Check required secrets
  checks.BETTER_AUTH_SECRET = !!env.BETTER_AUTH_SECRET
  if (!checks.BETTER_AUTH_SECRET) errors.push("BETTER_AUTH_SECRET not set")

  checks.AUTH_BASE_URL = !!env.AUTH_BASE_URL
  if (!checks.AUTH_BASE_URL) errors.push("AUTH_BASE_URL not set")

  checks.MAILJET_API_KEY = !!env.MAILJET_API_KEY
  checks.MAILJET_SECRET_KEY = !!env.MAILJET_SECRET_KEY
  if (!checks.MAILJET_API_KEY || !checks.MAILJET_SECRET_KEY) {
    errors.push("Mailjet credentials not set")
  }

  // Check D1 database
  try {
    const result = await env.DB.prepare("SELECT 1 as ok").first()
    checks.D1_DATABASE = !!result
    if (!checks.D1_DATABASE) errors.push("D1 query failed")
  } catch (error) {
    checks.D1_DATABASE = false
    errors.push(`D1 error: ${String(error)}`)
  }

  const status = errors.length ? 503 : 200
  return new Response(
    JSON.stringify({
      status: errors.length ? "degraded" : "healthy",
      checks,
      errors: errors.length ? errors : undefined,
      timestamp: new Date().toISOString(),
    }),
    { status, headers: { "Content-Type": "application/json" } }
  )
}

// Debug middleware - log all requests before they're handled
function logRequest(request: Request, env: Env) {
  const url = new URL(request.url);
  console.log(`=== REQUEST LOG ===`);
  console.log(`Method: ${request.method}`);
  console.log(`URL: ${url.href}`);
  console.log(`Path: ${url.pathname}`);
  console.log(`Query: ${url.search}`);
  console.log(`Headers:`, Object.fromEntries(request.headers.entries()));
  console.log(`Content-Length: ${request.headers.get('content-length')}`);
  console.log(`Content-Type: ${request.headers.get('content-type')}`);
  console.log(`===================`);
}

export default {
  async fetch(request: Request, env: Env) {
    // Log all incoming requests for debugging
    logRequest(request, env);
    const url = new URL(request.url)

    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return withCors(request, new Response(null, { status: 204 }), env)
    }

    // Health check endpoint
    if (url.pathname === "/api/health/auth") {
      return withCors(request, await handleHealth(env), env)
    }

    // Debug endpoint - check incoming request details
    if (url.pathname === "/debug/request") {
      const body = await request.text()
      return withCors(
        request,
        new Response(JSON.stringify({
          method: request.method,
          url: url.href,
          pathname: url.pathname,
          query: Object.fromEntries(url.searchParams),
          headers: Object.fromEntries(request.headers.entries()),
          body: body,
          contentType: request.headers.get('content-type'),
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        }),
        env
      );
    }

    // Debug endpoint - check all secrets
    if (url.pathname === "/debug/env") {
      const results: Record<string, { status: 'ok' | 'missing' | 'error', length?: number, note?: string }> = {};

      // Check all required secrets
      const secrets = [
        'BETTER_AUTH_SECRET',
        'GOOGLE_CLIENT_ID',
        'GOOGLE_CLIENT_SECRET',
        'GITHUB_CLIENT_ID',
        'GITHUB_CLIENT_SECRET',
        'MAILJET_API_KEY',
        'MAILJET_SECRET_KEY',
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

      // Check env vars
      results['AUTH_BASE_URL'] = env.AUTH_BASE_URL
        ? { status: 'ok', length: env.AUTH_BASE_URL.length }
        : { status: 'missing', note: 'Env var not set' };
      results['APP_NAME'] = env.APP_NAME
        ? { status: 'ok', length: env.APP_NAME.length }
        : { status: 'missing', note: 'Env var not set' };

      // Check DB binding
      if (env.DB) {
        results['DB'] = { status: 'ok', note: 'D1 database bound' };
      } else {
        results['DB'] = { status: 'missing', note: 'D1 database not bound' };
      }

      return withCors(
        request,
        new Response(JSON.stringify({
          timestamp: new Date().toISOString(),
          env: results,
          all_ok: Object.values(results).every(r => r.status === 'ok'),
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        }),
        env
      );
    }

    // Redirect auth errors to frontend (Better Auth redirects errors to baseURL)
    if (url.pathname === "/" && url.searchParams.has("error")) {
      const error = url.searchParams.get("error")
      const frontendUrl = "https://www.smrtmart.com"
      return Response.redirect(`${frontendUrl}/login?error=${error}`, 302)
    }

    // Auth API routes
    if (url.pathname.startsWith("/api/auth")) {
      // Fix malformed Better Auth client requests where body is "[object Object]"
      // This happens when Better Auth React client incorrectly serializes the body
      const fixedRequest = async (req: Request): Promise<Request> => {
        const contentType = req.headers.get('content-type');
        if (contentType?.includes('application/json')) {
          try {
            const bodyText = await req.text();
            // Check if body is the malformed "[object Object]"
            if (bodyText === '[object Object]') {
              // Return a proper error response instead of passing to Better Auth
              return new Response(
                JSON.stringify({
                  error: 'Invalid request body',
                  message: 'Better Auth client is sending malformed request'
                }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
              );
            }
            // Reconstruct the request with the original body
            return new Request(req.url, {
              method: req.method,
              headers: req.headers,
              body: bodyText,
              duplex: 'half',
            } as any);
          } catch (e) {
            return req; // If reading fails, pass original request
          }
        }
        return req;
      };

      // Apply the request fix
      const processedRequest = await fixedRequest(request);
      // If fixedRequest returned a Response (error), return it immediately
      if (processedRequest instanceof Response) {
        return withCors(request, processedRequest, env);
      }

      const reqToUse = processedRequest as Request;
      // Custom update-user endpoint
      if (url.pathname === "/api/auth/update-user" && request.method === "POST") {
        return withCors(request, await handleUpdateUser(request, env), env)
      }

      // Handle all Better Auth endpoints
      try {
        const auth = createAuth(env)
        const response = await auth.handler(reqToUse)
        return withCors(request, response, env)
      } catch (error) {
        console.error("Auth handler error:", error)
        console.error("Request URL:", url.pathname)
        console.error("Request method:", request.method)
        console.error("Query params:", Object.fromEntries(url.searchParams))

        // Try to log the body (but don't consume it if it's a stream)
        try {
          const clonedReq = request.clone();
          const bodyText = await clonedReq.text();
          console.error("Request body:", bodyText);
        } catch (e) {
          console.error("Could not read body:", e);
        }

        console.error("Request headers keys:", Array.from(request.headers.keys()));
        console.error("Error details:", error instanceof Error ? {
          message: error.message,
          stack: error.stack,
          name: error.name,
          cause: (error as any).cause
        } : error)

        const errorBody = JSON.stringify({
          error: "Auth handler error",
          details: error instanceof Error ? error.message : String(error),
          url: url.pathname,
          method: request.method,
          type: error?.constructor?.name || "Unknown"
        })

        return withCors(
          request,
          new Response(errorBody, { status: 500, headers: { "Content-Type": "application/json" } }),
          env
        )
      }
    }

    return new Response("Not found", { status: 404 })
  },
}
