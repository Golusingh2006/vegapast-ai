const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

/**
 * Validates Google auth payload (`name` and `email`).
 * @param {import('express').Request} req
 * @returns {string[]}
 */
export function validateGoogleAuth(req) {
  const errors = []
  const { name, email, credential } = req.body ?? {}

  if (typeof credential === 'string' && credential.trim().length > 20) {
    return errors
  }

  if (typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Name is required and must be at least 2 characters.')
  } else if (name.trim().length > 80) {
    errors.push('Name must not exceed 80 characters.')
  }

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push('Please provide a valid email address.')
  }

  return errors
}
