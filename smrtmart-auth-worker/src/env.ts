export interface Env {
  DB: D1Database
  BETTER_AUTH_SECRET: string
  AUTH_BASE_URL?: string
  TRUSTED_ORIGINS?: string
  COOKIE_DOMAIN?: string
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  GITHUB_CLIENT_ID?: string
  GITHUB_CLIENT_SECRET?: string
  MAILJET_API_KEY?: string
  MAILJET_SECRET_KEY?: string
  MAIL_FROM_EMAIL?: string
  MAIL_FROM_NAME?: string
  APP_NAME?: string
}
