// ──────────────────────────────────────────
// Aetherius — Automated Backend Test Suite
// Covers: Authentication, Session Security, CSRF, Account Isolation,
// Book Provider SSRF Guard, Chapter Extraction, Library & Reader APIs
// ──────────────────────────────────────────

process.env.NODE_ENV = 'test'

import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import type { Server } from 'node:http'
import { app, prisma } from '../index.js'
import {
  assertAllowedExternalUrl,
  extractChaptersFromGutenbergText
} from '../services/bookProviders.service.js'

let server: Server
let baseUrl = ''

const TEST_EMAIL_A = 'test-seeker-a@aetherius.archive'
const TEST_EMAIL_B = 'test-seeker-b@aetherius.archive'

interface AuthSessionData {
  userId: string
  token: string
  csrfToken: string
  cookieHeader: string
}

let userA: AuthSessionData
let userB: AuthSessionData
let sampleNovelId = ''
let sampleChapterId = ''
let createdBookmarkId = ''

function extractCookies(setCookieHeaders: string[]): string {
  return setCookieHeaders
    .map((header) => header.split(';')[0].trim())
    .filter(Boolean)
    .join('; ')
}

describe('AETHERIUS — Full-Stack API, Security & Book Ecosystem Tests', () => {
  before(async () => {
    await prisma.$connect()
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address()
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`
        }
        resolve()
      })
    })
  })

  after(async () => {
    // Clean up test artifacts & users
    try {
      const testUsers = await prisma.user.findMany({
        where: { email: { in: [TEST_EMAIL_A, TEST_EMAIL_B] } },
        select: { id: true }
      })
      const ids = testUsers.map((u) => u.id)
      if (ids.length > 0) {
        await prisma.bookmark.deleteMany({ where: { userId: { in: ids } } })
        await prisma.readingProgress.deleteMany({ where: { userId: { in: ids } } })
        await prisma.favorite.deleteMany({ where: { userId: { in: ids } } })
        await prisma.authSession.deleteMany({ where: { userId: { in: ids } } })
        await prisma.user.deleteMany({ where: { id: { in: ids } } })
      }
    } catch {
      // ignore cleanup errors
    }

    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()))
    }
    await prisma.$disconnect()
  })

  it('1. Health check & HTTP security headers are active', async () => {
    const res = await fetch(`${baseUrl}/api/health`)
    assert.equal(res.status, 200)
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff')
    assert.equal(res.headers.get('x-frame-options'), 'DENY')

    const body = (await res.json()) as any
    assert.equal(body.status, 'alive')
    assert.match(body.name, /AETHERIUS/)
  })

  it('2. Authentication: Valid Dev Login creates database session and sets HttpOnly + CSRF cookies', async () => {
    const resA = await fetch(`${baseUrl}/api/auth/dev-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: TEST_EMAIL_A, name: 'Seeker Alpha' })
    })

    assert.equal(resA.status, 200)
    const setCookiesA = resA.headers.getSetCookie ? resA.headers.getSetCookie() : []
    assert.ok(
      setCookiesA.some((c) => c.includes('aetherius_session=') && c.includes('HttpOnly')),
      'Expected HttpOnly aetherius_session cookie'
    )
    assert.ok(
      setCookiesA.some((c) => c.includes('aetherius_csrf=')),
      'Expected aetherius_csrf cookie'
    )

    const dataA = (await resA.json()) as any
    assert.equal(dataA.success, true)
    assert.equal(dataA.user.email, TEST_EMAIL_A)
    assert.ok(dataA.token)
    assert.ok(dataA.csrfToken)

    userA = {
      userId: dataA.user.id,
      token: dataA.token,
      csrfToken: dataA.csrfToken,
      cookieHeader: extractCookies(setCookiesA)
    }

    // Create second test user for cross-user authorization tests
    const resB = await fetch(`${baseUrl}/api/auth/dev-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: TEST_EMAIL_B, name: 'Seeker Beta' })
    })
    assert.equal(resB.status, 200)
    const setCookiesB = resB.headers.getSetCookie ? resB.headers.getSetCookie() : []
    const dataB = (await resB.json()) as any
    userB = {
      userId: dataB.user.id,
      token: dataB.token,
      csrfToken: dataB.csrfToken,
      cookieHeader: extractCookies(setCookiesB)
    }
    assert.notEqual(userA.userId, userB.userId)
  })

  it('3. Authentication: Rejects invalid credentials and unverified Google tokens', async () => {
    const badDev = await fetch(`${baseUrl}/api/auth/dev-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email' })
    })
    assert.equal(badDev.status, 400)

    const missingGoogle = await fetch(`${baseUrl}/api/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    })
    assert.equal(missingGoogle.status, 401)

    const forgedGoogle = await fetch(`${baseUrl}/api/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'forged.invalid.jwt.token' })
    })
    assert.equal(forgedGoogle.status, 401)
  })

  it('4. Authentication: Restores session via cookie or Bearer token and rejects invalid tokens', async () => {
    const meCookie = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: userA.cookieHeader }
    })
    assert.equal(meCookie.status, 200)
    const meCookieBody = (await meCookie.json()) as any
    assert.equal(meCookieBody.authenticated, true)
    assert.equal(meCookieBody.user.id, userA.userId)

    const meInvalid = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: 'Bearer invalid-session-token-xyz' }
    })
    assert.equal(meInvalid.status, 401)
  })

  it('5. Authentication: Blocks Dev Login when NODE_ENV is production', async () => {
    const previousEnv = process.env.NODE_ENV
    process.env.NODE_ENV = 'production'
    try {
      const res = await fetch(`${baseUrl}/api/auth/dev-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: TEST_EMAIL_A })
      })
      assert.equal(res.status, 403)
      const body = (await res.json()) as any
      assert.match(body.error, /disabled in production/i)
    } finally {
      process.env.NODE_ENV = previousEnv
    }
  })

  it('6. Book Provider Security & Parsing: Enforces SSRF allowlist and extracts Gutenberg chapters', () => {
    // Allowed external book hosts
    assert.doesNotThrow(() =>
      assertAllowedExternalUrl('https://gutendex.com/books?search=frankenstein')
    )
    assert.doesNotThrow(() =>
      assertAllowedExternalUrl('https://www.gutenberg.org/cache/epub/84/pg84.txt')
    )
    assert.doesNotThrow(() =>
      assertAllowedExternalUrl('https://openlibrary.org/search.json?q=dracula')
    )

    // Blocked protocols and hosts (SSRF protection)
    assert.throws(
      () => assertAllowedExternalUrl('http://gutendex.com/books'),
      /Disallowed protocol/
    )
    assert.throws(
      () => assertAllowedExternalUrl('https://localhost:4002/api/health'),
      /SSRF Guard/
    )
    assert.throws(
      () => assertAllowedExternalUrl('https://169.254.169.254/latest/meta-data/'),
      /SSRF Guard/
    )
    assert.throws(
      () => assertAllowedExternalUrl('https://malicious.example.org/payload.txt'),
      /SSRF Guard/
    )

    // Gutenberg text chapter extraction
    const sampleGutenberg = [
      'The Project Gutenberg eBook of Test Chronicle',
      '*** START OF THE PROJECT GUTENBERG EBOOK TEST CHRONICLE ***',
      '',
      'CHAPTER I. The Obsidian Gate',
      '',
      Array(80)
        .fill(
          'Beneath the shadow of the ancient basalt towers, the archivist unsealed the dark ledger of night and stone.'
        )
        .join(' '),
      '',
      'CHAPTER II. The Astral Sea',
      '',
      Array(80)
        .fill(
          'Across the starlit heaven and infinite cosmos, the celestial vessel sailed through eternal light.'
        )
        .join(' '),
      '',
      '*** END OF THE PROJECT GUTENBERG EBOOK TEST CHRONICLE ***',
      'Footer license notes that must be stripped.'
    ].join('\n')

    const extracted = extractChaptersFromGutenbergText(sampleGutenberg)
    assert.equal(extracted.length, 2)
    assert.equal(extracted[0].chapterNumber, 1)
    assert.match(extracted[0].title, /CHAPTER I/i)
    assert.ok(extracted[0].wordCount >= 100)
    assert.ok(!extracted[1].content.includes('Footer license notes'))
  })

  it('7. Living Library & Reader: Lists readable vs catalog-only books and loads real chapter prose', async () => {
    const readableRes = await fetch(`${baseUrl}/api/novels?availability=READABLE&limit=10`)
    assert.equal(readableRes.status, 200)
    const readableBody = (await readableRes.json()) as any
    assert.ok(Array.isArray(readableBody.novels))
    assert.ok(readableBody.novels.length > 0, 'Expected seeded readable books in archive')

    const firstReadable = readableBody.novels[0]
    assert.equal(firstReadable.isFullTextAvailable, true)
    assert.ok(firstReadable.source)
    assert.ok(firstReadable.license)
    sampleNovelId = firstReadable.id

    // Verify catalog-only filter returns only non-full-text records
    const catalogRes = await fetch(`${baseUrl}/api/novels?availability=CATALOG_ONLY&limit=10`)
    assert.equal(catalogRes.status, 200)
    const catalogBody = (await catalogRes.json()) as any
    assert.ok(Array.isArray(catalogBody.novels))
    for (const item of catalogBody.novels) {
      assert.equal(item.isFullTextAvailable, false)
    }

    // Fetch novel details & chapters
    const detailRes = await fetch(`${baseUrl}/api/novels/${sampleNovelId}`)
    assert.equal(detailRes.status, 200)
    const detailBody = (await detailRes.json()) as any
    assert.equal(detailBody.id, sampleNovelId)
    assert.ok(Array.isArray(detailBody.chapters) && detailBody.chapters.length > 0)
    sampleChapterId = detailBody.firstChapterId || detailBody.chapters[0].id

    // Fetch full chapter prose in Reader endpoint
    const chapterRes = await fetch(`${baseUrl}/api/chapters/${sampleChapterId}`)
    assert.equal(chapterRes.status, 200)
    const chapterBody = (await chapterRes.json()) as any
    assert.equal(chapterBody.id, sampleChapterId)
    assert.ok(typeof chapterBody.content === 'string' && chapterBody.content.length > 200)
    assert.ok(Array.isArray(chapterBody.allChapters) && chapterBody.allChapters.length > 0)
  })

  it('8. Authorization & CSRF Protection: Blocks unauthenticated or missing-CSRF mutations and allows valid CSRF', async () => {
    // 1) Unauthenticated request -> 401
    const unauthRes = await fetch(`${baseUrl}/api/books/bookmarks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        novelId: sampleNovelId,
        chapterId: sampleChapterId,
        paragraphIndex: 2,
        note: 'Should fail'
      })
    })
    assert.equal(unauthRes.status, 401)

    // 1b) Unauthenticated media upload -> 401
    const unauthUpload = await fetch(`${baseUrl}/api/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl: 'data:image/png;base64,iVBORw0KGgo=' })
    })
    assert.equal(unauthUpload.status, 401)

    // 2) Cookie-authenticated request WITHOUT X-CSRF-Token -> 403
    const noCsrfRes = await fetch(`${baseUrl}/api/books/bookmarks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: userA.cookieHeader
      },
      body: JSON.stringify({
        novelId: sampleNovelId,
        chapterId: sampleChapterId,
        paragraphIndex: 2,
        note: 'Missing CSRF'
      })
    })
    assert.equal(noCsrfRes.status, 403)

    // 3) Cookie-authenticated request WITH valid X-CSRF-Token -> 201
    const validRes = await fetch(`${baseUrl}/api/books/bookmarks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: userA.cookieHeader,
        'X-CSRF-Token': userA.csrfToken
      },
      body: JSON.stringify({
        novelId: sampleNovelId,
        chapterId: sampleChapterId,
        paragraphIndex: 2,
        note: 'Key Gothic Passage',
        excerpt: 'The ancient vault opened beneath the eclipse.'
      })
    })
    assert.equal(validRes.status, 201)
    const validBody = (await validRes.json()) as any
    assert.ok(validBody.bookmark?.id)
    createdBookmarkId = validBody.bookmark.id
  })

  it('9. Cross-User Account Isolation: Prevents User B from deleting User A bookmark or accessing User A companion', async () => {
    // User B tries to delete User A's bookmark
    const deleteAttempt = await fetch(`${baseUrl}/api/books/bookmarks/${createdBookmarkId}`, {
      method: 'DELETE',
      headers: {
        Cookie: userB.cookieHeader,
        'X-CSRF-Token': userB.csrfToken
      }
    })
    assert.equal(deleteAttempt.status, 403)

    // User B tries to access User A's companion state
    const companionAttempt = await fetch(`${baseUrl}/api/companion/user/${userA.userId}`, {
      headers: {
        Cookie: userB.cookieHeader
      }
    })
    assert.equal(companionAttempt.status, 403)
  })

  it('10. Reading Progress, Favorites & Logout Session Invalidation work end-to-end', async () => {
    // Save reading progress for User A
    const saveProg = await fetch(`${baseUrl}/api/books/progress`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: userA.cookieHeader,
        'X-CSRF-Token': userA.csrfToken
      },
      body: JSON.stringify({
        novelId: sampleNovelId,
        chapterId: sampleChapterId,
        paragraphIndex: 5,
        scrollPercentage: 48.5,
        completed: false
      })
    })
    assert.equal(saveProg.status, 200)

    const getProg = await fetch(`${baseUrl}/api/books/progress`, {
      headers: { Cookie: userA.cookieHeader }
    })
    assert.equal(getProg.status, 200)
    const progBody = (await getProg.json()) as any
    assert.ok(
      progBody.progress.some(
        (p: any) => p.novelId === sampleNovelId && p.paragraphIndex === 5
      )
    )

    // Toggle favorite on & off
    const favOn = await fetch(`${baseUrl}/api/books/favorites/${sampleNovelId}`, {
      method: 'POST',
      headers: {
        Cookie: userA.cookieHeader,
        'X-CSRF-Token': userA.csrfToken
      }
    })
    assert.ok(favOn.status === 201 || favOn.status === 200)
    const favOnBody = (await favOn.json()) as any
    assert.equal(favOnBody.favorited, true)

    // 11. Personal Bookshelf: Add, aggregate and delete shelf items
    const addToShelfRes = await fetch(`${baseUrl}/api/books/shelf/${sampleNovelId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: userA.cookieHeader,
        'X-CSRF-Token': userA.csrfToken
      },
      body: JSON.stringify({ status: 'WANT_TO_READ', notes: 'Must read under the obsidian moon' })
    })
    assert.equal(addToShelfRes.status, 200)

    const getShelfRes = await fetch(`${baseUrl}/api/books/shelf`, {
      headers: { Cookie: userA.cookieHeader }
    })
    assert.equal(getShelfRes.status, 200)
    const shelfBody = (await getShelfRes.json()) as any
    assert.ok(Array.isArray(shelfBody.wantToRead))
    assert.ok(shelfBody.wantToRead.some((item: any) => item.novelId === sampleNovelId))
    assert.ok(shelfBody.stats.totalBooksOnShelf >= 1)

    // 12. Deterministic Companion: Ritual, Contextual Reaction & Activity progression
    const ritualRes = await fetch(`${baseUrl}/api/companion/ritual`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: userA.cookieHeader,
        'X-CSRF-Token': userA.csrfToken
      },
      body: JSON.stringify({ companionName: 'Ignis', species: 'CELESTIAL_PHOENIX' })
    })
    assert.ok(ritualRes.status === 200 || ritualRes.status === 201)
    const ritualBody = (await ritualRes.json()) as any
    assert.ok(ritualBody.firstWords.includes('Ignis'))

    const reactionRes = await fetch(`${baseUrl}/api/companion/reaction?event=READING_START`, {
      headers: { Cookie: userA.cookieHeader }
    })
    assert.equal(reactionRes.status, 200)
    const reactionBody = (await reactionRes.json()) as any
    assert.ok(reactionBody.reaction?.quote)

    // Logout User A and verify session is invalidated in database
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: {
        Cookie: userA.cookieHeader,
        'X-CSRF-Token': userA.csrfToken
      }
    })
    assert.equal(logoutRes.status, 200)

    const afterLogoutMe = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: userA.cookieHeader }
    })
    assert.equal(afterLogoutMe.status, 401)
  })
})
