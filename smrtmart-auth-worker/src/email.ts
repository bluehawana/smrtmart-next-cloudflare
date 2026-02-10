import type { Env } from "./env"

type MagicLinkPayload = {
  email: string
  url: string
}

export async function sendMagicLinkEmail(env: Env, payload: MagicLinkPayload) {
  const apiKey = env.MAILJET_API_KEY
  const secretKey = env.MAILJET_SECRET_KEY

  if (!apiKey || !secretKey) {
    throw new Error("Mailjet credentials not configured")
  }

  const fromEmail = env.MAIL_FROM_EMAIL || "noreply@smrtmart.com"
  const fromName = env.MAIL_FROM_NAME || "SmrtMart"
  const authHeader = `Basic ${btoa(`${apiKey}:${secretKey}`)}`

  const response = await fetch("https://api.mailjet.com/v3.1/send", {
    method: "POST",
    headers: {
      Authorization: authHeader,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      Messages: [
        {
          From: { Email: fromEmail, Name: fromName },
          To: [{ Email: payload.email }],
          Subject: "Sign in to SmrtMart",
          HTMLPart: `<!DOCTYPE html><html><head><meta charset=\"utf-8\"/><meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"/><title>Sign in to SmrtMart</title></head><body style=\"font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;\"><div style=\"background: #ffffff; padding: 40px; border: 1px solid #e5e7eb; text-align: center;\"><h1 style=\"color: #000000; margin: 0 0 20px 0; font-size: 24px; font-weight: 500;\">Welcome to SmrtMart</h1><p style=\"color: #6b7280; margin: 0 0 30px 0; font-size: 14px;\">Click the button below to sign in to your account</p><a href=\"${payload.url}\" style=\"display: inline-block; background-color: #000000; color: #ffffff; padding: 12px 32px; text-decoration: none; font-weight: 500; font-size: 14px;\">Sign in to SmrtMart</a><p style=\"color: #9ca3af; margin: 30px 0 0 0; font-size: 12px;\">This link will expire in 10 minutes. If you didn't request this email, you can safely ignore it.</p><hr style=\"border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;\"/><p style=\"color: #9ca3af; margin: 0; font-size: 11px;\">If the button doesn't work, copy and paste this link into your browser:<br/><a href=\"${payload.url}\" style=\"color: #6b7280; word-break: break-all;\">${payload.url}</a></p></div></body></html>`,
        },
      ],
    }),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Mailjet error: ${response.status} ${text}`)
  }
}
