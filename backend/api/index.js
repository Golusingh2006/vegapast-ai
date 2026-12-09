import app from '../src/app.js'
import connectDB from '../src/config/db.js'

export default async function handler(req, res) {
  if (req.method !== 'OPTIONS' && req.url !== '/') {
    try {
      await connectDB()
    } catch (error) {
      req.dbError = error.message
      console.error('Database connection failed in serverless handler:', error.message)
    }
  }

  return app(req, res)
}
