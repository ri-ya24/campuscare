
import { useState, useContext } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import {
  ClipboardList,
  Search,
  Filter,
  RotateCcw,
  ArrowUpRight,
  ShieldCheck,
  UserRound,
  FileSearch,
} from 'lucide-react'

import { GrievanceContext } from '../../context/GrievanceContext'

function ManageGrievances() {
  const { grievances } = useContext(GrievanceContext)

  const [searchParams, setSearchParams] = useSearchParams()

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [submissionFilter, setSubmissionFilter] = useState('All')

  // Read department filter directly from URL
  const departmentFilter =
    searchParams.get('department') || 'All'

  const setDepartmentFilter = (department) => {
    const params = new URLSearchParams(searchParams)

    if (department === 'All') {
      params.delete('department')
    } else {
      params.set('department', department)
    }

    setSearchParams(params, { replace: true })
  }

  const categories = [
    ...new Set(
      grievances.map((item) => item.category).filter(Boolean)
    ),
  ]

  const departments = [
    ...new Set([
      'Administration',
      'IT Department',
      'Maintenance Department',
      'Library Department',
      'Student Welfare',
      ...grievances.map((item) => item.department).filter(Boolean),
      ...(departmentFilter !== 'All' ? [departmentFilter] : []),
    ]),
  ]

  // Apply all filters
  const filteredGrievances = grievances.filter((item) => {

    const query = searchQuery.trim().toLowerCase()

    const matchesSearch =
      item.id.toLowerCase().includes(query) ||
      item.subject.toLowerCase().includes(query) ||
      (item.description || '').toLowerCase().includes(query)

    const matchesStatus =
      statusFilter === 'All' ||
      item.status === statusFilter

    const matchesCategory =
      categoryFilter === 'All' ||
      item.category === categoryFilter

    const matchesDepartment =
      departmentFilter === 'All' ||
      item.department === departmentFilter

    const matchesSubmission =
      submissionFilter === 'All' ||
      (submissionFilter === 'Anonymous' && item.isAnonymous) ||
      (submissionFilter === 'Regular' && !item.isAnonymous)

    return (
      matchesSearch &&
      matchesStatus &&
      matchesCategory &&
      matchesDepartment &&
      matchesSubmission
    )
  })

  // Reset filters
  const resetFilters = () => {
    setSearchQuery('')
    setStatusFilter('All')
    setCategoryFilter('All')
    setSubmissionFilter('All')
    setDepartmentFilter('All')
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-100 text-amber-700'

      case 'In Progress':
        return 'bg-purple-100 text-purple-700'

      case 'Resolved':
        return 'bg-green-100 text-green-700'

      default:
        return 'bg-slate-100 text-slate-600'
    }
  }

  const selectClass =
    'mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  return (
    <div className="p-5 sm:p-8">

      {/* Page Heading */}
      <div className="mb-8 flex items-center gap-3">

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
          <ClipboardList size={26} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Manage Grievances
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View, filter and review all campus grievances.
          </p>
        </div>

      </div>

      {/* Filter Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex items-center justify-between gap-3">

          <div className="flex items-center gap-2">

            <Filter size={20} className="text-blue-700" />

            <h2 className="font-bold text-slate-800">
              Search & Filters
            </h2>

          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:text-blue-900"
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
            aria-label="Search grievances"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by grievance ID, title or description..."
            className="w-full rounded-xl border border-slate-300 py-3 pl-12 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

        </div>

        {/* Dropdown Filters */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {/* Status */}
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

          {/* Category */}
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

          {/* Department */}
          <div>

            <label
              htmlFor="departmentFilter"
              className="text-xs font-semibold text-slate-600"
            >
              Department
            </label>

            <select
              id="departmentFilter"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className={selectClass}
            >

              <option value="All">All Departments</option>

              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}

            </select>

          </div>

          {/* Submission Type */}
          <div>

            <label
              htmlFor="submissionFilter"
              className="text-xs font-semibold text-slate-600"
            >
              Submission Type
            </label>

            <select
              id="submissionFilter"
              value={submissionFilter}
              onChange={(e) => setSubmissionFilter(e.target.value)}
              className={selectClass}
            >
              <option value="All">All Types</option>
              <option value="Regular">Regular</option>
              <option value="Anonymous">Anonymous</option>
            </select>

          </div>

        </div>

      </section>

      {/* Grievances Table */}
      <section className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">

          <div>

            <h2 className="font-bold text-slate-800">
              {departmentFilter === 'All'
                ? 'All Grievances'
                : `${departmentFilter} Grievances`}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Showing {filteredGrievances.length} of {grievances.length} grievances
            </p>

          </div>

          <span className="rounded-full bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700">
            {filteredGrievances.length} Results
          </span>

        </div>

        {filteredGrievances.length > 0 ? (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[1100px] text-left text-sm">

              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">

                <tr>
                  <th className="px-5 py-4">Grievance ID</th>
                  <th className="px-5 py-4">Subject</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Department</th>
                  <th className="px-5 py-4">Type</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {filteredGrievances.map((item) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-slate-50"
                  >

                    <td className="whitespace-nowrap px-5 py-5 font-semibold text-blue-700">
                      {item.id}
                    </td>

                    <td className="max-w-xs px-5 py-5 font-medium text-slate-800">
                      {item.subject}
                    </td>

                    <td className="px-5 py-5 text-slate-600">
                      {item.category}
                    </td>

                    <td className="px-5 py-5 text-slate-600">
                      {item.department || 'Not assigned'}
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
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusColor(item.status)}`}
                      >
                        {item.status}
                      </span>

                    </td>

                    <td className="px-5 py-5">

                      <Link
                        to={`/admin/grievances/${item.id}`}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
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

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <FileSearch size={32} />
            </div>

            <h3 className="mt-4 font-bold text-slate-700">
              No Grievances Found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              No grievances match your current search or filters.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
            >
              Clear Filters
            </button>

          </div>

        )}

        <div className="border-t border-slate-100 p-4 text-center text-xs text-slate-400">
          Displaying {filteredGrievances.length} of {grievances.length} submitted grievances
        </div>

      </section>

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2026 CampusCare. Smart Campus Grievance Management System.
      </footer>

    </div>
  )
}

export default ManageGrievances
