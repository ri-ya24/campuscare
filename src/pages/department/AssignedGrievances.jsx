
import { useContext, useState } from 'react'

import {
  ClipboardList,
  Search,
  Filter,
  RotateCcw,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
} from 'lucide-react'

import { AuthContext } from '../../context/AuthContext'
import { GrievanceContext } from '../../context/GrievanceContext'

import DepartmentGrievanceTable from '../../components/department/DepartmentGrievanceTable'

function AssignedGrievances() {
  const { user } = useContext(AuthContext)

  const {
    grievances,
    loading,
    error,
    refreshGrievances,
  } = useContext(GrievanceContext)

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [refreshing, setRefreshing] = useState(false)

  const assignedGrievances = grievances.filter(
    (item) =>
      Boolean(user?.department) &&
      item.department === user.department
  )

  const categories = [
    ...new Set(
      assignedGrievances
        .map((item) => item.category)
        .filter(Boolean)
    ),
  ]

  const filteredGrievances = assignedGrievances.filter((item) => {
    const query = searchQuery.trim().toLowerCase()

    const matchesSearch =
      (item.id || '').toLowerCase().includes(query) ||
      (item.subject || '').toLowerCase().includes(query) ||
      (item.description || '').toLowerCase().includes(query)

    const matchesStatus =
      statusFilter === 'All' ||
      item.status === statusFilter

    const matchesCategory =
      categoryFilter === 'All' ||
      item.category === categoryFilter

    return matchesSearch && matchesStatus && matchesCategory
  })

  const resetFilters = () => {
    setSearchQuery('')
    setStatusFilter('All')
    setCategoryFilter('All')
  }

  const handleRefresh = async () => {
    setRefreshing(true)

    try {
      await refreshGrievances()
    } finally {
      setRefreshing(false)
    }
  }

  const selectClass =
    'mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100'

  return (
    <div className="p-5 sm:p-8">

      {/* Page Heading */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
            <ClipboardList size={26} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Assigned Grievances
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage grievances assigned to {user?.department}.
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading || refreshing}
          className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-700 transition hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'animate-spin' : ''}
          />
          Refresh
        </button>

      </div>

      {/* API Error */}
      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />

          <div>
            <p className="font-semibold">
              Unable to load grievances
            </p>

            <p className="mt-1">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex items-center justify-between gap-3">

          <div className="flex items-center gap-2">
            <Filter size={20} className="text-teal-700" />

            <h2 className="font-bold text-slate-800">
              Search & Filters
            </h2>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 text-sm font-medium text-teal-700 hover:text-teal-900"
          >
            <RotateCcw size={16} />
            Reset Filters
          </button>

        </div>

        {/* Search Bar */}
        <div className="relative mt-6">

          <Search
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            aria-label="Search assigned grievances"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by grievance ID, subject or description..."
            className="w-full rounded-xl border border-slate-300 py-3 pl-12 pr-4 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
          />

        </div>

        {/* Dropdown Filters */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">

          <div>
            <label
              htmlFor="statusFilter"
              className="text-xs font-semibold text-slate-600"
            >
              Status
            </label>

            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={selectClass}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="categoryFilter"
              className="text-xs font-semibold text-slate-600"
            >
              Category
            </label>

            <select
              id="categoryFilter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={selectClass}
            >
              <option value="All">All Categories</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

        </div>

      </section>

      {/* Loading State */}
      {loading && (
        <div className="mt-7 flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-10 text-sm font-medium text-slate-600">
          <LoaderCircle size={22} className="animate-spin text-teal-600" />
          Loading assigned grievances...
        </div>
      )}

      {/* Grievance Table */}
      {!loading && (
        <div className="mt-7">

          <DepartmentGrievanceTable
            grievances={filteredGrievances}
            title="Department Grievances"
            description={`Showing ${filteredGrievances.length} of ${assignedGrievances.length} assigned grievances.`}
          />

        </div>
      )}

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2026 CampusCare. Smart Campus Grievance Management System.
      </footer>

    </div>
  )
}

export default AssignedGrievances
