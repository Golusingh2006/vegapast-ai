import multer from 'multer'
import ApiError from '../utils/ApiError.js'

/**
 * Global Express error handling middleware returning consistent JSON responses.
 */
// eslint-disable-next-line no-unused-vars
const errorMiddleware = (err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        message: 'File exceeds the 2MB limit. Please choose a smaller file.',
      })
    }

    return res.status(400).json({
      success: false,
      message: err.message || 'File upload failed.',
    })
  }

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors?.length ? err.errors : undefined,
    })
  }

  const statusCode = Number.isInteger(err?.statusCode) ? err.statusCode : 500
  return res.status(statusCode).json({
    success: false,
    message: err?.message || 'Internal server error.',
  })
}

export default errorMiddleware
