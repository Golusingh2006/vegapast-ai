const WEAK_PHRASES = [
  'responsible for',
  'worked on',
  'helped with',
  'assisted with',
  'duties included',
  'tasked with',
  'handled various',
]

const FIRST_PERSON_REGEX = /\b(I|my|me|myself)\b/g

export function analyzeGrammarAndFormatting({ text, wordCount }) {
  const lower = text.toLowerCase()
  const hasBullets = /(?:^|\n)\s*(?:[-*•▪●]|\d+\.)\s+/m.test(text)
  const weakPhrasesFound = WEAK_PHRASES.filter((phrase) => lower.includes(phrase))
  const firstPersonMatches = text.match(FIRST_PERSON_REGEX) ?? []

  let score = 100
  const issues = []

  if (!hasBullets) {
    score -= 22
    issues.push('No clear bullet points detected. Use bullet points under Experience and Projects.')
  }

  if (weakPhrasesFound.length > 0) {
    score -= Math.min(20, weakPhrasesFound.length * 7)
    issues.push(
      `Replace passive phrasing (${weakPhrasesFound.slice(0, 3).join(', ')}) with strong ownership verbs.`
    )
  }

  if (firstPersonMatches.length >= 2) {
    score -= 12
    issues.push('Avoid first-person pronouns (I, my, me) in resume bullet points.')
  }

  if (wordCount < 220) {
    score -= 25
    issues.push(`Resume is too brief (${wordCount} words). Aim for 350–800 words of concrete experience.`)
  } else if (wordCount > 1100) {
    score -= 15
    issues.push(`Resume is dense (${wordCount} words). Trim older details to keep it concise (under 900 words).`)
  }

  return {
    score: Math.max(20, score),
    hasBullets,
    wordCount,
    weakPhrasesFound,
    firstPersonCount: firstPersonMatches.length,
    issues,
  }
}

