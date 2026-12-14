
import { useContext } from 'react'

import {
  Clock3,
  CheckCircle2,
  AlertCircle,
  FilePlus2,
} from 'lucide-react'

import { AuthContext } from '../context/AuthContext'
import { GrievanceContext } from '../context/GrievanceContext'

import StatCard from '../components/dashboard/StatCard'
import GrievanceTable from '../components/dashboard/GrievanceTable'

function Dashboard() {
  const { user } = useContext(AuthContext)
  const { grievances } = useContext(GrievanceContext)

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

  const statistics = [
    {
      title: 'Total Grievances',
      value: String(totalGrievances).padStart(2, '0'),
      description: 'All submitted grievances',
      icon: FilePlus2,
      color: 'bg-blue-100 text-blue-700',
    },
    {
      title: 'Pending',
      value: String(pendingGrievances).padStart(2, '0'),
      description: 'Awaiting review',
      icon: AlertCircle,
      color: 'bg-amber-100 text-amber-700',
    },
    {
      title: 'In Progress',
      value: String(inProgressGrievances).padStart(2, '0'),
      description: 'Currently being addressed',
      icon: Clock3,
      color: 'bg-purple-100 text-purple-700',
    },
    {
      title: 'Resolved',
      value: String(resolvedGrievances).padStart(2, '0'),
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
          Welcome back, {user?.name || 'Student'}!
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Here's an overview of your campus grievances.
        </p>

      </div>

      {/* Statistics Cards */}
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

      {/* Recent Grievances */}
      <div className="mt-8">

        {recentGrievances.length > 0 ? (

          <GrievanceTable
            grievances={recentGrievances}
          />

        ) : (

          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">

            <FilePlus2
              size={40}
              className="mx-auto mb-4 text-slate-300"
            />

            <h2 className="font-semibold text-slate-700">
              No grievances submitted yet
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Your submitted grievances will appear here.
            </p>

          </div>

        )}

      </div>

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2026 CampusCare. Smart Campus Grievance Management System.
      </footer>

    </div>
  )
}

export default Dashboard
