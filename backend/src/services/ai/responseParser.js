import ApiError from '../../utils/ApiError.js'

const VALID_VERDICTS = ['Apply', 'Upskill First', 'Look Elsewhere']

function clampPercentage(value, fallback = 0) {
  const num = Number(value)
  if (!Number.isFinite(num)) return fallback
  return Math.max(0, Math.min(100, Math.round(num)))
}

function deriveGrade(score) {
  if (score >= 85) return 'Excellent'
  if (score >= 70) return 'Strong'
  if (score >= 50) return 'Needs Work'
  return 'Critical'
}

function normalizeVerdict(verdict, score) {
  if (typeof verdict === 'string') {
    const match = VALID_VERDICTS.find(
      (v) => v.toLowerCase() === verdict.trim().toLowerCase()
    )
    if (match) return match
  }
  if (score >= 75) return 'Apply'
  if (score >= 45) return 'Upskill First'
  return 'Look Elsewhere'
}

function normalizeStringArray(arr) {
  if (!Array.isArray(arr)) return []
  return arr
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean)
}

/**
 * Extracts and normalizes structured JSON from an LLM text response.
 * @param {string} rawContent
 */
export function parseAiAnalysisResponse(rawContent) {
  if (!rawContent || typeof rawContent !== 'string') {
    throw new ApiError(502, 'AI service returned an empty response.')
  }

  let cleaned = rawContent.trim()
  // Strip optional markdown code fences
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fenceMatch) {
    cleaned = fenceMatch[1].trim()
  }

  const firstBrace = cleaned.indexOf('{')
  const lastBrace = cleaned.lastIndexOf('}')
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new ApiError(502, 'AI response did not contain valid JSON.')
  }

  let parsed
  try {
    parsed = JSON.parse(cleaned.slice(firstBrace, lastBrace + 1))
  } catch {
    throw new ApiError(502, 'Failed to parse AI analysis JSON response.')
  }

  const overallFitScore = clampPercentage(
    parsed.overallFitScore ?? parsed.atsScore,
    0
  )

  const grade = ['Excellent', 'Strong', 'Needs Work', 'Critical'].includes(parsed.grade)
    ? parsed.grade
    : deriveGrade(overallFitScore)

  const recommendationVerdict = normalizeVerdict(
    parsed.recommendationVerdict ?? parsed.recommendation,
    overallFitScore
  )

  const keywordMatchPercentage = clampPercentage(
    parsed.keywordMatchPercentage,
    overallFitScore
  )

  const defaultRings = [
    { key: 'atsScore', label: 'Overall Fit', value: overallFitScore },
    { key: 'roleMatch', label: 'Role & JD Match', value: keywordMatchPercentage },
    { key: 'skillsMatch', label: 'Skills Alignment', value: overallFitScore },
    { key: 'impact', label: 'Quantified Impact', value: overallFitScore },
    { key: 'formatting', label: 'Resume Clarity', value: overallFitScore },
  ]

  const spiralRings =
    Array.isArray(parsed.spiralRings) && parsed.spiralRings.length >= 3
      ? parsed.spiralRings.slice(0, 5).map((ring, idx) => ({
          key: String(ring?.key || defaultRings[idx]?.key || `ring_${idx}`),
          label: String(ring?.label || defaultRings[idx]?.label || `Metric ${idx + 1}`),
          value: clampPercentage(ring?.value, overallFitScore),
        }))
      : defaultRings

  const rawWeaknesses = Array.isArray(parsed.criticalGaps)
    ? parsed.criticalGaps
    : Array.isArray(parsed.weaknesses)
      ? parsed.weaknesses
      : []

  const weaknesses = rawWeaknesses
    .map((item) => {
      if (typeof item === 'string') {
        return { title: 'Critical Gap', severity: 'high', detail: item.trim() }
      }
      const severity = ['high', 'medium', 'low'].includes(
        String(item?.severity || '').toLowerCase()
      )
        ? String(item.severity).toLowerCase()
        : 'high'
      return {
        title: String(item?.title || 'Critical Gap').trim(),
        severity,
        detail: String(item?.detail || '').trim(),
      }
    })
    .filter((w) => w.detail)

  const improvements = (Array.isArray(parsed.improvements) ? parsed.improvements : [])
    .map((item) => {
      const priority = ['High', 'Medium', 'Low'].includes(item?.priority)
        ? item.priority
        : 'Medium'
      return {
        priority,
        category: String(item?.category || 'Resume Improvement').trim(),
        title: String(item?.title || 'Improvement Recommendation').trim(),
        action: String(item?.action || '').trim(),
        example: String(item?.example || '').trim(),
      }
    })
    .filter((imp) => imp.action)

  return {
    atsScore: overallFitScore,
    grade,
    recommendationVerdict,
    realityCheck:
      typeof parsed.realityCheck === 'string' && parsed.realityCheck.trim()
        ? parsed.realityCheck.trim()
        : 'Review the critical gaps above before applying to competitive roles.',
    spiralRings,
    strengths: normalizeStringArray(parsed.strengthsAlignment ?? parsed.strengths),
    skills: normalizeStringArray(parsed.detectedSkills ?? parsed.skills),
    missingSkills: normalizeStringArray(parsed.missingSkills),
    matchedKeywords: normalizeStringArray(parsed.matchedKeywords),
    missingKeywords: normalizeStringArray(parsed.missingKeywords),
    keywordMatchPercentage,
    weaknesses,
    improvements,
    sections: {
      detected: normalizeStringArray(parsed.sections?.detected),
      missing: normalizeStringArray(parsed.sections?.missing),
    },
    contact: {
      hasEmail: Boolean(parsed.contact?.hasEmail),
      hasPhone: Boolean(parsed.contact?.hasPhone),
      hasLinkedIn: Boolean(parsed.contact?.hasLinkedIn),
      hasGitHub: Boolean(parsed.contact?.hasGitHub),
    },
    metricsCount: Math.max(0, Number.parseInt(parsed.metricsCount ?? 0, 10) || 0),
  }
}
