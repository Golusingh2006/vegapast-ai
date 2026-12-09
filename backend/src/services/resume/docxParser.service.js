import mammoth from 'mammoth'
import ApiError from '../../utils/ApiError.js'

/**
 * Extracts raw text from a DOCX buffer.
 * @param {Buffer} buffer
 * @returns {Promise<{ text: string, pageCount: null }>}
 */
export async function parseDocxBuffer(buffer) {
  if (!buffer?.length) {
    throw new ApiError(400, 'Uploaded DOCX file is empty.')
  }

  let result
  try {
    result = await mammoth.extractRawText({ buffer })
  } catch (error) {
    throw new ApiError(
      422,
      `Could not parse DOCX file: ${error?.message || 'File may be corrupted.'}`
    )
  }

  const text = (result?.value || '').trim()
  if (!text) {
    throw new ApiError(422, 'No readable text found in this DOCX file.')
  }

  return {
    text,
    pageCount: null,
  }
}

