
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

function GrievanceTable({
  grievances,
  title = 'Recent Grievances',
  description = 'Track the progress of your submitted grievances.',
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* Table Heading */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-bold text-slate-800">
            {title}
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">

          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-6 py-4">Grievance ID</th>
              <th className="px-6 py-4">Subject</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {grievances.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50">

                {/* Clickable Grievance ID */}
                <td className="px-6 py-5">
                  <Link
                    to={`/grievance/${item.id}`}
                    className="font-medium text-blue-700 hover:underline"
                  >
                    {item.id}
                  </Link>
                </td>

                {/* Subject */}
                <td className="px-6 py-5 font-medium text-slate-700">
                  {item.subject}
                </td>

                {/* Category */}
                <td className="px-6 py-5 text-slate-500">
                  {item.category}
                </td>

                {/* Date */}
                <td className="px-6 py-5 text-slate-500">
                  {item.date}
                </td>

                {/* Status */}
                <td className="px-6 py-5">
                  <span
                    className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                      item.status === 'Resolved'
                        ? 'bg-green-100 text-green-700'
                        : item.status === 'Pending'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-purple-100 text-purple-700'
                    }`}
                  >
                    {item.status}
                  </span>
                </td>

                {/* View Details */}
                <td className="px-6 py-5">
                  <Link
                    to={`/grievance/${item.id}`}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    View Details
                    <ArrowUpRight size={14} />
                  </Link>
                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>

      {/* Table Footer */}
      <div className="border-t border-slate-100 p-4 text-center">
        <p className="text-xs text-slate-400">
          Showing {grievances.length}{' '}
          {grievances.length === 1 ? 'grievance' : 'grievances'}
        </p>
      </div>

    </section>
  )
}

export default GrievanceTable
