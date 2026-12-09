import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import app from '../src/app.js'
import genToken from '../src/config/token.js'
import { buildJobFitPrompt } from '../src/services/ai/prompt.service.js'
import { parseAiAnalysisResponse } from '../src/services/ai/responseParser.js'
import { validateGoogleAuth } from '../src/validators/auth.validator.js'
import {
  validateCreateOrder,
  validateVerifyPayment,
} from '../src/validators/payment.validator.js'
import {
  MAX_JOB_DESCRIPTION_LENGTH,
  MAX_TARGET_ROLE_LENGTH,
  validateAnalyzeInput,
  validateReanalyzeInput,
} from '../src/validators/resume.validator.js'

function createValidPdfBlob() {
  return new Blob(['%PDF-1.4\n1 0 obj <<>> endobj\ntrailer <<>>\n%%EOF'], {
    type: 'application/pdf',
  })
}

describe('Validators & AI Pipeline Unit Tests', () => {
  it('validateGoogleAuth rejects invalid email and accepts valid payload', () => {
    const badErrors = validateGoogleAuth({ body: { name: 'A', email: 'not-an-email' } })
    assert.equal(badErrors.length, 2)

    const okErrors = validateGoogleAuth({
      body: { name: 'Alex Sharma', email: 'alex@example.com' },
    })
    assert.deepEqual(okErrors, [])
  })

  it('validateAnalyzeInput & validateReanalyzeInput enforce role and JD max lengths', () => {
    const missingFile = validateAnalyzeInput({ body: {}, file: undefined })
    assert.ok(missingFile.length >= 1)

    const longRole = 'x'.repeat(MAX_TARGET_ROLE_LENGTH + 1)
    const longJd = 'y'.repeat(MAX_JOB_DESCRIPTION_LENGTH + 1)
    const lengthErrors = validateReanalyzeInput({
      body: { targetRole: longRole, jobDescription: longJd },
    })
    assert.equal(lengthErrors.length, 2)

    const okErrors = validateReanalyzeInput({
      body: { targetRole: 'Backend Engineer', jobDescription: 'Node.js & MongoDB' },
    })
    assert.deepEqual(okErrors, [])
  })

  it('payment validators enforce positive amount/credits and Razorpay fields', () => {
    const badOrder = validateCreateOrder({ body: { amount: -10, credits: 1.5 } })
    assert.equal(badOrder.length, 2)

    const okOrder = validateCreateOrder({ body: { amount: 499, credits: 500 } })
    assert.deepEqual(okOrder, [])

    const badVerify = validateVerifyPayment({ body: { razorpay_order_id: 'ord_1' } })
    assert.equal(badVerify.length, 2)
  })

  it('AI prompt builder and response parser handle Brutally Honest Job Fit schema', () => {
    const prompt = buildJobFitPrompt({
      resumeText: 'React developer with 1 year experience',
      targetRole: 'Senior Staff Engineer',
      jobDescription: 'Requires 8+ years distributed systems and Kubernetes.',
    })
    assert.ok(prompt.systemPrompt.includes('Brutally Honest Job Fit Analyzer'))
    assert.ok(prompt.userPrompt.includes('Requires 8+ years distributed systems'))

    const fencedJson = [
      '```json',
      JSON.stringify({
        overallFitScore: 28,
        recommendationVerdict: 'Look Elsewhere',
        realityCheck: 'Significant experience gap for a Senior Staff role.',
        spiralRings: [
          { key: 'atsScore', label: 'Overall Fit', value: 28 },
          { key: 'roleMatch', label: 'Role & JD Match', value: 20 },
          { key: 'skillsMatch', label: 'Skills Alignment', value: 30 },
          { key: 'impact', label: 'Quantified Impact', value: 25 },
          { key: 'formatting', label: 'Resume Clarity', value: 65 },
        ],
        strengthsAlignment: ['Frontend React fundamentals'],
        detectedSkills: ['React', 'JavaScript'],
        missingSkills: ['Kubernetes', 'Distributed Systems'],
        matchedKeywords: ['React'],
        missingKeywords: ['Kubernetes'],
        keywordMatchPercentage: 20,
        criticalGaps: [
          {
            title: 'Seniority Mismatch',
            severity: 'high',
            detail: '1 year experience vs 8+ years required.',
          },
        ],
        improvements: [
          {
            priority: 'High',
            category: 'Target Alignment',
            title: 'Target mid-level roles first',
            action: 'Apply to Junior/Mid Frontend roles while building systems experience.',
            example: 'Focus applications on Frontend Engineer (1–3 yrs).',
          },
        ],
      }),
      '```',
    ].join('\n')

    const parsed = parseAiAnalysisResponse(fencedJson)
    assert.equal(parsed.atsScore, 28)
    assert.equal(parsed.grade, 'Critical')
    assert.equal(parsed.recommendationVerdict, 'Look Elsewhere')
    assert.equal(parsed.weaknesses.length, 1)
    assert.equal(parsed.improvements.length, 1)
  })
})

describe('Backend API Endpoint Validation Tests', () => {
  let server
  let baseUrl
  let authCookie

  before(async () => {
    if (!process.env.JWT_SECRET) {
      process.env.JWT_SECRET = 'test-jwt-secret-for-automated-suite'
    }
    const token = genToken('507f1f77bcf86cd799439011')
    authCookie = `token=${token}`

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address()
        baseUrl = `http://127.0.0.1:${port}`
        resolve()
      })
    })
  })

  after(async () => {
    server.closeAllConnections?.()
    await new Promise((resolve) => server.close(resolve))
  })

  it('GET /api/health returns JSON with CORS headers for localhost:5173', async () => {
    const res = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'http://localhost:5173' },
    })
    assert.ok([200, 503].includes(res.status))
    assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:5173')
    assert.equal(res.headers.get('access-control-allow-credentials'), 'true')
    const body = await res.json()
    assert.ok('database' in body)
  })

  it('unknown routes return 404 JSON', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`)
    assert.equal(res.status, 404)
    const body = await res.json()
    assert.equal(body.success, false)
  })

  it('POST /api/auth/google rejects invalid email and missing name with 400', async () => {
    const res = await fetch(`${baseUrl}/api/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'bad-email' }),
    })
    assert.equal(res.status, 400)
    const body = await res.json()
    assert.equal(body.success, false)
  })

  it('GET /api/auth/logout clears cookie with 200', async () => {
    const res = await fetch(`${baseUrl}/api/auth/logout`)
    assert.equal(res.status, 200)
    const body = await res.json()
    assert.equal(body.success, true)
  })

  it('GET /api/user/current-user requires auth (401)', async () => {
    const res = await fetch(`${baseUrl}/api/user/current-user`)
    assert.equal(res.status, 401)
  })

  it('POST /api/payment/order & /verify require auth (401) and validate inputs (400)', async () => {
    const unauth = await fetch(`${baseUrl}/api/payment/order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: 100, credits: 100 }),
    })
    assert.equal(unauth.status, 401)

    const badOrder = await fetch(`${baseUrl}/api/payment/order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: authCookie,
      },
      body: JSON.stringify({ amount: 0, credits: -5 }),
    })
    assert.equal(badOrder.status, 400)

    const badVerify = await fetch(`${baseUrl}/api/payment/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: authCookie,
      },
      body: JSON.stringify({ razorpay_order_id: 'ord_123' }),
    })
    assert.equal(badVerify.status, 400)
  })

  it('POST /api/resume/upload rejects missing file (400), unsupported type (400), and >2MB (413)', async () => {
    const missing = await fetch(`${baseUrl}/api/resume/upload`, { method: 'POST' })
    assert.equal(missing.status, 400)

    const badTypeForm = new FormData()
    badTypeForm.append('resume', new Blob(['hello'], { type: 'text/plain' }), 'notes.txt')
    const badType = await fetch(`${baseUrl}/api/resume/upload`, {
      method: 'POST',
      body: badTypeForm,
    })
    assert.equal(badType.status, 400)

    const bigForm = new FormData()
    bigForm.append(
      'resume',
      new Blob([new Uint8Array(2 * 1024 * 1024 + 64)], { type: 'application/pdf' }),
      'huge.pdf'
    )
    const tooBig = await fetch(`${baseUrl}/api/resume/upload`, {
      method: 'POST',
      body: bigForm,
    })
    assert.equal(tooBig.status, 413)
  })

  it('GET /api/resume/:id/download and DELETE /api/resume/:id reject invalid ObjectId (400)', async () => {
    const dl = await fetch(`${baseUrl}/api/resume/not-valid-id/download`)
    assert.equal(dl.status, 400)

    const del = await fetch(`${baseUrl}/api/resume/not-valid-id`, { method: 'DELETE' })
    assert.equal(del.status, 400)
  })

  it('GET /api/payment/history requires auth (401)', async () => {
    const res = await fetch(`${baseUrl}/api/payment/history`)
    assert.equal(res.status, 401)
  })

  it('POST /api/analysis/analyze requires auth (401) and enforces file presence and max lengths (400)', async () => {
    const unauth = await fetch(`${baseUrl}/api/analysis/analyze`, { method: 'POST' })
    assert.equal(unauth.status, 401)

    const missing = await fetch(`${baseUrl}/api/analysis/analyze`, {
      method: 'POST',
      headers: { Cookie: authCookie },
    })
    assert.equal(missing.status, 400)

    const longRoleForm = new FormData()
    longRoleForm.append('resume', createValidPdfBlob(), 'resume.pdf')
    longRoleForm.append('targetRole', 'R'.repeat(MAX_TARGET_ROLE_LENGTH + 5))
    const longRoleRes = await fetch(`${baseUrl}/api/analysis/analyze`, {
      method: 'POST',
      headers: { Cookie: authCookie },
      body: longRoleForm,
    })
    assert.equal(longRoleRes.status, 400)

    const longJdForm = new FormData()
    longJdForm.append('resume', createValidPdfBlob(), 'resume.pdf')
    longJdForm.append('jobDescription', 'J'.repeat(MAX_JOB_DESCRIPTION_LENGTH + 5))
    const longJdRes = await fetch(`${baseUrl}/api/analysis/analyze`, {
      method: 'POST',
      headers: { Cookie: authCookie },
      body: longJdForm,
    })
    assert.equal(longJdRes.status, 400)
  })

  it('POST /api/analysis/reanalyze/:resumeId & /:id routes reject invalid ObjectIds and oversized body (400)', async () => {
    const badReanalyzeId = await fetch(`${baseUrl}/api/analysis/reanalyze/invalid-id`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: authCookie },
      body: JSON.stringify({ targetRole: 'DevOps Engineer' }),
    })
    assert.equal(badReanalyzeId.status, 400)

    const longRoleReanalyze = await fetch(
      `${baseUrl}/api/analysis/reanalyze/507f1f77bcf86cd799439011`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: authCookie },
        body: JSON.stringify({ targetRole: 'R'.repeat(MAX_TARGET_ROLE_LENGTH + 1) }),
      }
    )
    assert.equal(longRoleReanalyze.status, 400)

    const badGet = await fetch(`${baseUrl}/api/analysis/invalid-id`, {
      headers: { Cookie: authCookie },
    })
    assert.equal(badGet.status, 400)

    const badDelete = await fetch(`${baseUrl}/api/analysis/invalid-id`, {
      method: 'DELETE',
      headers: { Cookie: authCookie },
    })
    assert.equal(badDelete.status, 400)
  })
})
