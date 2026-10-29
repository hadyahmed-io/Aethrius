// ──────────────────────────────────────────
// Aetherius — Auth Routes
// Mount: /api/auth
// ──────────────────────────────────────────

import { Router, type Request, type Response } from 'express'
import { OAuth2Client } from 'google-auth-library'
import { prisma } from '../index.js'

const router = Router()
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

router.post('/google', async (req: Request, res: Response) => {
  try {
    const { userInfo } = req.body
    if (!userInfo || !userInfo.sub) {
      res.status(400).json({ error: 'Missing or invalid userInfo' })
      return
    }

    const { sub: googleId, email, name, picture } = userInfo

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { email: email || '' }
    })

    if (!user) {
      user = await prisma.user.create({
        data: {
          id: googleId, // Use Google ID as main ID for now
          email: email || '',
          name: name || 'Author',
          avatarUrl: picture || null,
        }
      })
    } else {
      // Keep existing users in sync with their latest Google name and picture
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          name: user.name || name || 'Author',
          avatarUrl: picture || user.avatarUrl,
        }
      })
    }

    // Usually you'd create a JWT here to send back to the client.
    // We are simulating a token with the user ID for now.
    res.status(200).json({ 
      success: true, 
      user: user, 
      token: `dummy-token-${googleId}` 
    })

  } catch (error) {
    console.error('❌ Google Auth Error:', error)
    res.status(500).json({ error: 'Authentication failed' })
  }
})

export default router
