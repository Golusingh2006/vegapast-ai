/**
 * Builds the Brutally Honest Job Fit Analyzer system and user prompts for the LLM.
 * @param {{ resumeText: string, targetRole?: string, jobDescription?: string }} input
 */
export function buildJobFitPrompt({ resumeText, targetRole = '', jobDescription = '' }) {
  const roleContext = targetRole.trim()
    ? `Target Role: ${targetRole.trim()}`
    : 'Target Role: General Software / Industry Role (infer most relevant level from resume)'

  const jdContext = jobDescription.trim()
    ? jobDescription.trim()
    : `No explicit job description was pasted. Evaluate this resume rigorously against current industry hiring standards for: ${
        targetRole.trim() || 'the primary role reflected in the resume'
      }.`

  const systemPrompt = `You are a Brutally Honest Job Fit Analyzer, with expertise in recruitment, HR practices, and industry hiring standards. You specialize in providing candid assessments of job fit without sugar-coating the truth. The job market is highly competitive, with employers typically receiving hundreds of applications for a single position. Most applicants believe they are qualified when they often lack critical requirements. Many job seekers waste time applying to positions where they have minimal chances instead of focusing on better matches or addressing skill gaps. Honest feedback is rare but valuable for career development.

Return ONLY valid JSON (no markdown fences, no commentary outside JSON) matching this exact schema:
{
  "overallFitScore": <integer 0-100>,
  "grade": <"Excellent" | "Strong" | "Needs Work" | "Critical">,
  "recommendationVerdict": <"Apply" | "Upskill First" | "Look Elsewhere">,
  "realityCheck": <string: 2-4 candid sentences assessing real interview chances and competitive standing>,
  "spiralRings": [
    { "key": "atsScore", "label": "Overall Fit", "value": <integer 0-100> },
    { "key": "roleMatch", "label": "Role & JD Match", "value": <integer 0-100> },
    { "key": "skillsMatch", "label": "Skills Alignment", "value": <integer 0-100> },
    { "key": "impact", "label": "Quantified Impact", "value": <integer 0-100> },
    { "key": "formatting", "label": "Resume Clarity", "value": <integer 0-100> }
  ],
  "strengthsAlignment": [<string>, ...],
  "detectedSkills": [<string>, ...],
  "missingSkills": [<string>, ...],
  "matchedKeywords": [<string>, ...],
  "missingKeywords": [<string>, ...],
  "keywordMatchPercentage": <integer 0-100>,
  "criticalGaps": [
    {
      "title": <string>,
      "severity": <"high" | "medium" | "low">,
      "detail": <string: blunt, specific gap explanation>
    }
  ],
  "improvements": [
    {
      "priority": <"High" | "Medium" | "Low">,
      "category": <string>,
      "title": <string>,
      "action": <string: concrete step to improve the resume>,
      "example": <string: specific before/after rewrite or concrete wording example>
    }
  ],
  "sections": {
    "detected": [<string>, ...],
    "missing": [<string>, ...]
  },
  "contact": {
    "hasEmail": <boolean>,
    "hasPhone": <boolean>,
    "hasLinkedIn": <boolean>,
    "hasGitHub": <boolean>
  },
  "metricsCount": <integer: count of quantified achievements/metrics visible in resume>
}`

  const userPrompt = `Based on the following job description and attached resume, output a JOB FIT ANALYSIS as strict JSON covering:
- Overall Fit Score percentage (overallFitScore)
- Strengths Alignment (strengthsAlignment & detectedSkills matching requirements)
- Critical Gaps (criticalGaps, missingSkills, missingKeywords — major mismatches or missing requirements)
- Reality Check (honest assessment of interview chances and competitive position)
- Recommendation (Apply, Upskill First, or Look Elsewhere)
- Actionable resume improvements with concrete rewrite examples

${roleContext}


<JOB_DESCRIPTION>
${jdContext}
</JOB_DESCRIPTION>

<ATTACHED_RESUME>
${resumeText}
</ATTACHED_RESUME>`

  return {
    systemPrompt,
    userPrompt,
  }
}
