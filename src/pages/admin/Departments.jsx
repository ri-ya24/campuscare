
import { useContext } from 'react'
import { Link } from 'react-router-dom'

import {
  Building2,
  Landmark,
  Monitor,
  Wrench,
  BookOpen,
  Users,
  ClipboardList,
  Clock3,
  ArrowRight,
} from 'lucide-react'

import { GrievanceContext } from '../../context/GrievanceContext'
import StatCard from '../../components/dashboard/StatCard'

const departmentList = [
  {
    name: 'Administration',
    description: 'General administrative and institutional matters.',
    icon: Landmark,
    color: 'bg-blue-100 text-blue-700',
  },
  {
    name: 'IT Department',
    description: 'Internet, computer systems and technical support.',
    icon: Monitor,
    color: 'bg-indigo-100 text-indigo-700',
  },
  {
    name: 'Maintenance Department',
    description: 'Infrastructure, electrical and sanitation issues.',
    icon: Wrench,
    color: 'bg-amber-100 text-amber-700',
  },
  {
    name: 'Library Department',
    description: 'Library resources, facilities and services.',
    icon: BookOpen,
    color: 'bg-purple-100 text-purple-700',
  },
  {
    name: 'Student Welfare',
    description: 'Student assistance, support and welfare matters.',
    icon: Users,
    color: 'bg-teal-100 text-teal-700',
  },
]

function Departments() {
  const { grievances } = useContext(GrievanceContext)

  // Include any additional departments in existing records
  const additionalDepartments = [
    ...new Set(
      grievances
        .map((item) => item.department)
        .filter(Boolean)
    ),
  ]
    .filter(
      (name) =>
        !departmentList.some((department) => department.name === name)
    )
    .map((name) => ({
      name,
      description: 'Additional campus department.',
      icon: Building2,
      color: 'bg-slate-100 text-slate-700',
    }))

  const allDepartments = [
    ...departmentList,
    ...additionalDepartments,
  ]

  // Overall statistics
  const assignedGrievances = grievances.filter(
    (item) => Boolean(item.department)
  )

  const unresolvedGrievances = assignedGrievances.filter(
    (item) => item.status !== 'Resolved'
  )

  const unassignedGrievances = grievances.filter(
    (item) => !item.department
  ).length

  const statistics = [
    {
      title: 'Total Departments',
      value: allDepartments.length,
      description: 'Campus departments',
      icon: Building2,
      color: 'bg-blue-100 text-blue-700',
    },
    {
      title: 'Assigned Grievances',
      value: assignedGrievances.length,
      description: 'Assigned to departments',
      icon: ClipboardList,
      color: 'bg-indigo-100 text-indigo-700',
    },
    {
      title: 'Unresolved Cases',
      value: unresolvedGrievances.length,
      description: 'Assigned cases awaiting resolution',
      icon: Clock3,
      color: 'bg-amber-100 text-amber-700',
    },
  ]

  return (
    <div className="p-5 sm:p-8">

      {/* Page Heading */}
      <div className="mb-8 flex items-center gap-3">

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
          <Building2 size={26} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Department Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor department-wise grievance performance.
          </p>
        </div>

      </div>

      {/* Overall Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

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

      {/* Unassigned Grievances Notice */}
      {unassignedGrievances > 0 && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {unassignedGrievances} grievance(s) have not been
          assigned to a department yet.
        </div>
      )}

      {/* Department Section Heading */}
      <div className="mb-5 mt-9">

        <h2 className="text-lg font-bold text-slate-800">
          Campus Departments
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Review the workload and resolution performance of each department.
        </p>

      </div>

      {/* Department Cards */}
      <div className="grid gap-6 md:grid-cols-2 2xl:grid-cols-3">

        {allDepartments.map((department) => {

          const Icon = department.icon

          const departmentGrievances = grievances.filter(
            (item) => item.department === department.name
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

          const departmentStats = [
            {
              title: 'Total Grievances',
              value: total,
              color: 'text-slate-800',
            },
            {
              title: 'Pending',
              value: pending,
              color: 'text-amber-700',
            },
            {
              title: 'In Progress',
              value: inProgress,
              color: 'text-purple-700',
            },
            {
              title: 'Resolved',
              value: resolved,
              color: 'text-green-700',
            },
          ]

          return (
            <section
              key={department.name}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >

              {/* Department Header */}
              <div className="flex items-start gap-3">

                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${department.color}`}
                >
                  <Icon size={25} />
                </div>

                <div>

                  <h3 className="font-bold text-slate-800">
                    {department.name}
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {department.description}
                  </p>

                </div>

              </div>

              {/* Department Statistics */}
              <div className="mt-6 grid grid-cols-2 gap-3 border-y border-slate-100 py-5">

                {departmentStats.map((stat) => (
                  <div
                    key={stat.title}
                    className="rounded-xl bg-slate-50 p-4"
                  >

                    <p className="text-xs font-medium text-slate-500">
                      {stat.title}
                    </p>

                    <p
                      className={`mt-2 text-2xl font-bold ${stat.color}`}
                    >
                      {String(stat.value).padStart(2, '0')}
                    </p>

                  </div>
                ))}

              </div>

              {/* Resolution Rate */}
              <div className="mt-6">

                <div className="flex items-center justify-between">

                  <p className="text-sm font-medium text-slate-600">
                    Resolution Rate
                  </p>

                  <p className="text-sm font-bold text-green-700">
                    {total > 0 ? `${resolutionRate}%` : 'N/A'}
                  </p>

                </div>

                <div
                  className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-label={`${department.name} resolution rate`}
                  aria-valuenow={resolutionRate}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >

                  <div
                    className="h-full rounded-full bg-green-500 transition-all duration-500"
                    style={{ width: `${resolutionRate}%` }}
                  />

                </div>

                <p className="mt-2 text-xs text-slate-400">
                  {total > 0
                    ? `${resolved} of ${total} grievances resolved`
                    : 'No grievances assigned yet'}
                </p>

              </div>

              {/* View Department Grievances */}
              <div className="mt-auto pt-6">

                <Link
                  to={`/admin/grievances?department=${encodeURIComponent(department.name)}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                >

                  View Grievances
                  <ArrowRight size={17} />

                </Link>

              </div>

            </section>
          )
        })}

      </div>

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2026 CampusCare. Smart Campus Grievance Management System.
      </footer>

    </div>
  )
}

export default Departments
