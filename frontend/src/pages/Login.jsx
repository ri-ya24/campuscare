
import { useState, useContext } from 'react'
import { Navigate, Link, useNavigate } from 'react-router-dom'

import {
  ShieldCheck,
  GraduationCap,
  Building2,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Clock3,
  Search,
} from 'lucide-react'

import { AuthContext } from '../context/AuthContext'
import { departmentAccounts } from '../context/AuthProvider'

const roles = [
  { name: 'Student', value: 'student', icon: GraduationCap },
  { name: 'Admin', value: 'admin', icon: ShieldCheck },
  { name: 'Department', value: 'department', icon: Building2 },
]

const dashboards = {
  student: '/',
  admin: '/admin',
  department: '/department',
}

const demoCredentials = {
  student: {
    email: 'student@campuscare.demo',
    password: 'Student123',
  },
  admin: {
    email: 'admin@campuscare.demo',
    password: 'Admin123',
  },
}

function Login() {
  const { user, login } = useContext(AuthContext)
  const navigate = useNavigate()

  const [role, setRole] = useState('student')
  const [department, setDepartment] = useState('IT Department')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) {
    return (
      <Navigate
        to={dashboards[user.role] || '/login'}
        replace
      />
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (role === 'department') {
        const selectedAccount = departmentAccounts.find(
          (account) => account.department === department
        )

        if (!selectedAccount) {
          setError('Please select a valid department.')
          return
        }

        if (
          email.trim().toLowerCase() !==
          selectedAccount.email.toLowerCase()
        ) {
          setError(
            'The email address does not match the selected department.'
          )
          return
        }
      }

      const result = await login(email, password, role)

      if (!result.success) {
        setError(result.message)
        return
      }

      navigate(dashboards[result.user.role], {
        replace: true,
      })
    } catch (error) {
      console.error('Login error:', error)
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole)
    setDepartment('IT Department')
    setEmail('')
    setPassword('')
    setShowPassword(false)
    setError('')
  }

  const handleDepartmentChange = (e) => {
    setDepartment(e.target.value)
    setEmail('')
    setPassword('')
    setShowPassword(false)
    setError('')
  }

  const fillDemoCredentials = () => {
    setError('')

    if (role === 'department') {
      const selectedAccount = departmentAccounts.find(
        (account) => account.department === department
      )

      if (!selectedAccount) {
        setError('Please select a department.')
        return
      }

      setEmail(selectedAccount.email)
      setPassword('Department123')
      return
    }

    setEmail(demoCredentials[role].email)
    setPassword(demoCredentials[role].password)
  }

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2">

      {/* Branding Section */}
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-blue-950 p-12 text-white lg:flex xl:p-16">

        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-700/20" />
        <div className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-blue-600/10" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
            <ShieldCheck size={29} />
          </div>

          <div>
            <h1 className="text-2xl font-bold">CampusCare</h1>
            <p className="text-xs text-blue-200">
              Smart Campus Grievance System
            </p>
          </div>
        </div>

        <div className="relative max-w-lg">
          <h2 className="text-4xl font-bold leading-tight xl:text-5xl">
            Your Voice.
            <br />
            A Better Campus.
          </h2>

          <p className="mt-6 text-base leading-8 text-blue-200">
            A smarter and more transparent way to report,
            manage and resolve campus grievances.
          </p>

          <div className="mt-10 space-y-6">
            {[
              {
                icon: ShieldCheck,
                title: 'Anonymous Grievance Submission',
                description: 'Report campus issues anonymously.',
              },
              {
                icon: Clock3,
                title: 'Grievance Status Tracking',
                description: 'Stay informed about grievance progress.',
              },
              {
                icon: Building2,
                title: 'Centralised Management',
                description: 'Connect students and campus departments.',
              },
            ].map((item) => {
              const Icon = item.icon

              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-blue-200">
                    <Icon size={22} />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-blue-200">
                      {item.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <p className="relative text-xs text-blue-300">
          © 2026 CampusCare. All rights reserved.
        </p>
      </section>

      {/* Login Section */}
      <section className="flex min-h-screen items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">

          {/* Mobile Branding */}
          <div className="mb-8 flex items-center gap-2 text-blue-800 lg:hidden">
            <ShieldCheck size={32} />
            <span className="text-2xl font-bold">CampusCare</span>
          </div>

          <h2 className="text-3xl font-bold text-slate-900">
            Welcome back
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Sign in to your CampusCare account.
          </p>

          {/* Role Selection */}
          <div className="mt-8">
            <p className="mb-3 text-sm font-semibold text-slate-700">
              Select your role
            </p>

            <div className="grid grid-cols-3 gap-3">
              {roles.map((item) => {
                const Icon = item.icon

                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={role === item.value}
                    onClick={() => handleRoleChange(item.value)}
                    className={`flex flex-col items-center gap-2 rounded-xl border px-2 py-4 transition ${
                      role === item.value
                        ? 'border-blue-600 bg-blue-50 text-blue-700 ring-1 ring-blue-600'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Icon size={25} />
                    <span className="text-xs font-semibold">
                      {item.name}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">

            {role === 'department' && (
              <div>
                <label
                  htmlFor="department"
                  className="text-sm font-semibold text-slate-700"
                >
                  Select your department
                </label>

                <div className="relative mt-2">
                  <Building2
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <select
                    id="department"
                    name="department"
                    value={department}
                    onChange={handleDepartmentChange}
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white py-3.5 pl-12 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    {departmentAccounts.map((account) => (
                      <option
                        key={account.department}
                        value={account.department}
                      >
                        {account.department}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Select the department you are authorised to represent.
                </p>
              </div>
            )}

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="text-sm font-semibold text-slate-700"
              >
                Email address
              </label>

              <div className="relative mt-2">
                <Mail
                  size={19}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setError('')
                  }}
                  placeholder="Enter your email"
                  autoComplete="username"
                  required
                  className="w-full rounded-xl border border-slate-300 py-3.5 pl-12 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="text-sm font-semibold text-slate-700"
              >
                Password
              </label>

              <div className="relative mt-2">
                <LockKeyhole
                  size={19}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setError('')
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-slate-300 py-3.5 pl-12 pr-12 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <AlertCircle size={19} className="shrink-0" />
                {error}
              </div>
            )}

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? 'Signing in...'
                : `Sign in as ${roles.find((item) => item.value === role)?.name}`}

              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          {/* Demo Login */}
          <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
            <h3 className="text-xs font-bold text-blue-800">
              Demonstration Mode
            </h3>

            <p className="mt-1 text-xs leading-5 text-blue-700">
              Use fictional demo credentials to explore the selected portal.
              Do not enter real university passwords.
            </p>

            {role === 'department' && (
              <p className="mt-2 text-xs font-semibold text-blue-800">
                Selected department: {department}
              </p>
            )}

            <button
              type="button"
              onClick={fillDemoCredentials}
              className="mt-3 cursor-pointer text-xs font-semibold text-blue-800 underline underline-offset-4"
            >
              Fill demo credentials
            </button>
          </div>

          {/* Anonymous Tracking */}
          <div className="mt-7 border-t border-slate-200 pt-6 text-center">
            <p className="text-xs text-slate-500">
              Submitted an anonymous grievance?
            </p>

            <Link
              to="/public-track"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
            >
              <Search size={17} />
              Track your grievance
            </Link>
          </div>

        </div>
      </section>
    </div>
  )
}

export default Login
