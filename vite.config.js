import { Readable } from 'node:stream'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import claude from './api/claude.js'
import contact from './api/contact.js'
import notify from './api/notify.js'

const apiRoutes = { '/api/claude': claude, '/api/contact': contact, '/api/notify': notify }
const privateVariables = [
  'ANTHROPIC_API_KEY', 'DISCORD_WEBHOOK_URL', 'RESEND_API_KEY',
  'CONTACT_FROM_EMAIL', 'CONTACT_TO_EMAIL', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN',
]

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const name of privateVariables) {
    if (!process.env[name] && env[name]) process.env[name] = env[name]
  }

  return {
    plugins: [
      react(),
      {
        name: 'local-portfolio-api',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
            const handler = apiRoutes[url.pathname]
            if (!handler) return next()
            try {
              const isBodyAllowed = req.method !== 'GET' && req.method !== 'HEAD'
              const request = new Request(url, {
                method: req.method,
                headers: req.headers,
                ...(isBodyAllowed && { body: Readable.toWeb(req), duplex: 'half' }),
              })
              const response = await handler(request)
              res.statusCode = response.status
              response.headers.forEach((value, key) => res.setHeader(key, value))
              res.end(await response.text())
            } catch {
              res.writeHead(500, { 'content-type': 'application/json' })
              res.end(JSON.stringify({ error: 'The local portfolio API is unavailable.' }))
            }
          })
        },
      },
    ],
  }
})
