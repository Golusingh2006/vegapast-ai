export const MAX_TARGET_ROLE_LENGTH = 120
export const MAX_JOB_DESCRIPTION_LENGTH = 10000

/**
 * Validates `targetRole` and `jobDescription` field types and length bounds.
 * @param {object} body
 * @returns {string[]}
 */
function validateRoleAndDescription(body = {}) {
  const errors = []
  const { targetRole, jobDescription } = body

  if (targetRole !== undefined && targetRole !== null) {
    if (typeof targetRole !== 'string') {
      errors.push('targetRole must be a string.')
    } else if (targetRole.trim().length > MAX_TARGET_ROLE_LENGTH) {
      errors.push(`targetRole must not exceed ${MAX_TARGET_ROLE_LENGTH} characters.`)
    }
  }

  if (jobDescription !== undefined && jobDescription !== null) {
    if (typeof jobDescription !== 'string') {
      errors.push('jobDescription must be a string.')
    } else if (jobDescription.trim().length > MAX_JOB_DESCRIPTION_LENGTH) {
      errors.push(
        `jobDescription must not exceed ${MAX_JOB_DESCRIPTION_LENGTH} characters.`
      )
    }
  }

  return errors
}

/**
 * Validates `POST /api/analysis/analyze` multipart upload & role/JD payload.
 * @param {import('express').Request} req
 * @returns {string[]}
 */
export function validateAnalyzeInput(req) {
  const errors = []

  if (!req.file) {
    errors.push('Please upload a PDF or DOCX resume file.')
  }

  errors.push(...validateRoleAndDescription(req.body))
  return errors
}

/**
 * Validates `POST /api/analysis/reanalyze/:resumeId` body fields.
 * @param {import('express').Request} req
 * @returns {string[]}
 */
export function validateReanalyzeInput(req) {
  return validateRoleAndDescription(req.body)
}
