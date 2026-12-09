export const SKILL_CATALOG = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'SQL', 'PHP', 'Ruby',
  'React', 'Next.js', 'Vue', 'Angular', 'HTML', 'CSS', 'Tailwind CSS', 'Redux', 'Vite', 'Webpack',
  'Node.js', 'Express', 'NestJS', 'Django', 'Flask', 'FastAPI', 'Spring Boot', 'GraphQL', 'REST API', 'Microservices',
  'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Elasticsearch', 'Firebase', 'Prisma', 'Mongoose',
  'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'CI/CD', 'GitHub Actions', 'Linux', 'Nginx', 'Terraform',
  'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy', 'Scikit-learn', 'NLP', 'LLM', 'Power BI', 'Tableau',
  'System Design', 'Data Structures', 'Algorithms', 'Git', 'Jest', 'Vitest', 'Cypress', 'Playwright', 'Agile', 'Scrum',
]

const ROLE_SKILL_PROFILES = [
  {
    match: /\b(full[\s-]?stack|mern|mean|software engineer|software developer|sde)\b/i,
    skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'REST API', 'Git', 'Docker', 'CI/CD', 'System Design'],
  },
  {
    match: /\b(front[\s-]?end|ui|react|angular|vue|web developer)\b/i,
    skills: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'HTML', 'CSS', 'Tailwind CSS', 'Redux', 'REST API', 'Git', 'Jest', 'Vite'],
  },
  {
    match: /\b(back[\s-]?end|api|server|node|java|python developer)\b/i,
    skills: ['Node.js', 'Express', 'Python', 'Java', 'SQL', 'PostgreSQL', 'MongoDB', 'Redis', 'REST API', 'Microservices', 'Docker', 'System Design'],
  },
  {
    match: /\b(data\s*scien|machine learning|ml|ai engineer|deep learning)\b/i,
    skills: ['Python', 'SQL', 'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy', 'Scikit-learn', 'NLP', 'Docker', 'Git'],
  },
  {
    match: /\b(data\s*analy|business analy|bi)\b/i,
    skills: ['SQL', 'Python', 'Pandas', 'Power BI', 'Tableau', 'PostgreSQL', 'MySQL', 'Git'],
  },
  {
    match: /\b(devops|sre|cloud|platform|infrastructure)\b/i,
    skills: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'GitHub Actions', 'Linux', 'Terraform', 'Nginx', 'Python', 'Git'],
  },
  {
    match: /\b(qa|test|sdet|automation)\b/i,
    skills: ['JavaScript', 'TypeScript', 'Python', 'Cypress', 'Playwright', 'Jest', 'REST API', 'CI/CD', 'Git'],
  },
]

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function hasSkillTerm(text, term) {
  const escaped = escapeRegex(term)
  const regex = new RegExp(`(?:^|[^a-z0-9+#.])${escaped}(?:$|[^a-z0-9+#.])`, 'i')
  return regex.test(text)
}

export function getExpectedSkillsForRole(targetRole = '') {
  const role = targetRole.trim()
  if (!role) return []

  const matched = new Set()
  for (const profile of ROLE_SKILL_PROFILES) {
    if (profile.match.test(role)) {
      profile.skills.forEach((s) => matched.add(s))
    }
  }

  if (matched.size > 0) {
    return Array.from(matched)
  }

  return ['Git', 'REST API', 'SQL', 'System Design', 'Agile'].filter((skill) =>
    SKILL_CATALOG.includes(skill)
  )
}

export function analyzeSkills({ text, targetRole = '', jobDescription = '' }) {
  const detectedSkills = SKILL_CATALOG.filter((skill) => hasSkillTerm(text, skill))
  const detectedSet = new Set(detectedSkills.map((s) => s.toLowerCase()))

  const jdSkills = jobDescription.trim()
    ? SKILL_CATALOG.filter((skill) => hasSkillTerm(jobDescription, skill))
    : []

  const roleSkills = getExpectedSkillsForRole(targetRole)

  const benchmarkSkills = Array.from(new Set([...jdSkills, ...roleSkills]))
  const missingSkills = benchmarkSkills.filter((skill) => !detectedSet.has(skill.toLowerCase()))
  const matchedSkills = benchmarkSkills.filter((skill) => detectedSet.has(skill.toLowerCase()))

  const matchRatio = benchmarkSkills.length
    ? Math.round((matchedSkills.length / benchmarkSkills.length) * 100)
    : Math.min(100, Math.round((detectedSkills.length / 10) * 100))

  return {
    detectedSkills,
    missingSkills,
    matchedBenchmarkSkills: matchedSkills,
    benchmarkCount: benchmarkSkills.length,
    skillsMatchPercentage: matchRatio,
  }
}

