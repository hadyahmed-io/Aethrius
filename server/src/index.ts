// ──────────────────────────────────────────
// Aetherius Backend — Express Entry Point
// ──────────────────────────────────────────

import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { prisma } from './db.js'
export { prisma }
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

import worldRoutes from './routes/world.routes.js'
import novelRoutes from './routes/novel.routes.js'
import chapterRoutes from './routes/chapter.routes.js'
import uploadRoutes from './routes/upload.routes.js'
import authRoutes from './routes/auth.routes.js'
import companionRoutes from './routes/companion.routes.js'
import bookRoutes from './routes/book.routes.js'
import { securityHeaders } from './middleware/security.js'
import { syncRealBookArchive } from './services/bookSync.service.js'

// ─── Prisma Client (imported from ./db.js) ───────

// ─── Express App ──────────────────────────
export const app = express()
const PORT = parseInt(process.env.PORT || '4002', 10)

const ALLOWED_ORIGINS = new Set(
  [
    process.env.FRONTEND_URL,
    'http://localhost:3002',
    'http://127.0.0.1:3002',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://127.0.0.1:3000'
  ].filter(Boolean) as string[]
)

// ─── Security & Core Middleware ───────────
app.disable('x-powered-by')
app.use(securityHeaders)

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin / server-to-server requests (no Origin header)
      if (!origin) return callback(null, true)
      if (ALLOWED_ORIGINS.has(origin) || process.env.NODE_ENV !== 'production') {
        return callback(null, true)
      }
      callback(new Error('Origin not allowed by Aetherius CORS policy'))
    },
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Test-Rate-Limit']
  })
)

app.use(express.json({ limit: '6mb' }))
app.use('/public', express.static(path.join(__dirname, '../public')))

// ─── Health & Telemetry ──────
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'alive',
    name: 'AETHERIUS — The Infinite Living Archive',
    version: '2.0.0',
    timestamp: new Date().toISOString()
  })
})

// ─── Routes ───────────────────────────────
app.use('/api/worlds', worldRoutes)
app.use('/api/novels', novelRoutes)
app.use('/api/chapters', chapterRoutes)
app.use('/api/books', bookRoutes)
app.use('/api/upload', uploadRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/companions', companionRoutes)
app.use('/api/companion', companionRoutes)

// ─── Global Error Handler (No Stack Leak) ─
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('❌ Unhandled Error:', err.message)
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'An unexpected error occurred.'
  })
})

// ─── Start Server (unless imported in test runner) ─────
async function main() {
  try {
    await prisma.$connect()
    console.log('✅ Database connected successfully')

    app.listen(PORT, () => {
      console.log(`
  ╔══════════════════════════════════════════════════╗
  ║   ⚡ AETHERIUS ARCHIVE SERVER — ONLINE           ║
  ║   🌐 http://localhost:${PORT}                      ║
  ║   📡 API: http://localhost:${PORT}/api              ║
  ╚══════════════════════════════════════════════════╝
      `)

      // Trigger non-blocking initial real book archive synchronization if needed
      syncRealBookArchive()
        .then((res) => {
          if (res.status === 'completed') {
            console.log(`📚 Synchronized ${res.importedCount} full-text books and ${res.catalogCount} catalog records.`)
          }
        })
        .catch((err) => {
          console.warn('⚠️ Background book sync skipped:', err?.message || err)
        })
    })
  } catch (error) {
    console.error('❌ Failed to start server:', error)
    process.exit(1)
  }
}

const isTestProcess =
  process.env.NODE_ENV === 'test' ||
  process.argv.some((arg) => arg.includes('--test') || arg.includes('.test.'))

if (!isTestProcess) {
  main()
}

// ─── Graceful Shutdown ────────────────────
process.on('SIGINT', async () => {
  await prisma.$disconnect()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  await prisma.$disconnect()
  process.exit(0)
})
