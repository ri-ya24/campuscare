
import { ShieldCheck, UserRound } from 'lucide-react'

function AdminTopbar() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">

      {/* Heading */}
      <div className="flex items-center gap-3">

        <ShieldCheck
          size={25}
          className="text-blue-700"
        />

        <div>
          <h2 className="font-bold text-slate-800">
            Administration Portal
          </h2>

          <p className="mt-1 hidden text-xs text-slate-500 sm:block">
            Campus Grievance Management
          </p>
        </div>

      </div>

      {/* Admin Profile */}
      <div className="flex items-center gap-3">

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-700">
          <UserRound size={21} />
        </div>

        <div className="hidden sm:block">

          <p className="text-sm font-semibold text-slate-800">
            Administrator
          </p>

          <p className="text-xs text-slate-500">
            Admin Account
          </p>

        </div>

      </div>

    </header>
  )
}

export default AdminTopbar
