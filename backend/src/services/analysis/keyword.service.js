import { SKILL_CATALOG, hasSkillTerm } from './skills.service.js'

const STOP_WORDS = new Set([
  'about', 'above', 'after', 'again', 'against', 'all', 'also', 'and', 'any', 'are',
  'because', 'been', 'before', 'being', 'between', 'both', 'but', 'can', 'could',
  'each', 'few', 'for', 'from', 'further', 'had', 'has', 'have', 'having', 'her',
  'here', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'into', 'its', 'itself',
  'just', 'more', 'most', 'must', 'need', 'not', 'now', 'off', 'once', 'only', 'other',
  'our', 'ours', 'out', 'over', 'own', 'per', 'same', 'she', 'should', 'some', 'such',
  'than', 'that', 'the', 'their', 'theirs', 'them', 'then', 'there', 'these', 'they',
  'this', 'those', 'through', 'too', 'under', 'until', 'very', 'was', 'were', 'what',
  'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'will', 'with', 'work',
  'working', 'years', 'year', 'you', 'your', 'yours', 'looking', 'role', 'team',
  'candidate', 'experience', 'strong', 'ability', 'skills', 'required', 'preferred',
  'responsibilities', 'requirements', 'qualification', 'qualifications', 'good', 'great',
])

export function analyzeKeywords({ text, targetRole = '', jobDescription = '' }) {
  const combinedTarget = `${targetRole || ''} ${jobDescription || ''}`.trim()
  if (!combinedTarget) {
    return {
      hasTargetContext: false,
      matchPercentage: null,
      matchedKeywords: [],
      missingKeywords: [],
    }
  }

  const curatedMatches = SKILL_CATALOG.filter((skill) => hasSkillTerm(combinedTarget, skill))

  const domainTokens = Array.from(
    new Set(
      (combinedTarget.toLowerCase().match(/[a-z][a-z0-9.+#/-]{2,}/g) ?? []).filter(
        (token) => !STOP_WORDS.has(token) && token.length <= 28
      )
    )
  )

  const combinedKeywords = Array.from(
    new Set([...curatedMatches, ...domainTokens.slice(0, 22)])
  ).slice(0, 25)

  const matchedKeywords = combinedKeywords.filter((kw) => hasSkillTerm(text, kw))
  const missingKeywords = combinedKeywords.filter((kw) => !hasSkillTerm(text, kw))

  const matchPercentage = combinedKeywords.length
    ? Math.round((matchedKeywords.length / combinedKeywords.length) * 100)
    : 0

  return {
    hasTargetContext: true,
    matchPercentage,
    matchedKeywords,
    missingKeywords: missingKeywords.slice(0, 15),
  }
}

