
import { useState } from 'react'
import { AuthContext } from './AuthContext'

const SESSION_KEY = 'campuscare_session'
const TOKEN_KEY = 'campuscare_token'

const API_URL = 'https://campuscare-1-pos2.onrender.com'

const demoAccounts = [
  {
    id: 'DEP-001',
    name: 'IT Department Officer',
    email: 'department@campuscare.demo',
    role: 'department',
    department: 'IT Department',
  },
  {
    id: 'DEP-002',
    name: 'Maintenance Department Officer',
    email: 'maintenance@campuscare.demo',
    role: 'department',
    department: 'Maintenance Department',
  },
  {
    id: 'DEP-003',
    name: 'Library Department Officer',
    email: 'library@campuscare.demo',
    role: 'department',
    department: 'Library Department',
  },
  {
    id: 'DEP-004',
    name: 'Administration Officer',
    email: 'administration@campuscare.demo',
    role: 'department',
    department: 'Administration',
  },
  {
    id: 'DEP-005',
    name: 'Student Welfare Officer',
    email: 'welfare@campuscare.demo',
    role: 'department',
    department: 'Student Welfare',
  },
]

export const departmentAccounts = demoAccounts.map((account) => ({
  department: account.department,
  email: account.email,
}))

function getSavedUser() {
  try {
    const saved = sessionStorage.getItem(SESSION_KEY)
    const token = sessionStorage.getItem(TOKEN_KEY)

    if (!saved || !token) return null

    return JSON.parse(saved)
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser)

  const login = async (email, password, role) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
          role,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        return {
          success: false,
          message: data.message || 'Login failed.',
        }
      }

      const authenticatedUser = data.user

      sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify(authenticatedUser)
      )

      sessionStorage.setItem(TOKEN_KEY, data.token)

      setUser(authenticatedUser)

      return {
        success: true,
        user: authenticatedUser,
      }
    } catch (error) {
      console.error('Login error:', error)

      return {
        success: false,
        message: 'Unable to connect to server. Please try again.',
      }
    }
  }

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
