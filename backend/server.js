// import 'dotenv/config'
// import app from './src/app.js'
// import connectDB from './src/config/db.js'

// const PORT = Number.parseInt(process.env.PORT || '5000', 10)

// const startServer = async () => {
//   try {
//     await connectDB()

//     app.listen(PORT, () => {
//       console.log(`Server running on http://localhost:${PORT}`)
//     })
//   } catch (error) {
//     console.error('Server startup failed:', error.message)
//     process.exit(1)
//   }
// }

// if (!process.env.VERCEL) {
//   startServer()
// }

// export default app



// check mark

import 'dotenv/config'
import app from './src/app.js'
import connectDB from './src/config/db.js'

const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    await connectDB()

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Vegapast API running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Server startup failed:', error.message)
    process.exit(1)
  }
}

startServer()
