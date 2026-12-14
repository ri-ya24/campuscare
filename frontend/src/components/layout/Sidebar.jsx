
import { useContext, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

import {
  ShieldCheck,
  LayoutDashboard,
  FilePlus2,
  ClipboardList,
  Search,
  CircleHelp,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react'

import { AuthContext } from '../../context/AuthContext'

const menuItems = [
  {
    name: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
  },
  {
    name: 'Submit Grievance',
    path: '/submit-grievance',
    icon: FilePlus2,
  },
  {
    name: 'My Grievances',
    path: '/my-grievances',
    icon: ClipboardList,
  },
  {
    name: 'Track Grievance',
    path: '/track-grievance',
    icon: Search,
  },
]

function Sidebar() {
  const { user, logout } = useContext(AuthContext)
  const navigate = useNavigate()

  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <>

      {/* Mobile Navigation Button */}
      <button
        type="button"
        aria-label="Open navigation"
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen(true)}
        className="fixed bottom-5 left-5 z-40 rounded-xl bg-blue-700 p-3 text-white shadow-lg lg:hidden"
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
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen
            ? 'translate-x-0'
            : '-translate-x-full'
        }`}
      >

        {/* Logo */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-6">

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-white">
              <ShieldCheck size={26} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-slate-900">
                CampusCare
              </h1>

              <p className="text-[10px] text-slate-500">
                Student Portal
              </p>
            </div>

          </div>

          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="text-slate-500 lg:hidden"
          >
            <X size={22} />
          </button>

        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-6">

          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Main Menu
          </p>

          <div className="space-y-2">

            {menuItems.map((item) => {

              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-blue-700 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-blue-700'
                    }`
                  }
                >
                  <Icon size={20} />
                  {item.name}
                </NavLink>
              )
            })}

          </div>

          {/* Other Options */}
          <p className="mb-3 mt-8 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Others
          </p>

          <button
            type="button"
            disabled
            title="Coming soon"
            className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400"
          >
            <CircleHelp size={20} />
            Help & Support
          </button>

          <button
            type="button"
            disabled
            title="Coming soon"
            className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400"
          >
            <Settings size={20} />
            Settings
          </button>

        </nav>

        {/* User Profile */}
        <div className="border-t border-slate-200 p-4">

          <div className="mb-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
              {user?.name?.charAt(0).toUpperCase() || 'S'}
            </div>

            <div className="min-w-0">

              <p className="truncate text-sm font-semibold text-slate-800">
                {user?.name || 'Student'}
              </p>

              <p className="text-xs text-slate-500">
                Student Account
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={20} />
            Logout
          </button>

        </div>

      </aside>

    </>
  )
}

export default Sidebar
