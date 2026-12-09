import path from 'node:path'
import ApiError from '../../utils/ApiError.js'
import { parseDocxBuffer } from './docxParser.service.js'
import { parsePdfBuffer } from './pdfParser.service.js'
import { cleanResumeText } from './resumeCleaner.service.js'

/**
 * Extracts and normalizes text from a PDF or DOCX resume file buffer.
 * @param {{ buffer: Buffer, originalname?: string, mimetype?: string }} file
 */
export async function extractResumeText(file) {
  const ext = path.extname(file?.originalname || '').toLowerCase()
  const mime = (file?.mimetype || '').toLowerCase()

  const isPdf = ext === '.pdf' || mime === 'application/pdf'
  const isDocx =
    ext === '.docx' ||
    mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

  if (!isPdf && !isDocx) {
    throw new ApiError(400, 'Unsupported file format. Only PDF and DOCX are allowed.')
  }

  const rawResult = isPdf
    ? await parsePdfBuffer(file.buffer)
    : await parseDocxBuffer(file.buffer)

  const cleaned = cleanResumeText(rawResult.text)

  return {
    text: cleaned.text,
    wordCount: cleaned.wordCount,
    lineCount: cleaned.lineCount,
    pageCount: rawResult.pageCount,
    fileType: isPdf ? 'PDF' : 'DOCX',
  }
}

