import { betterAuth } from "better-auth"
import { magicLink } from "better-auth/plugins"
import { Kysely } from "kysely"
import { D1Dialect } from "kysely-d1"
import type { Env } from "./env"
import { sendMagicLinkEmail } from "./email"

function parseOrigins(value?: string) {
  if (!value) return []
  return value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
}

export function createAuth(env: Env) {
  const db = new Kysely({
    dialect: new D1Dialect({ database: env.DB }),
  })

  const baseURL = env.AUTH_BASE_URL
  const trustedOrigins = parseOrigins(env.TRUSTED_ORIGINS)
  const cookieDomain = env.COOKIE_DOMAIN
  const useSecureCookies = baseURL ? baseURL.startsWith("https://") : true

  // Build default trusted origins
  const defaultOrigins = [
    "http://localhost:3000",
    "http://localhost:3010",
    "http://127.0.0.1:3000",
    "https://www.smrtmart.com",
    "https://smrtmart.com",
  ]
  const allOrigins = [...new Set([...defaultOrigins, ...trustedOrigins])]

  return betterAuth({
    appName: env.APP_NAME || "SmrtMart",
    secret: env.BETTER_AUTH_SECRET,
    baseURL,
    database: { db, type: "sqlite" },
    emailAndPassword: {
      enabled: false,
    },
    account: {
      accountLinking: {
        enabled: true,
        trustedProviders: ["google", "github"],
      },
    },
    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID || "",
        clientSecret: env.GOOGLE_CLIENT_SECRET || "",
        enabled: !!env.GOOGLE_CLIENT_ID,
      },
      github: {
        clientId: env.GITHUB_CLIENT_ID || "",
        clientSecret: env.GITHUB_CLIENT_SECRET || "",
        enabled: !!env.GITHUB_CLIENT_ID,
      },
    },
    plugins: [
      magicLink({
        sendMagicLink: async ({ email, url }) => {
          try {
            await sendMagicLinkEmail(env, { email, url })
          } catch (error) {
            console.error("Failed to send magic link email:", error)
            throw error
          }
        },
        expiresIn: 60 * 10, // 10 minutes
      }),
    ],
    user: {
      additionalFields: {
        role: { type: "string", defaultValue: "customer", required: false },
        marketingConsent: { type: "boolean", defaultValue: false, required: false },
        phoneNumber: { type: "string", required: false },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // 1 day
      cookieCache: { enabled: true, maxAge: 60 * 5 }, // 5 minutes
    },
    trustedOrigins: allOrigins,
    advanced: {
      generateSchema: true,
      useSecureCookies,
      cookiePrefix: "smrtmart", // Consistent cookie prefix
      crossSubDomainCookies: {
        enabled: true,
        ...(cookieDomain ? { domain: cookieDomain } : {}),
      },
    },
  })
}
