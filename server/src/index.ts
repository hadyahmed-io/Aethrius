/// ──────────────────────────────────────────
// Aetherius Backend — Express Entry Point
// ──────────────────────────────────────────

import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { PrismaClient } from '@prisma/client'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

import worldRoutes from './routes/world.routes.js'
import storyRoutes from './routes/story.routes.js'
import visualRoutes from './routes/visual.routes.js'
import novelRoutes from './routes/novel.routes.js'
import chapterRoutes from './routes/chapter.routes.js'
import uploadRoutes from './routes/upload.routes.js'
import authRoutes from './routes/auth.routes.js'
import companionRoutes from './routes/companion.routes.js'

// ─── Prisma Client (singleton) ────────────
export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['error'],
})

// ─── Express App ──────────────────────────
const app = express()
const PORT = parseInt(process.env.PORT || '4000', 10)

// ─── Middleware ───────────────────────────
app.use(cors({
  origin: (origin, callback) => {
    // Allow all origins for local development to avoid strict browser issues
    callback(null, true)
  },
  credentials: true,
}))
app.use(express.json({ limit: '10mb' }))
app.use('/public', express.static(path.join(__dirname, '../public')))

// ─── Health Check ─────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'alive',
    name: 'Aetherius Backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  })
})

// ─── Routes ───────────────────────────────
app.use('/api/worlds', worldRoutes)
app.use('/api/stories', storyRoutes)
app.use('/api/visuals', visualRoutes)
app.use('/api/novels', novelRoutes)
app.use('/api/chapters', chapterRoutes)
app.use('/api/upload', uploadRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/companion', companionRoutes)

// ─── Global Error Handler ─────────────────
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('❌ Unhandled Error:', err.message)
  console.error(err.stack)
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong',
  })
})

// ─── Start Server ─────────────────────────
async function main() {
  try {
    await prisma.$connect()
    console.log('✅ Database connected successfully')

    app.listen(PORT, () => {
      console.log(`
  ╔══════════════════════════════════════════════╗
  ║                                              ║
  ║   ⚡ AETHERIUS SERVER — ONLINE               ║
  ║                                              ║
  ║   🌐 http://localhost:${PORT}                  ║
  ║   📡 API: http://localhost:${PORT}/api          ║
  ║   💚 Health: http://localhost:${PORT}/api/health ║
  ║                                              ║
  ╚══════════════════════════════════════════════╝
      `)
    })
  } catch (error) {
    console.error('❌ Failed to start server:', error)
    process.exit(1)
  }
}

main()

// ─── Graceful Shutdown ────────────────────
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...')
  await prisma.$disconnect()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  await prisma.$disconnect()
  process.exit(0)
})
