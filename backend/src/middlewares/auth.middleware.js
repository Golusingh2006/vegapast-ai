import jwt from 'jsonwebtoken'

function extractToken(req) {
  if (req.cookies?.token) return req.cookies.token
  const authHeader = req.headers.authorization || ''
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim()
  }
  return null
}

/**
 * Requires a valid JWT token (from HTTP-only cookie or Bearer header).
 */
const isAuth = (req, res, next) => {
  try {
    const token = extractToken(req)
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please login.',
      })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.userId = decoded.userId
    return next()
  } catch (error) {
    console.error('Authentication Error:', error.message)
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please login again.',
    })
  }
}

/**
 * Attaches req.userId if a valid token exists, but allows unauthenticated requests to proceed.
 */
export const optionalAuth = (req, _res, next) => {
  try {
    const token = extractToken(req)
    if (token && process.env.JWT_SECRET) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      req.userId = decoded.userId
    }
  } catch {
    // Ignore invalid/expired token for optional auth routes
  }
  return next()
}

export default isAuth
