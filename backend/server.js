import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import authRoutes from './routes/authRoutes.js'
import grievanceRoutes from './routes/grievanceRoutes.js'
import aiRoutes from './routes/aiRoutes.js'

dotenv.config()

const isProduction = process.env.NODE_ENV === 'production'

// Fail fast if required configuration is missing
if (!process.env.JWT_SECRET) {
  console.error('FATAL: JWT_SECRET is not set.')
  process.exit(1)
}
if (isProduction && process.env.JWT_SECRET.length < 32) {
  console.error('FATAL: JWT_SECRET must be at least 32 characters in production.')
  process.exit(1)
}
if (!process.env.DATABASE_URL && !process.env.DB_HOST) {
  console.error('FATAL: set DATABASE_URL (or DB_HOST/DB_NAME/DB_USER/DB_PASSWORD).')
  process.exit(1)
}

const app = express()
const PORT = process.env.PORT || 5000

// Required when running behind a proxy (Render, Railway, Heroku, Nginx)
app.set('trust proxy', 1)

// CORS: CLIENT_URL may be a comma-separated list of allowed frontend origins
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean)

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser clients (curl, health checks) that send no Origin
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
      return callback(new Error(`Origin ${origin} not allowed by CORS`))
    },
  })
)

app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to CampusCare Backend API',
  })
})

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CampusCare backend is running successfully',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/grievances', grievanceRoutes)
app.use('/api/ai', aiRoutes)

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' })
})

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('Server error:', err.message)

  res.status(err.status || 500).json({
    success: false,
    message: 'An unexpected server error occurred',
  })
})

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`CampusCare backend listening on port ${PORT} (${process.env.NODE_ENV || 'development'})`)
  console.log(`Allowed origins: ${allowedOrigins.join(', ')}`)
  console.log(`AI service: ${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000'}`)
})

// Graceful shutdown for container/platform restarts
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    console.log(`${signal} received, shutting down...`)
    server.close(() => process.exit(0))
  })
}
