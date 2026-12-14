
import { useState, useContext } from 'react'
import { ClipboardList, Search } from 'lucide-react'

import { GrievanceContext } from '../context/GrievanceContext'
import GrievanceTable from '../components/dashboard/GrievanceTable'

function MyGrievances() {

  // Access shared grievance data
  const { grievances } = useContext(GrievanceContext)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')

  // Search and filter grievances
  const filteredGrievances = grievances.filter((item) => {
    const searchTerm = search.trim().toLowerCase()

    const matchesSearch =
      item.subject.toLowerCase().includes(searchTerm) ||
      item.id.toLowerCase().includes(searchTerm) ||
      item.category.toLowerCase().includes(searchTerm)

    const matchesStatus =
      status === 'All' || item.status === status

    return matchesSearch && matchesStatus
  })

  return (
    <div className="p-5 sm:p-8">

      {/* Page Heading */}
      <div className="mb-8 flex items-center gap-3">

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
          <ClipboardList size={25} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            My Grievances
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View and track your submitted grievances.
          </p>
        </div>

      </div>

      {/* Search and Filter */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row">

        {/* Search Bar */}
        <div className="relative flex-1">

          <Search
            size={19}
            className="absolute left-4 top-3.5 text-slate-400"
          />

          <input
            type="text"
            aria-label="Search grievances"
            placeholder="Search by ID, title or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-300 py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

        </div>

        {/* Status Filter */}
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>

        {/* Reset Filters */}
        <button
          onClick={() => {
            setSearch('')
            setStatus('All')
          }}
          className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
        >
          Reset Filters
        </button>

      </div>

      {/* Record Count */}
      <p className="mb-4 text-sm text-slate-500">
        Showing {filteredGrievances.length} of {grievances.length} grievances
      </p>

      {/* Grievance Table */}
      {filteredGrievances.length > 0 ? (
        <GrievanceTable
  grievances={filteredGrievances}
  title="All Grievances"
  description="View and track your grievance history."
/>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">

          <ClipboardList
            size={40}
            className="mx-auto mb-4 text-slate-300"
          />

          <h2 className="font-semibold text-slate-700">
            No grievances found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {grievances.length === 0
              ? 'Your submitted grievances will appear here.'
              : 'Try changing your search or filter.'}
          </p>

        </div>
      )}

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2026 CampusCare. Smart Campus Grievance Management System.
      </footer>

    </div>
  )
}

export default MyGrievances
