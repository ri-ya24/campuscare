
import { Link } from 'react-router-dom'

import {
  ArrowUpRight,
  ShieldCheck,
  UserRound,
  FileSearch,
} from 'lucide-react'

const statusColors = {
  Pending: 'bg-amber-100 text-amber-700',
  'In Progress': 'bg-purple-100 text-purple-700',
  Resolved: 'bg-green-100 text-green-700',
}

function DepartmentGrievanceTable({
  grievances = [],
  title = 'Assigned Grievances',
  description = 'Review grievances assigned to your department.',
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* Table Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">

        <div>

          <h2 className="font-bold text-slate-800">
            {title}
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>

        </div>

        <span className="rounded-full bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-700">
          {grievances.length} Grievances
        </span>

      </div>

      {grievances.length > 0 ? (

        <div className="overflow-x-auto">

          <table className="w-full min-w-[900px] text-left text-sm">

            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">

              <tr>
                <th className="px-5 py-4">Grievance ID</th>
                <th className="px-5 py-4">Subject</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>

            </thead>

            <tbody className="divide-y divide-slate-100">

              {grievances.map((item) => (

                <tr
                  key={item.id}
                  className="transition hover:bg-slate-50"
                >

                  <td className="whitespace-nowrap px-5 py-5 font-semibold text-teal-700">
                    {item.id}
                  </td>

                  <td className="max-w-xs px-5 py-5 font-medium text-slate-800">
                    {item.subject}
                  </td>

                  <td className="px-5 py-5 text-slate-600">
                    {item.category}
                  </td>

                  <td className="px-5 py-5">

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                        item.isAnonymous
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >

                      {item.isAnonymous
                        ? <ShieldCheck size={14} />
                        : <UserRound size={14} />}

                      {item.isAnonymous
                        ? 'Anonymous'
                        : 'Regular'}

                    </span>

                  </td>

                  <td className="whitespace-nowrap px-5 py-5 text-slate-500">
                    {item.date}
                  </td>

                  <td className="px-5 py-5">

                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                        statusColors[item.status] ||
                        'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.status}
                    </span>

                  </td>

                  <td className="px-5 py-5">

                    <Link
                      to={`/department/grievances/${item.id}`}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-700 transition hover:bg-teal-100"
                    >

                      Review
                      <ArrowUpRight size={15} />

                    </Link>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      ) : (

        <div className="p-12 text-center">

          <FileSearch
            size={42}
            className="mx-auto text-slate-300"
          />

          <h3 className="mt-4 font-semibold text-slate-700">
            No Grievances Found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            No assigned grievances match the current view.
          </p>

        </div>

      )}

      <div className="border-t border-slate-100 p-4 text-center text-xs text-slate-400">
        Displaying {grievances.length} grievance(s)
      </div>

    </section>
  )
}

export default DepartmentGrievanceTable
