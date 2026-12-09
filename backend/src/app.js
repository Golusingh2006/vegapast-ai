import 'dotenv/config'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
import connectDB from './config/db.js'
import errorMiddleware from './middlewares/error.middleware.js'
import analysisRoutes from './routes/analysis.routes.js'
import authRouter from './routes/auth.routes.js'
import paymentRouter from './routes/payment.routes.js'
import resumeRoutes from './routes/resume.routes.js'
import userRouter from './routes/user.routes.js'
import ApiError from './utils/ApiError.js'

const app = express()
app.set('trust proxy', 1)

const allowedOrigins = new Set(
  [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5174',
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
    ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : []),
    ...(process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : []),
  ]
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean)
)

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true)
      }
      return callback(new ApiError(403, `Origin ${origin} is not allowed by CORS.`))
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

app.use(express.json())
app.use(cookieParser())

app.get('/', (_req, res) => {
  return res.status(200).json({
    success: true,
    service: 'Vegapast AI Resume Analyzer API',
    health: '/api/health',
  })
})

app.get('/api/health', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1
  return res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    status: dbReady ? 'ok' : 'degraded',
    database: dbReady ? 'connected' : 'disconnected',
    ...(dbReady ? {} : { reason: req.dbError || 'Database not connected' }),
    timestamp: new Date().toISOString(),
  })
})

app.use(async (req, res, next) => {
  if (req.method === 'OPTIONS') {
    return next()
  }

  if (req.dbError) {
    return res.status(503).json({
      success: false,
      message: `Database unavailable: ${req.dbError}. Ensure MONGO_URI is set in Vercel and 0.0.0.0/0 is allowed in MongoDB Atlas Network Access.`,
    })
  }

  if (process.env.VERCEL && mongoose.connection.readyState !== 1) {
    try {
      await connectDB()
    } catch (error) {
      return res.status(503).json({
        success: false,
        message: `Database unavailable: ${error.message}. Ensure MONGO_URI is set in Vercel and 0.0.0.0/0 is allowed in MongoDB Atlas Network Access.`,
      })
    }
  }

  return next()
})

app.use('/api/auth', authRouter)
app.use('/api/user', userRouter)
app.use('/api/resume', resumeRoutes)
app.use('/api/analysis', analysisRoutes)
app.use('/api/payment', paymentRouter)

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  })
})

app.use(errorMiddleware)

export default app
