
import {
  MessageSquareText,
  Building2,
  Clock3,
  ShieldCheck,
} from 'lucide-react'

function formatDate(date) {
  return date
    ? new Date(date).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : 'No updates yet'
}

function AdminResponse({ grievance }) {

  const hasAdminRemarks = Boolean(
    grievance.adminRemarks?.trim()
  )

  const hasDepartmentRemarks = Boolean(
    grievance.departmentRemarks?.trim()
  )

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

      {/* Heading */}
      <div className="flex items-center gap-3">

        <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
          <MessageSquareText size={23} />
        </div>

        <div>

          <h2 className="font-bold text-slate-800">
            Grievance Responses
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Updates from the administration and concerned department.
          </p>

        </div>

      </div>

      {/* Assigned Department */}
      <div className="mt-6 flex items-center gap-3 rounded-xl bg-slate-50 p-4">

        <Building2
          size={21}
          className="text-slate-500"
        />

        <div>

          <p className="text-xs text-slate-500">
            Assigned Department
          </p>

          <p className="mt-1 text-sm font-semibold text-slate-800">
            {grievance.department || 'Not assigned yet'}
          </p>

        </div>

      </div>

      {/* Administrative Response */}
      <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-5">

        <div className="flex items-center gap-2 text-blue-800">

          <ShieldCheck size={20} />

          <h3 className="text-sm font-bold">
            CampusCare Administration
          </h3>

        </div>

        <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">

          {hasAdminRemarks
            ? grievance.adminRemarks
            : 'No administrative remarks yet.'}

        </p>

        <div className="mt-4 flex items-center gap-2 text-xs text-blue-700">

          <Clock3 size={14} />

          {formatDate(grievance.updatedAt)}

        </div>

      </div>

      {/* Department Response */}
      <div className="mt-5 rounded-xl border border-teal-100 bg-teal-50 p-5">

        <div className="flex items-center gap-2 text-teal-800">

          <Building2 size={20} />

          <h3 className="text-sm font-bold">
            {grievance.department || 'Department Response'}
          </h3>

        </div>

        <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">

          {hasDepartmentRemarks
            ? grievance.departmentRemarks
            : 'No department remarks yet.'}

        </p>

        <div className="mt-4 flex items-center gap-2 text-xs text-teal-700">

          <Clock3 size={14} />

          {formatDate(grievance.departmentUpdatedAt)}

        </div>

      </div>

    </section>
  )
}

export default AdminResponse
