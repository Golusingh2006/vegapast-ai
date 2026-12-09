/**
 * Normalizes extracted resume text and computes basic structural metrics.
 * @param {string} rawText
 * @returns {{ text: string, wordCount: number, lineCount: number }}
 */
export function cleanResumeText(rawText) {
  const text = (rawText || '')
    .replace(/\u0000/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  const words = text.split(/\s+/).filter(Boolean)
  const lines = text.split('\n').filter((line) => line.trim().length > 0)

  return {
    text,
    wordCount: words.length,
    lineCount: lines.length,
  }
}

