
import { useContext } from 'react'
import { Link } from 'react-router-dom'

import {
  ClipboardList,
  Clock3,
  LoaderCircle,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react'

import { GrievanceContext } from '../../context/GrievanceContext'
import StatCard from '../../components/dashboard/StatCard'

function AdminDashboard() {
  const { grievances } = useContext(GrievanceContext)

  // Calculate grievance statistics
  const totalGrievances = grievances.length

  const pendingGrievances = grievances.filter(
    (item) => item.status === 'Pending'
  ).length

  const inProgressGrievances = grievances.filter(
    (item) => item.status === 'In Progress'
  ).length

  const resolvedGrievances = grievances.filter(
    (item) => item.status === 'Resolved'
  ).length

  const anonymousGrievances = grievances.filter(
    (item) => item.isAnonymous
  ).length

  // Calculate resolution rate
  const resolutionRate = totalGrievances > 0
    ? Math.round((resolvedGrievances / totalGrievances) * 100)
    : 0

  const statistics = [
    {
      title: 'Total Grievances',
      value: totalGrievances,
      description: 'All campus grievances',
      icon: ClipboardList,
      color: 'bg-blue-100 text-blue-700',
    },
    {
      title: 'Pending',
      value: pendingGrievances,
      description: 'Awaiting administrative review',
      icon: Clock3,
      color: 'bg-amber-100 text-amber-700',
    },
    {
      title: 'In Progress',
      value: inProgressGrievances,
      description: 'Currently being addressed',
      icon: LoaderCircle,
      color: 'bg-purple-100 text-purple-700',
    },
    {
      title: 'Resolved',
      value: resolvedGrievances,
      description: 'Successfully resolved',
      icon: CheckCircle2,
      color: 'bg-green-100 text-green-700',
    },
  ]

  const recentGrievances = grievances.slice(0, 5)

  return (
    <div className="p-5 sm:p-8">

      {/* Welcome Section */}
      <div className="mb-8">

        <h1 className="text-2xl font-bold text-slate-900">
          Welcome back, Admin!
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Monitor, review and manage campus grievances.
        </p>

      </div>

      {/* Statistics Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {statistics.map((item) => (
          <StatCard
            key={item.title}
            title={item.title}
            value={String(item.value).padStart(2, '0')}
            description={item.description}
            icon={item.icon}
            color={item.color}
          />
        ))}

      </div>

      {/* Additional Statistics */}
      <div className="mt-6 grid gap-5 md:grid-cols-2">

        {/* Anonymous Grievances */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm font-medium text-slate-500">
                Anonymous Grievances
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {String(anonymousGrievances).padStart(2, '0')}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
              <ShieldCheck size={25} />
            </div>

          </div>

          <p className="mt-4 text-xs leading-5 text-slate-500">
            Grievances submitted with an anonymous submission request.
          </p>

        </section>

        {/* Resolution Rate */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm font-medium text-slate-500">
                Resolution Rate
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {resolutionRate}%
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-700">
              <CheckCircle2 size={25} />
            </div>

          </div>

          <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">

            <div
              className="h-full rounded-full bg-green-500 transition-all duration-500"
              style={{ width: `${resolutionRate}%` }}
            />

          </div>

          <p className="mt-3 text-xs text-slate-500">
            {resolvedGrievances} of {totalGrievances} grievances resolved
          </p>

        </section>

      </div>

      {/* Recent Grievances */}
      <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Table Heading */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">

          <div>
            <h2 className="font-bold text-slate-800">
              Recent Grievances
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest grievances submitted by students.
            </p>
          </div>

          <Link
            to="/admin/grievances"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
          >
            View All
            <ArrowRight size={15} />
          </Link>

        </div>

        {/* Grievance Table */}
        {recentGrievances.length > 0 ? (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left text-sm">

              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">

                <tr>
                  <th className="px-5 py-4">Grievance ID</th>
                  <th className="px-5 py-4">Subject</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Submission Type</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Status</th>
                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {recentGrievances.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50"
                  >

                    <td className="whitespace-nowrap px-5 py-5 font-medium text-blue-700">
                      {item.id}
                    </td>

                    <td className="px-5 py-5 font-medium text-slate-700">
                      {item.subject}
                    </td>

                    <td className="px-5 py-5 text-slate-500">
                      {item.category}
                    </td>

                    <td className="px-5 py-5">

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          item.isAnonymous
                            ? 'bg-indigo-100 text-indigo-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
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

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

        ) : (

          <div className="p-12 text-center">

            <ClipboardList
              size={40}
              className="mx-auto mb-4 text-slate-300"
            />

            <h3 className="font-semibold text-slate-700">
              No Grievances Found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Submitted grievances will appear here.
            </p>

          </div>

        )}

        <div className="border-t border-slate-100 p-4 text-center text-xs text-slate-400">
          Showing {recentGrievances.length} of {totalGrievances} grievances
        </div>

      </section>

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2026 CampusCare. Smart Campus Grievance Management System.
      </footer>

    </div>
  )
}

export default AdminDashboard
