import path from 'node:path'

export const MAX_RESUME_FILE_SIZE_BYTES = 2 * 1024 * 1024

export const ALLOWED_RESUME_EXTENSIONS = new Set(['.pdf', '.docx'])

export const ALLOWED_RESUME_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])

/**
 * Checks whether an uploaded file has an allowed PDF/DOCX extension and compatible MIME type.
 * @param {{ originalname?: string, mimetype?: string }} file
 * @returns {{ valid: boolean, extension: string, error?: string }}
 */
export function validateUploadedResume(file) {
  const ext = path.extname(file?.originalname || '').toLowerCase()
  const hasValidExtension = ALLOWED_RESUME_EXTENSIONS.has(ext)
  const mime = (file?.mimetype || '').toLowerCase()
  const hasValidMime =
    !mime || mime === 'application/octet-stream' || ALLOWED_RESUME_MIME_TYPES.has(mime)

  if (!hasValidExtension || !hasValidMime) {
    return {
      valid: false,
      extension: ext,
      error: 'Only PDF and DOCX files are allowed.',
    }
  }

  return {
    valid: true,
    extension: ext,
  }
}
