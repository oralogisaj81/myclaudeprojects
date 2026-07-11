import { betterAuth } from 'better-auth'
import { pool } from './db.js'

export const auth = betterAuth({
  database: pool,
  // Render injects RENDER_EXTERNAL_URL with the service's public URL, so
  // deploys work without hardcoding a domain. BETTER_AUTH_URL still wins
  // locally where that variable isn't set.
  baseURL: process.env.BETTER_AUTH_URL || process.env.RENDER_EXTERNAL_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  emailAndPassword: {
    enabled: true,
  },
  // In dev, the browser talks to Vite's port while Better Auth's baseURL
  // points at the Express port behind the proxy — trust any localhost
  // port so sign-in/sign-up aren't rejected as cross-origin.
  trustedOrigins: process.env.NODE_ENV === 'production' ? undefined : ['http://localhost:*'],
})
