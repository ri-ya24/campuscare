import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool } = pg

// Managed hosts (Render, Neon, Supabase, Railway...) provide a single DATABASE_URL.
// Locally you can keep using the individual DB_* variables.
const useSsl =
  process.env.DB_SSL === 'true' ||
  (process.env.DB_SSL !== 'false' && process.env.NODE_ENV === 'production')

const sslConfig = useSsl ? { rejectUnauthorized: false } : false

const pool = new Pool(
  process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: sslConfig,
        connectionTimeoutMillis: 10000,
        max: Number(process.env.DB_POOL_MAX || 10),
      }
    : {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 5432),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        ssl: sslConfig,
        connectionTimeoutMillis: 10000,
        max: Number(process.env.DB_POOL_MAX || 10),
      }
)

pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL pool error:', error.message)
})

export default pool
