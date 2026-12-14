import pool from './config/db.js'
import bcrypt from 'bcryptjs'

const accounts = [
  {
    id: 'STU-001',
    name: 'Demo Student',
    email: 'student@campuscare.demo',
    password: 'Student123',
    role: 'student',
  },
  {
    id: 'ADM-001',
    name: 'Campus Administrator',
    email: 'admin@campuscare.demo',
    password: 'Admin123',
    role: 'admin',
  },
  {
    id: 'DEP-001',
    name: 'IT Department Officer',
    email: 'department@campuscare.demo',
    password: 'Department123',
    role: 'department',
    department: 'IT Department',
  },
  {
    id: 'DEP-002',
    name: 'Maintenance Department Officer',
    email: 'maintenance@campuscare.demo',
    password: 'Department123',
    role: 'department',
    department: 'Maintenance Department',
  },
  {
    id: 'DEP-003',
    name: 'Library Department Officer',
    email: 'library@campuscare.demo',
    password: 'Department123',
    role: 'department',
    department: 'Library Department',
  },
  {
    id: 'DEP-004',
    name: 'Administration Officer',
    email: 'administration@campuscare.demo',
    password: 'Department123',
    role: 'department',
    department: 'Administration',
  },
  {
    id: 'DEP-005',
    name: 'Student Welfare Officer',
    email: 'welfare@campuscare.demo',
    password: 'Department123',
    role: 'department',
    department: 'Student Welfare',
  },
]

async function seedAccounts() {
  try {
    for (const account of accounts) {
      let departmentId = null

      if (account.department) {
        const result = await pool.query(
          'SELECT id FROM departments WHERE name = $1',
          [account.department]
        )

        if (!result.rows.length) {
          throw new Error(`Department not found: ${account.department}`)
        }

        departmentId = result.rows[0].id
      }

      const passwordHash = await bcrypt.hash(account.password, 12)

      await pool.query(
        `INSERT INTO users
          (id, name, email, password_hash, role, department_id)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           email = EXCLUDED.email,
           password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role,
           department_id = EXCLUDED.department_id`,
        [
          account.id,
          account.name,
          account.email,
          passwordHash,
          account.role,
          departmentId,
        ]
      )

      console.log(`Created/updated: ${account.email}`)
    }

    console.log('\nAll 7 demo accounts seeded successfully.')
  } catch (error) {
    console.error('Seeding failed:', error.message)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

seedAccounts()