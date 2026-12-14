
import { useContext, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

import {
  Building2,
  LayoutDashboard,
  ClipboardList,
  LogOut,
  Menu,
  X,
} from 'lucide-react'

import { AuthContext } from '../../context/AuthContext'

const menuItems = [
  {
    name: 'Dashboard',
    path: '/department',
    icon: LayoutDashboard,
  },
  {
    name: 'Assigned Grievances',
    path: '/department/grievances',
    icon: ClipboardList,
  },
]

function DepartmentSidebar() {
  const { user, logout } = useContext(AuthContext)
  const navigate = useNavigate()

  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <>

      {/* Mobile Menu Button */}
      <button
        type="button"
        aria-label="Open navigation"
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen(true)}
        className="fixed bottom-5 left-5 z-40 rounded-xl bg-teal-800 p-3 text-white shadow-lg lg:hidden"
      >
        <Menu size={24} />
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-64 flex-col bg-teal-950 text-white transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen
            ? 'translate-x-0'
            : '-translate-x-full'
        }`}
      >

        {/* Logo */}
        <div className="flex items-center justify-between border-b border-teal-900 px-5 py-6">

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-600 text-white">
              <Building2 size={26} />
            </div>

            <div>

              <h1 className="text-lg font-bold">
                CampusCare
              </h1>

              <p className="text-[10px] text-teal-200">
                Department Portal
              </p>

            </div>

          </div>

          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="text-teal-200 lg:hidden"
          >
            <X size={22} />
          </button>

        </div>

        {/* Department Information */}
        <div className="mx-4 mt-6 rounded-xl border border-teal-800 bg-teal-900/60 p-4">

          <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-300">
            Assigned Department
          </p>

          <p className="mt-2 text-sm font-semibold text-white">
            {user?.department || 'Department'}
          </p>

        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-6">

          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-teal-400">
            Workspace
          </p>

          <div className="space-y-2">

            {menuItems.map((item) => {

              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/department'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-teal-600 text-white'
                        : 'text-teal-100 hover:bg-teal-900'
                    }`
                  }
                >

                  <Icon size={20} />
                  {item.name}

                </NavLink>
              )
            })}

          </div>

        </nav>

        {/* Officer Profile */}
        <div className="border-t border-teal-900 p-4">

          <div className="mb-4 flex items-center gap-3 rounded-xl bg-teal-900 p-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-600 text-sm font-bold text-white">
              {user?.name?.charAt(0).toUpperCase() || 'D'}
            </div>

            <div className="min-w-0">

              <p className="truncate text-sm font-semibold">
                {user?.name || 'Department Officer'}
              </p>

              <p className="text-xs text-teal-300">
                Department Account
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/10"
          >

            <LogOut size={20} />
            Logout

          </button>

        </div>

      </aside>

    </>
  )
}

export default DepartmentSidebar
