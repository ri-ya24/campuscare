
import { useContext } from 'react'
import { useLocation } from 'react-router-dom'
import { Building2, Bell } from 'lucide-react'

import { AuthContext } from '../../context/AuthContext'

const pageTitles = {
  '/department': 'Department Dashboard',
  '/department/grievances': 'Assigned Grievances',
}

function DepartmentTopbar() {
  const { user } = useContext(AuthContext)
  const location = useLocation()

  const pageTitle =
    pageTitles[location.pathname] ||
    (location.pathname.startsWith('/department/grievances/')
      ? 'Review Grievance'
      : 'Department Portal')

  return (
    <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-8">

      {/* Page Title */}
      <div className="min-w-0">

        <h1 className="truncate text-lg font-bold text-slate-900 sm:text-xl">
          {pageTitle}
        </h1>

        <p className="mt-1 hidden text-xs text-slate-500 sm:block">
          Campus Grievance Management
        </p>

      </div>

      {/* Right Section */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-5">

        <button
          type="button"
          disabled
          title="Notifications — Coming soon"
          aria-label="Notifications coming soon"
          className="cursor-not-allowed rounded-xl border border-slate-200 p-2.5 text-slate-400"
        >
          <Bell size={21} />
        </button>

        <div className="hidden h-9 w-px bg-slate-200 sm:block" />

        {/* Officer Profile */}
        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-100 text-teal-700">
            <Building2 size={23} />
          </div>

          <div className="hidden sm:block">

            <p className="text-sm font-semibold text-slate-800">
              {user?.name || 'Department Officer'}
            </p>

            <p className="mt-0.5 text-xs text-slate-500">
              {user?.department}
            </p>

          </div>

        </div>

      </div>

    </header>
  )
}

export default DepartmentTopbar
