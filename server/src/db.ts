// ──────────────────────────────────────────
// Aetherius Backend — Prisma Singleton Client
// ──────────────────────────────────────────

import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

// Zero-config fallback for seamless local cloning
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'file:./dev.db'
}

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error']
})
