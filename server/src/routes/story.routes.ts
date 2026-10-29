import { Router, Request, Response } from 'express'
import { prisma } from '../index.js'
import { generatePrologue, generateNarration } from '../services/gemini.service.js'
import { generateSpeech } from '../services/tts.service.js'

const router = Router()

// ─── POST /start — Start a new story session ──────
router.post('/start', async (req: Request, res: Response) => {
  try {
    const { userId, worldId, narratorStyle = 'CHRONICLER' } = req.body

    if (!userId || !worldId) {
      res.status(400).json({ error: 'Missing required fields', required: ['userId', 'worldId'] })
      return
    }

    let user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) {
      user = await prisma.user.create({
        data: { id: userId, name: 'Developer', email: 'dev@local.test' }
      })
    }
    const world = await prisma.world.findUnique({ where: { id: worldId } })

    if (!world) {
      res.status(404).json({ error: 'World not found' })
      return
    }

    const worldLore = world.lore || world.premise
    const prologueResult = await generatePrologue(narratorStyle, worldLore)
    const prologueText = prologueResult.text

    // Generate speech (optional — don't fail if TTS errors)
    let audioUrl: string | null = null
    try {
      const speechResult = await generateSpeech(prologueText, narratorStyle)
      audioUrl = speechResult.audioUrl
    } catch (ttsError) {
      console.warn('⚠️ TTS generation failed, continuing without audio:', ttsError)
    }

    const session = await prisma.storySession.create({
      data: {
        narratorStyle,
        userId,
        worldId,
        turnCount: 0,
        logs: {
          create: {
            turnNumber: 0,
            sender: 'narrator',
            content: prologueText,
            audioUrl: audioUrl,
          },
        },
      },
      include: { logs: true },
    })

    res.status(201).json({ sessionId: session.id, prologueText, audioUrl })
  } catch (error) {
    console.error('❌ Error starting story session:', error)
    res.status(500).json({ error: 'Failed to start story session' })
  }
})

// ─── POST /interact — Take a story action ──────
router.post('/interact', async (req: Request, res: Response) => {
  try {
    const { sessionId, userAction } = req.body

    if (!sessionId || !userAction) {
      res.status(400).json({ error: 'Missing required fields', required: ['sessionId', 'userAction'] })
      return
    }

    const session = await prisma.storySession.findUnique({
      where: { id: sessionId },
      include: {
        world: { select: { lore: true, premise: true, name: true, genre: true } },
        logs: { orderBy: { createdAt: 'desc' as const }, take: 20 },
      },
    })

    if (!session) { res.status(404).json({ error: 'Session not found' }); return }
    if (!session.isActive) { res.status(400).json({ error: 'Session is no longer active' }); return }

    // Build history context (chronological order)
    const recentLogs = [...session.logs].reverse()
    const history = recentLogs.map((log: any) => ({
      sender: log.sender,
      content: log.content,
    }))

    const worldLore = session.world?.lore || session.world?.premise || ''
    const fullContext = session.summaryMemory
      ? `[Previous story summary]: ${session.summaryMemory}\n\n${worldLore}`
      : worldLore

    const narrationResult = await generateNarration(session.narratorStyle, fullContext, history, userAction)
    const responseText = narrationResult.text

    let audioUrl: string | null = null
    try {
      const speechResult = await generateSpeech(responseText, session.narratorStyle)
      audioUrl = speechResult.audioUrl
    } catch (ttsError) {
      console.warn('⚠️ TTS generation failed, continuing without audio:', ttsError)
    }

    const newTurnCount = session.turnCount + 1

    await prisma.$transaction([
      prisma.storyLog.create({
        data: {
          turnNumber: session.turnCount + 1,
          sender: 'user',
          content: userAction,
          sessionId
        }
      }),
      prisma.storyLog.create({
        data: {
          turnNumber: session.turnCount + 2,
          sender: 'narrator',
          content: responseText,
          audioUrl: audioUrl,
          sessionId
        }
      }),
      prisma.storySession.update({ where: { id: sessionId }, data: { turnCount: newTurnCount } }),
    ])

    // TODO: If turnCount is a multiple of 10, compress older logs into summaryMemory

    res.json({ responseText, audioUrl, turnCount: newTurnCount })
  } catch (error) {
    console.error('❌ Error processing story interaction:', error)
    res.status(500).json({ error: 'Failed to process story interaction' })
  }
})

// ─── GET /sessions/:userId — Get active sessions for a user ──────
router.get('/sessions/:userId', async (req: Request, res: Response) => {
  try {
    const userId = String(req.params.userId)

    const sessions = await prisma.storySession.findMany({
      where: { userId, isActive: true },
      orderBy: { updatedAt: 'desc' },
      include: {
        world: { select: { id: true, name: true, genre: true, heroImageUrl: true } },
        _count: { select: { logs: true } },
      },
    })

    res.json(sessions)
  } catch (error) {
    console.error('❌ Error fetching user sessions:', error)
    res.status(500).json({ error: 'Failed to fetch sessions' })
  }
})

// ─── GET /session/:sessionId — Get session details with recent logs ──────
router.get('/session/:sessionId', async (req: Request, res: Response) => {
  try {
    const sessionId = String(req.params.sessionId)

    const session = await prisma.storySession.findUnique({
      where: { id: sessionId },
      include: {
        world: { select: { id: true, name: true, genre: true, premise: true, heroImageUrl: true } },
        logs: {
          orderBy: { createdAt: 'asc' },
          take: 50,
        },
      },
    })

    if (!session) {
      res.status(404).json({ error: 'Session not found' })
      return
    }

    res.json(session)
  } catch (error) {
    console.error('❌ Error fetching session:', error)
    res.status(500).json({ error: 'Failed to fetch session details' })
  }
})

// ─── DELETE /session/:sessionId — End/archive a session ──────
router.delete('/session/:sessionId', async (req: Request, res: Response) => {
  try {
    const sessionId = String(req.params.sessionId)

    const session = await prisma.storySession.findUnique({ where: { id: sessionId } })
    if (!session) {
      res.status(404).json({ error: 'Session not found' })
      return
    }

    const updated = await prisma.storySession.update({
      where: { id: sessionId },
      data: { isActive: false },
    })

    res.json({ message: 'Session archived successfully', session: updated })
  } catch (error) {
    console.error('❌ Error ending session:', error)
    res.status(500).json({ error: 'Failed to end session' })
  }
})

export default router
