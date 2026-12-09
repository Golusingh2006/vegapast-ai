import mongoose from 'mongoose'

let cached = globalThis._mongooseCache || { conn: null, promise: null }
globalThis._mongooseCache = cached

const connectDB = async () => {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn
  }

  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not set in environment variables.')
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.MONGO_URI, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
      })
      .then((m) => {
        console.log('MongoDB Connected Successfully')
        return m
      })
  }

  try {
    cached.conn = await cached.promise
  } catch (error) {
    cached.promise = null
    console.error('MongoDB Connection Failed:', error.message)
    throw error
  }

  return cached.conn
}

export default connectDB
