
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import authRoutes from './routes/authRoutes.js'
import grievanceRoutes from './routes/grievanceRoutes.js'
import aiRoutes from './routes/aiRoutes.js'

dotenv.config()

console.log('JWT_SECRET loaded:', Boolean(process.env.JWT_SECRET))

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Root route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to CampusCare Backend API',
  })
})

// Backend health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CampusCare backend is running successfully',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  })
})

// Authentication routes
app.use('/api/auth', authRoutes)

// Grievance routes
app.use('/api/grievances', grievanceRoutes)

// AI prediction routes
app.use('/api/ai', aiRoutes)

// Handle invalid routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  })
})

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err)

  res.status(err.status || 500).json({
    success: false,
    message: 'An unexpected server error occurred',
  })
})

// Start server
app.listen(PORT, '127.0.0.1', () => {
  console.log('------------------------------------')
  console.log('CampusCare Backend Server')
  console.log(`Server running on http://localhost:${PORT}`)
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`)
  console.log('AI endpoint: http://localhost:5000/api/ai/predict')
  console.log('------------------------------------')
})
