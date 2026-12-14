
import { useContext } from 'react'
import { useLocation } from 'react-router-dom'

import {
  Bell,
  GraduationCap,
} from 'lucide-react'

import { AuthContext } from '../../context/AuthContext'

const pageTitles = {
  '/': 'Student Dashboard',
  '/submit-grievance': 'Submit Grievance',
  '/my-grievances': 'My Grievances',
  '/track-grievance': 'Track Grievance',
}

function Topbar() {
  const { user } = useContext(AuthContext)
  const location = useLocation()

  const pageTitle =
    pageTitles[location.pathname] ||
    (location.pathname.startsWith('/grievance/')
      ? 'Grievance Details'
      : 'Student Portal')

  return (
    <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-8">

      {/* Page Title */}
      <div className="min-w-0">

        <h1 className="truncate text-lg font-bold text-slate-900 sm:text-xl">
          {pageTitle}
        </h1>

        <p className="mt-1 hidden text-xs text-slate-500 sm:block">
          Smart Campus Grievance Management System
        </p>

      </div>

      {/* Right Section */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-5">

        {/* Notifications */}
        <button
          type="button"
          disabled
          title="Notifications — Coming soon"
          aria-label="Notifications coming soon"
          className="relative cursor-not-allowed rounded-xl border border-slate-200 p-2.5 text-slate-400"
        >
          <Bell size={21} />
        </button>

        <div className="hidden h-9 w-px bg-slate-200 sm:block" />

        {/* User Profile */}
        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-blue-700">
            <GraduationCap size={23} />
          </div>

          <div className="hidden sm:block">

            <p className="text-sm font-semibold text-slate-800">
              {user?.name || 'Student'}
            </p>

            <p className="mt-0.5 text-xs text-slate-500">
              Student Account
            </p>

          </div>

        </div>

      </div>

    </header>
  )
}

export default Topbar
