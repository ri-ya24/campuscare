
import { useContext } from 'react'
import { Link } from 'react-router-dom'

import {
  Building2,
  ClipboardList,
  AlertCircle,
  Clock3,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
} from 'lucide-react'

import { AuthContext } from '../../context/AuthContext'
import { GrievanceContext } from '../../context/GrievanceContext'

import StatCard from '../../components/dashboard/StatCard'
import DepartmentGrievanceTable from '../../components/department/DepartmentGrievanceTable'

function DepartmentDashboard() {
  const { user } = useContext(AuthContext)
  const { grievances } = useContext(GrievanceContext)

  // Show only grievances assigned to the current department
  const departmentGrievances = grievances.filter(
    (item) =>
      Boolean(user?.department) &&
      item.department === user.department
  )

  const total = departmentGrievances.length

  const pending = departmentGrievances.filter(
    (item) => item.status === 'Pending'
  ).length

  const inProgress = departmentGrievances.filter(
    (item) => item.status === 'In Progress'
  ).length

  const resolved = departmentGrievances.filter(
    (item) => item.status === 'Resolved'
  ).length

  const resolutionRate = total > 0
    ? Math.round((resolved / total) * 100)
    : 0

  const statistics = [
    {
      title: 'Assigned Grievances',
      value: String(total).padStart(2, '0'),
      description: 'Total assigned grievances',
      icon: ClipboardList,
      color: 'bg-teal-100 text-teal-700',
    },
    {
      title: 'Pending',
      value: String(pending).padStart(2, '0'),
      description: 'Awaiting department action',
      icon: AlertCircle,
      color: 'bg-amber-100 text-amber-700',
    },
    {
      title: 'In Progress',
      value: String(inProgress).padStart(2, '0'),
      description: 'Currently being addressed',
      icon: Clock3,
      color: 'bg-purple-100 text-purple-700',
    },
    {
      title: 'Resolved',
      value: String(resolved).padStart(2, '0'),
      description: 'Successfully resolved cases',
      icon: CheckCircle2,
      color: 'bg-green-100 text-green-700',
    },
  ]

  const recentGrievances = departmentGrievances.slice(0, 5)

  return (
    <div className="p-5 sm:p-8">

      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-teal-900 p-6 text-white sm:p-8">

        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-teal-700/40" />

        <div className="relative flex items-center gap-4">

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/10">
            <Building2 size={30} />
          </div>

          <div>

            <p className="text-xs font-medium text-teal-200">
              Department Workspace
            </p>

            <h1 className="mt-1 text-2xl font-bold">
              {user?.department || 'Department Dashboard'}
            </h1>

            <p className="mt-2 text-sm text-teal-100">
              Welcome, {user?.name || 'Department Officer'}.
              Manage and resolve your assigned grievances.
            </p>

          </div>

        </div>

      </section>

      {/* Statistics */}
      <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {statistics.map((item) => (

          <StatCard
            key={item.title}
            title={item.title}
            value={item.value}
            description={item.description}
            icon={item.icon}
            color={item.color}
          />

        ))}

      </div>

      {/* Resolution Overview */}
      <div className="mt-7 grid gap-6 xl:grid-cols-2">

        {/* Resolution Rate */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-green-100 p-3 text-green-700">
              <TrendingUp size={24} />
            </div>

            <div>

              <h2 className="font-bold text-slate-800">
                Department Resolution Rate
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Overall grievance resolution performance
              </p>

            </div>

          </div>

          <div className="mt-6 flex items-end justify-between">

            <p className="text-3xl font-bold text-green-700">
              {total > 0 ? `${resolutionRate}%` : 'N/A'}
            </p>

            <p className="text-xs text-slate-500">
              {resolved} of {total} resolved
            </p>

          </div>

          <div
            role="progressbar"
            aria-label="Department resolution rate"
            aria-valuenow={resolutionRate}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100"
          >

            <div
              className="h-full rounded-full bg-green-500 transition-all duration-500"
              style={{ width: `${resolutionRate}%` }}
            />

          </div>

        </section>

        {/* Workload Summary */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
              <Clock3 size={24} />
            </div>

            <div>

              <h2 className="font-bold text-slate-800">
                Current Workload
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Grievances requiring department attention
              </p>

            </div>

          </div>

          <div className="mt-6 grid grid-cols-2 gap-4">

            <div className="rounded-xl bg-amber-50 p-4">

              <p className="text-xs font-medium text-amber-700">
                Awaiting Action
              </p>

              <p className="mt-2 text-2xl font-bold text-amber-800">
                {pending}
              </p>

            </div>

            <div className="rounded-xl bg-purple-50 p-4">

              <p className="text-xs font-medium text-purple-700">
                Ongoing Cases
              </p>

              <p className="mt-2 text-2xl font-bold text-purple-800">
                {inProgress}
              </p>

            </div>

          </div>

        </section>

      </div>

      {/* Recent Grievances */}
      <div className="mt-8">

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

          <h2 className="text-lg font-bold text-slate-800">
            Recent Grievances
          </h2>

          <Link
            to="/department/grievances"
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-900"
          >

            View All
            <ArrowRight size={17} />

          </Link>

        </div>

        <DepartmentGrievanceTable
          grievances={recentGrievances}
          title="Recently Assigned Grievances"
          description="Latest submitted grievances currently assigned to your department."
        />

      </div>

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2026 CampusCare. Smart Campus Grievance Management System.
      </footer>

    </div>
  )
}

export default DepartmentDashboard
