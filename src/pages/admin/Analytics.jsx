
import { useContext } from 'react'

import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

import {
  ChartColumn,
  ClipboardList,
  CheckCircle2,
  Clock3,
  ShieldCheck,
  ChartPie,
} from 'lucide-react'

import { GrievanceContext } from '../../context/GrievanceContext'
import StatCard from '../../components/dashboard/StatCard'

const COLORS = {
  pending: '#f59e0b',
  inProgress: '#8b5cf6',
  resolved: '#22c55e',
  anonymous: '#6366f1',
  regular: '#2563eb',
  category: '#3b82f6',
}

const defaultCategories = [
  'Electrical',
  'Maintenance',
  'IT / Network',
  'Sanitation',
  'Library',
  'Other',
]

const defaultDepartments = [
  'Administration',
  'IT Department',
  'Maintenance Department',
  'Library Department',
  'Student Welfare',
]

function Analytics() {
  const { grievances } = useContext(GrievanceContext)

  // Overall statistics
  const total = grievances.length

  const pending = grievances.filter(
    (item) => item.status === 'Pending'
  ).length

  const inProgress = grievances.filter(
    (item) => item.status === 'In Progress'
  ).length

  const resolved = grievances.filter(
    (item) => item.status === 'Resolved'
  ).length

  const anonymous = grievances.filter(
    (item) => item.isAnonymous
  ).length

  const regular = total - anonymous

  const resolutionRate = total > 0
    ? Math.round((resolved / total) * 100)
    : 0

  const anonymousRate = total > 0
    ? Math.round((anonymous / total) * 100)
    : 0

  // Statistics cards
  const statistics = [
    {
      title: 'Total Grievances',
      value: String(total).padStart(2, '0'),
      description: 'All submitted grievances',
      icon: ClipboardList,
      color: 'bg-blue-100 text-blue-700',
    },
    {
      title: 'Resolution Rate',
      value: `${resolutionRate}%`,
      description: 'Successfully resolved grievances',
      icon: CheckCircle2,
      color: 'bg-green-100 text-green-700',
    },
    {
      title: 'Unresolved Cases',
      value: String(total - resolved).padStart(2, '0'),
      description: 'Cases awaiting resolution',
      icon: Clock3,
      color: 'bg-amber-100 text-amber-700',
    },
    {
      title: 'Anonymous Submissions',
      value: String(anonymous).padStart(2, '0'),
      description: `${anonymousRate}% of all submissions`,
      icon: ShieldCheck,
      color: 'bg-indigo-100 text-indigo-700',
    },
  ]

  // Status distribution data
  const statusData = [
    {
      name: 'Pending',
      value: pending,
      color: COLORS.pending,
    },
    {
      name: 'In Progress',
      value: inProgress,
      color: COLORS.inProgress,
    },
    {
      name: 'Resolved',
      value: resolved,
      color: COLORS.resolved,
    },
  ]

  // Submission type data
  const submissionData = [
    {
      name: 'Anonymous',
      value: anonymous,
      color: COLORS.anonymous,
    },
    {
      name: 'Regular',
      value: regular,
      color: COLORS.regular,
    },
  ]

  // Category-wise grievance data
  const categories = [
    ...new Set([
      ...defaultCategories,
      ...grievances.map((item) => item.category || 'Other'),
    ]),
  ]

  const categoryData = categories
    .map((category) => ({
      name: category,
      grievances: grievances.filter(
        (item) => (item.category || 'Other') === category
      ).length,
    }))
    .sort((a, b) => b.grievances - a.grievances)

  // Department-wise grievance data
  const departments = [
    ...new Set([
      ...defaultDepartments,
      ...grievances.map((item) => item.department || 'Unassigned'),
    ]),
  ]

  const departmentData = departments.map((department) => {

    const records = grievances.filter(
      (item) =>
        (item.department || 'Unassigned') === department
    )

    const departmentResolved = records.filter(
      (item) => item.status === 'Resolved'
    ).length

    return {
      name: department,

      shortName: department.replace(' Department', ''),

      total: records.length,

      Pending: records.filter(
        (item) => item.status === 'Pending'
      ).length,

      'In Progress': records.filter(
        (item) => item.status === 'In Progress'
      ).length,

      Resolved: departmentResolved,

      resolutionRate: records.length > 0
        ? Math.round(
            (departmentResolved / records.length) * 100
          )
        : 0,
    }
  })

  const tooltipStyle = {
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    fontSize: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
  }

  return (
    <div className="p-5 sm:p-8">

      {/* Page Heading */}
      <div className="mb-8 flex items-center gap-3">

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
          <ChartColumn size={26} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Grievance Analytics
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Analyse campus grievance trends and departmental performance.
          </p>
        </div>

      </div>

      {/* Overview Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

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

      {total === 0 ? (

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">

          <ChartPie
            size={45}
            className="mx-auto text-slate-300"
          />

          <h2 className="mt-4 font-bold text-slate-700">
            No Analytics Available
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Analytics will appear once grievances are submitted.
          </p>

        </section>

      ) : (

        <>

          {/* Doughnut Charts */}
          <div className="mt-7 grid gap-6 xl:grid-cols-2">

            {/* Status Distribution */}
            <ChartCard
              title="Grievance Status Distribution"
              description="Distribution of grievances by current status."
            >

              <div className="h-72 min-w-0">

                <ResponsiveContainer width="100%" height="100%">

                  <PieChart>

                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      innerRadius="48%"
                      outerRadius="72%"
                      paddingAngle={2}
                      stroke="none"
                    >

                      {statusData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.color}
                        />
                      ))}

                    </Pie>

                    <Tooltip contentStyle={tooltipStyle} />

                    <Legend
                      iconType="circle"
                      wrapperStyle={{ fontSize: '12px' }}
                    />

                  </PieChart>

                </ResponsiveContainer>

              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-4">

                {statusData.map((item) => (
                  <div
                    key={item.name}
                    className="text-center"
                  >

                    <p className="text-xs text-slate-500">
                      {item.name}
                    </p>

                    <p
                      className="mt-2 text-xl font-bold"
                      style={{ color: item.color }}
                    >
                      {item.value}
                    </p>

                  </div>
                ))}

              </div>

            </ChartCard>

            {/* Submission Type Distribution */}
            <ChartCard
              title="Submission Type Distribution"
              description="Comparison of anonymous and regular submissions."
            >

              <div className="h-72 min-w-0">

                <ResponsiveContainer width="100%" height="100%">

                  <PieChart>

                    <Pie
                      data={submissionData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      innerRadius="48%"
                      outerRadius="72%"
                      paddingAngle={2}
                      stroke="none"
                    >

                      {submissionData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.color}
                        />
                      ))}

                    </Pie>

                    <Tooltip contentStyle={tooltipStyle} />

                    <Legend
                      iconType="circle"
                      wrapperStyle={{ fontSize: '12px' }}
                    />

                  </PieChart>

                </ResponsiveContainer>

              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">

                {submissionData.map((item) => (
                  <div
                    key={item.name}
                    className="text-center"
                  >

                    <p className="text-xs text-slate-500">
                      {item.name}
                    </p>

                    <p
                      className="mt-2 text-xl font-bold"
                      style={{ color: item.color }}
                    >
                      {item.value}
                    </p>

                  </div>
                ))}

              </div>

            </ChartCard>

          </div>

          {/* Category-wise Grievances */}
          <div className="mt-6">

            <ChartCard
              title="Category-wise Grievances"
              description="Identify the most frequently reported campus issues."
            >

              <div
                className="min-w-0"
                style={{
                  height: Math.max(
                    300,
                    categoryData.length * 48
                  ),
                }}
              >

                <ResponsiveContainer width="100%" height="100%">

                  <BarChart
                    data={categoryData}
                    layout="vertical"
                    margin={{
                      top: 15,
                      right: 25,
                      left: 15,
                      bottom: 10,
                    }}
                  >

                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="#e2e8f0"
                    />

                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <YAxis
                      type="category"
                      dataKey="name"
                      width={105}
                      tick={{ fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip
                      contentStyle={tooltipStyle}
                      cursor={{ fill: '#f1f5f9' }}
                    />

                    <Bar
                      dataKey="grievances"
                      name="Grievances"
                      fill={COLORS.category}
                      radius={[0, 6, 6, 0]}
                      barSize={24}
                    />

                  </BarChart>

                </ResponsiveContainer>

              </div>

            </ChartCard>

          </div>

          {/* Department Performance Chart */}
          <div className="mt-6">

            <ChartCard
              title="Department-wise Performance"
              description="Compare pending, ongoing and resolved grievances across departments."
            >

              <div className="overflow-x-auto">

                <div
                  className="h-80"
                  style={{
                    minWidth: Math.max(
                      600,
                      departmentData.length * 115
                    ),
                  }}
                >

                  <ResponsiveContainer width="100%" height="100%">

                    <BarChart
                      data={departmentData}
                      margin={{
                        top: 20,
                        right: 20,
                        left: 0,
                        bottom: 15,
                      }}
                    >

                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#e2e8f0"
                      />

                      <XAxis
                        dataKey="shortName"
                        tick={{ fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip
                        contentStyle={tooltipStyle}
                        labelFormatter={(_, payload) =>
                          payload?.[0]?.payload?.name || ''
                        }
                      />

                      <Legend
                        iconType="circle"
                        wrapperStyle={{ fontSize: '12px' }}
                      />

                      <Bar
                        dataKey="Pending"
                        fill={COLORS.pending}
                        radius={[5, 5, 0, 0]}
                        maxBarSize={28}
                      />

                      <Bar
                        dataKey="In Progress"
                        fill={COLORS.inProgress}
                        radius={[5, 5, 0, 0]}
                        maxBarSize={28}
                      />

                      <Bar
                        dataKey="Resolved"
                        fill={COLORS.resolved}
                        radius={[5, 5, 0, 0]}
                        maxBarSize={28}
                      />

                    </BarChart>

                  </ResponsiveContainer>

                </div>

              </div>

            </ChartCard>

          </div>

          {/* Department Resolution Table */}
          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-100 p-6">

              <h2 className="font-bold text-slate-800">
                Department Resolution Summary
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Detailed grievance resolution statistics by department.
              </p>

            </div>

            <div className="overflow-x-auto">

              <table className="w-full min-w-[750px] text-left text-sm">

                <thead className="bg-slate-50 text-xs uppercase text-slate-500">

                  <tr>
                    <th className="px-5 py-4">Department</th>
                    <th className="px-5 py-4">Total</th>
                    <th className="px-5 py-4">Pending</th>
                    <th className="px-5 py-4">In Progress</th>
                    <th className="px-5 py-4">Resolved</th>
                    <th className="px-5 py-4">Resolution Rate</th>
                  </tr>

                </thead>

                <tbody className="divide-y divide-slate-100">

                  {departmentData.map((item) => (
                    <tr
                      key={item.name}
                      className="hover:bg-slate-50"
                    >

                      <td className="px-5 py-5 font-semibold text-slate-700">
                        {item.name}
                      </td>

                      <td className="px-5 py-5 text-slate-600">
                        {item.total}
                      </td>

                      <td className="px-5 py-5 font-medium text-amber-700">
                        {item.Pending}
                      </td>

                      <td className="px-5 py-5 font-medium text-purple-700">
                        {item['In Progress']}
                      </td>

                      <td className="px-5 py-5 font-medium text-green-700">
                        {item.Resolved}
                      </td>

                      <td className="px-5 py-5">

                        <div className="flex items-center gap-3">

                          <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">

                            <div
                              className="h-full rounded-full bg-green-500"
                              style={{
                                width: `${item.resolutionRate}%`,
                              }}
                            />

                          </div>

                          <span className="text-xs font-semibold text-slate-600">
                            {item.total > 0
                              ? `${item.resolutionRate}%`
                              : 'N/A'}
                          </span>

                        </div>

                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>

          </section>

        </>

      )}

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2026 CampusCare. Smart Campus Grievance Management System.
      </footer>

    </div>
  )
}

// Reusable chart container
function ChartCard({ title, description, children }) {
  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

      <h2 className="font-bold text-slate-800">
        {title}
      </h2>

      <p className="mt-1 text-xs text-slate-500">
        {description}
      </p>

      <div className="mt-5">
        {children}
      </div>

    </section>
  )
}

export default Analytics
