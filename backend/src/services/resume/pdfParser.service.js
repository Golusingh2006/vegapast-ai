import pdfParse from 'pdf-parse/lib/pdf-parse.js'
import ApiError from '../../utils/ApiError.js'

/**
 * Extracts raw text and page count from a PDF buffer.
 * @param {Buffer} buffer
 * @returns {Promise<{ text: string, pageCount: number | null }>}
 */
export async function parsePdfBuffer(buffer) {
  if (!buffer?.length) {
    throw new ApiError(400, 'Uploaded PDF file is empty.')
  }

  let parsed
  try {
    // Convert Node Buffer to plain Uint8Array for pdf.js compatibility on Node 24+
    parsed = await pdfParse(new Uint8Array(buffer))
  } catch (error) {
    throw new ApiError(
      422,
      `Could not parse PDF file: ${error?.message || 'File may be corrupted or password-protected.'}`
    )
  }

  const text = (parsed?.text || '').trim()
  if (!text) {
    throw new ApiError(
      422,
      'No readable text found in this PDF. Please upload a text-based PDF rather than a scanned image.'
    )
  }

  return {
    text,
    pageCount: typeof parsed.numpages === 'number' ? parsed.numpages : null,
  }
}

