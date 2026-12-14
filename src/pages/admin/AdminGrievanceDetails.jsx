
import { useContext, useState } from 'react'
import { useParams, Link } from 'react-router-dom'

import {
  ArrowLeft,
  ClipboardList,
  ShieldCheck,
  CalendarDays,
  Building2,
  Tag,
  Save,
  CheckCircle2,
  AlertCircle,
  UserRound,
  FilePenLine,
  MessageSquareText,
  Clock3,
  RotateCcw,
} from 'lucide-react'

import { GrievanceContext } from '../../context/GrievanceContext'

const departments = [
  'Administration',
  'IT Department',
  'Maintenance Department',
  'Library Department',
  'Student Welfare',
]

const statuses = [
  'Pending',
  'In Progress',
  'Resolved',
]

const statusColors = {
  Pending: 'bg-amber-100 text-amber-700',
  'In Progress': 'bg-purple-100 text-purple-700',
  Resolved: 'bg-green-100 text-green-700',
}

function formatDate(date) {
  return date
    ? new Date(date).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : 'No updates yet'
}

function AdminGrievanceDetails() {

  const { id } = useParams()

  const {
    grievances,
    updateGrievance,
  } = useContext(GrievanceContext)

  const grievance = grievances.find(
    (item) => item.id === id
  )

  if (!grievance) {
    return (
      <div className="p-5 sm:p-8">

        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">

          <AlertCircle
            size={45}
            className="mx-auto text-amber-500"
          />

          <h1 className="mt-4 text-xl font-bold text-slate-800">
            Grievance Not Found
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            The requested grievance could not be found.
          </p>

          <Link
            to="/admin/grievances"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white"
          >
            <ArrowLeft size={18} />
            Back to Manage Grievances
          </Link>

        </div>

      </div>
    )
  }

  return (
    <GrievanceReview
      key={grievance.id}
      grievance={grievance}
      updateGrievance={updateGrievance}
    />
  )
}

function GrievanceReview({
  grievance,
  updateGrievance,
}) {

  const [form, setForm] = useState({
    status: grievance.status,
    department: grievance.department || '',
    adminRemarks: grievance.adminRemarks || '',
  })

  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const departmentOptions = [
    ...new Set([
      ...departments,
      ...(grievance.department
        ? [grievance.department]
        : []),
    ]),
  ]

  const isReassigned =
    form.department !== grievance.department

  const handleChange = (e) => {

    const { name, value } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setSuccess('')
    setError('')
  }

  const handleSave = (e) => {

    e.preventDefault()

    setSuccess('')
    setError('')

    if (!form.department) {
      setError('Please select a department.')
      return
    }

    if (!statuses.includes(form.status)) {
      setError('Please select a valid status.')
      return
    }

    if (
      form.status === 'Resolved' &&
      !form.adminRemarks.trim()
    ) {
      setError(
        'Please provide administrative resolution remarks.'
      )
      return
    }

    if (
      isReassigned &&
      grievance.departmentRemarks?.trim()
    ) {
      const confirmed = window.confirm(
        'Reassigning this grievance will clear the previous department response. Do you want to continue?'
      )

      if (!confirmed) return
    }

    updateGrievance(grievance.id, {
      status: form.status,
      department: form.department,
      adminRemarks: form.adminRemarks.trim(),
    })

    setSuccess('Grievance updated successfully.')
  }

  const handleReset = () => {

    setForm({
      status: grievance.status,
      department: grievance.department || '',
      adminRemarks: grievance.adminRemarks || '',
    })

    setSuccess('')
    setError('')
  }

  const details = [
    {
      label: 'Category',
      value: grievance.category,
      icon: Tag,
    },
    {
      label: 'Assigned Department',
      value: grievance.department,
      icon: Building2,
    },
    {
      label: 'Submission Date',
      value: grievance.date,
      icon: CalendarDays,
    },
    {
      label: 'Submission Type',
      value: grievance.isAnonymous
        ? 'Anonymous'
        : 'Regular',
      icon: grievance.isAnonymous
        ? ShieldCheck
        : UserRound,
    },
  ]

  return (
    <div className="p-5 sm:p-8">

      {/* Back Button */}
      <Link
        to="/admin/grievances"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
      >
        <ArrowLeft size={18} />
        Back to Manage Grievances
      </Link>

      {/* Page Heading */}
      <div className="mb-8 flex items-center gap-3">

        <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
          <ClipboardList size={26} />
        </div>

        <div>

          <h1 className="text-2xl font-bold text-slate-900">
            Review Grievance
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review, assign and manage campus grievances.
          </p>

        </div>

      </div>

      <div className="grid items-start gap-6 xl:grid-cols-2">

        {/* Left Column */}
        <div className="space-y-6">

          {/* Grievance Information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <span className="text-sm font-semibold text-blue-700">
                {grievance.id}
              </span>

              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  statusColors[grievance.status] ||
                  'bg-slate-100 text-slate-600'
                }`}
              >
                {grievance.status}
              </span>

            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              {grievance.subject}
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">

              {details.map((item) => {

                const Icon = item.icon

                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-3 rounded-xl bg-slate-50 p-4"
                  >

                    <Icon
                      size={20}
                      className="shrink-0 text-blue-700"
                    />

                    <div>

                      <p className="text-xs text-slate-500">
                        {item.label}
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {item.value || 'Not available'}
                      </p>

                    </div>

                  </div>
                )
              })}

            </div>

            <div className="mt-6 border-t border-slate-100 pt-6">

              <h3 className="text-sm font-bold text-slate-800">
                Grievance Description
              </h3>

              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
                {grievance.description}
              </p>

            </div>

          </section>

          {/* Department Response */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex items-center gap-3">

              <div className="rounded-xl bg-teal-100 p-3 text-teal-700">
                <Building2 size={23} />
              </div>

              <div>

                <h2 className="font-bold text-slate-800">
                  Department Response
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Latest update from the concerned department.
                </p>

              </div>

            </div>

            <div className="mt-5 rounded-xl border border-teal-100 bg-teal-50 p-5">

              <div className="flex items-center gap-2 text-teal-800">

                <MessageSquareText size={18} />

                <h3 className="text-sm font-bold">
                  {grievance.department ||
                    'Concerned Department'}
                </h3>

              </div>

              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">

                {grievance.departmentRemarks?.trim()
                  ? grievance.departmentRemarks
                  : 'No department response has been submitted yet.'}

              </p>

              <div className="mt-4 flex items-center gap-2 text-xs text-teal-700">

                <Clock3 size={15} />

                {formatDate(
                  grievance.departmentUpdatedAt
                )}

              </div>

            </div>

          </section>

        </div>

        {/* Administrative Review Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <FilePenLine size={23} />
            </div>

            <div>

              <h2 className="font-bold text-slate-800">
                Administrative Review
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Update assignment, status and administrative remarks.
              </p>

            </div>

          </div>

          <form
            onSubmit={handleSave}
            className="mt-7 space-y-6"
          >

            {/* Assigned Department */}
            <div>

              <label
                htmlFor="department"
                className="text-sm font-semibold text-slate-700"
              >
                Assigned Department
              </label>

              <select
                id="department"
                name="department"
                value={form.department}
                onChange={handleChange}
                required
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >

                <option value="">
                  Select Department
                </option>

                {departmentOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}

              </select>

            </div>

            {/* Reassignment Warning */}
            {isReassigned && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-800">

                <AlertCircle
                  size={19}
                  className="shrink-0"
                />

                <p>
                  Changing the assigned department will
                  clear the previous department response.
                </p>

              </div>
            )}

            {/* Status */}
            <div>

              <label
                htmlFor="status"
                className="text-sm font-semibold text-slate-700"
              >
                Grievance Status
              </label>

              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >

                {statuses.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}

              </select>

            </div>

            {/* Administrative Remarks */}
            <div>

              <label
                htmlFor="adminRemarks"
                className="text-sm font-semibold text-slate-700"
              >
                Administrative Remarks
              </label>

              <textarea
                id="adminRemarks"
                name="adminRemarks"
                rows={7}
                maxLength={1000}
                value={form.adminRemarks}
                onChange={handleChange}
                placeholder="Enter administrative remarks or instructions..."
                className="mt-2 w-full resize-y rounded-xl border border-slate-300 p-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <div className="mt-2 flex justify-between gap-3 text-xs text-slate-500">

                <span>
                  Remarks are visible to students and department officers.
                </span>

                <span className="shrink-0">
                  {form.adminRemarks.length}/1000
                </span>

              </div>

            </div>

            {/* Information */}
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">

              <p className="text-xs leading-6 text-blue-800">
                Administrative remarks and department
                responses are maintained separately.
                Updating administrative remarks will
                not overwrite the department response
                unless the grievance is reassigned.
              </p>

            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700"
              >
                <AlertCircle
                  size={19}
                  className="shrink-0"
                />
                {error}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl bg-green-50 p-4 text-sm text-green-700"
              >
                <CheckCircle2
                  size={19}
                  className="shrink-0"
                />
                {success}
              </div>
            )}

            {/* Buttons */}
            <div className="flex flex-wrap gap-3">

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <Save size={18} />
                Save Changes
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw size={17} />
                Reset
              </button>

            </div>

          </form>

          <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">

            <Clock3 size={15} />

            Last administrative update:{' '}
            {formatDate(grievance.updatedAt)}

          </div>

        </section>

      </div>

      <footer className="mt-8 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2026 CampusCare. Smart Campus Grievance Management System.
      </footer>

    </div>
  )
}

export default AdminGrievanceDetails
