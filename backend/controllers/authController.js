
import pool from '../config/db.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

export async function login(req, res) {
  try {
    const { email, password, role } = req.body

    if (!email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Email, password and role are required.',
      })
    }

    const result = await pool.query(
      `SELECT
         u.id,
         u.name,
         u.email,
         u.password_hash,
         u.role,
         u.department_id,
         d.name AS department
       FROM users u
       LEFT JOIN departments d ON u.department_id = d.id
       WHERE LOWER(u.email) = LOWER($1)
         AND u.role = $2`,
      [email.trim(), role]
    )

    if (!result.rows.length) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email, password or selected role.',
      })
    }

    const account = result.rows[0]

    const passwordMatches = await bcrypt.compare(
      password,
      account.password_hash
    )

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email, password or selected role.',
      })
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: 'Server configuration error.',
      })
    }

    const user = {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
      department_id: account.department_id,
      department: account.department || null,
    }

    const token = jwt.sign(user, process.env.JWT_SECRET, {
      expiresIn: '8h',
    })

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user,
    })
  } catch (error) {
    console.error('Login error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    })
  }
}
