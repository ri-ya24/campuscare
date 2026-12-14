// Applies schema.sql and every migration in database/migrations (in filename order).
// Every statement is idempotent, so this is safe to run on every deploy.
//   npm run db:migrate
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import pool from '../config/db.js'

const dir = path.dirname(fileURLToPath(import.meta.url))

async function run() {
  const files = [
    path.join(dir, 'schema.sql'),
    ...fs
      .readdirSync(path.join(dir, 'migrations'))
      .filter((f) => f.endsWith('.sql'))
      .sort()
      .map((f) => path.join(dir, 'migrations', f)),
  ]

  for (const file of files) {
    const sql = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')
    process.stdout.write(`Applying ${path.relative(dir, file)} ... `)
    await pool.query(sql)
    console.log('ok')
  }
  console.log('Database is up to date.')
}

run()
  .catch((error) => {
    console.error('Migration failed:', error.message)
    process.exitCode = 1
  })
  .finally(() => pool.end())
