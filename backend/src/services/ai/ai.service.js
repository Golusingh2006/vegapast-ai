import { getAiConfig } from '../../config/ai.config.js'
import ApiError from '../../utils/ApiError.js'
import { buildJobFitPrompt } from './prompt.service.js'
import { parseAiAnalysisResponse } from './responseParser.js'

const REQUEST_TIMEOUT_MS = 45000

async function callOpenRouter({ config, systemPrompt, userPrompt }) {
  const response = await fetch(config.openRouterBaseUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': config.siteUrl,
      'X-Title': config.appName,
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const errMsg =
      payload?.error?.message || `OpenRouter API returned status ${response.status}.`
    throw new ApiError(response.status === 401 ? 502 : 502, `AI Provider Error: ${errMsg}`)
  }

  return payload?.choices?.[0]?.message?.content || ''
}

async function callGemini({ config, systemPrompt, userPrompt }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    config.model
  )}:generateContent?key=${encodeURIComponent(config.apiKey)}`

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const errMsg =
      payload?.error?.message || `Gemini API returned status ${response.status}.`
    throw new ApiError(502, `AI Provider Error: ${errMsg}`)
  }

  return payload?.candidates?.[0]?.content?.parts?.[0]?.text || ''
}

/**
 * Analyzes a resume against a target role & job description strictly using an AI LLM.
 * @param {{ resumeText: string, targetRole?: string, jobDescription?: string }} input
 */
export async function analyzeResumeWithAi({ resumeText, targetRole = '', jobDescription = '' }) {
  const config = getAiConfig()

  if (!config.apiKey) {
    throw new ApiError(
      503,
      'AI API key is missing. Set OPENROUTER_API_KEY (sk-or-...) or GEMINI_API_KEY in backend/.env.'
    )
  }

  const { systemPrompt, userPrompt } = buildJobFitPrompt({
    resumeText,
    targetRole,
    jobDescription,
  })

  const rawText =
    config.provider === 'gemini'
      ? await callGemini({ config, systemPrompt, userPrompt })
      : await callOpenRouter({ config, systemPrompt, userPrompt })

  const analysis = parseAiAnalysisResponse(rawText)

  return {
    ...analysis,
    aiProvider: config.provider,
    aiModel: config.model,
  }
}
