
import { useContext, useState } from 'react'
import { useParams, Link } from 'react-router-dom'

import {
  ArrowLeft,
  ClipboardList,
  Building2,
  CalendarDays,
  Tag,
  ShieldCheck,
  UserRound,
  MessageSquareText,
  FilePenLine,
  Save,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react'

import { AuthContext } from '../../context/AuthContext'
import { GrievanceContext } from '../../context/GrievanceContext'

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

function DepartmentGrievanceDetails() {
  const { id } = useParams()
  const { user } = useContext(AuthContext)

  const {
    grievances,
    loading,
    error: fetchError,
    refreshGrievances,
    updateDepartmentGrievance,
  } = useContext(GrievanceContext)

  const grievance = grievances.find(
    (item) =>
      item.id === id &&
      Boolean(user?.department) &&
      item.department === user.department
  )

  if (loading && !grievance) {
    return (
      <div className="flex min-h-96 items-center justify-center gap-3 p-8 text-slate-600">
        <LoaderCircle size={24} className="animate-spin text-teal-700" />
        Loading grievance details...
      </div>
    )
  }

  if (fetchError && !grievance) {
    return (
      <div className="p-5 sm:p-8">
        <div className="rounded-2xl border border-red-200 bg-white p-10 text-center shadow-sm">
          <AlertCircle size={42} className="mx-auto text-red-500" />

          <h1 className="mt-4 text-xl font-bold text-slate-800">
            Unable to Load Grievance
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {fetchError}
          </p>

          <button
            type="button"
            onClick={refreshGrievances}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white"
          >
            <RefreshCw size={17} />
            Try Again
          </button>
        </div>
      </div>
    )
  }

  if (!grievance) {
    return (
      <div className="p-5 sm:p-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <AlertCircle
            size={45}
            className="mx-auto text-amber-500"
          />

          <h1 className="mt-4 text-xl font-bold text-slate-800">
            Grievance Unavailable
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            This grievance does not exist or is not assigned to your department.
          </p>

          <Link
            to="/department/grievances"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white"
          >
            <ArrowLeft size={18} />
            Back to Assigned Grievances
          </Link>
        </div>
      </div>
    )
  }

  return (
    <GrievanceReview
      key={grievance.id}
      grievance={grievance}
      department={user.department}
      updateDepartmentGrievance={updateDepartmentGrievance}
    />
  )
}

function GrievanceReview({
  grievance,
  department,
  updateDepartmentGrievance,
}) {
  const [status, setStatus] = useState(grievance.status)
  const [remarks, setRemarks] = useState(
    grievance.departmentRemarks || ''
  )

  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSave = async (e) => {
    e.preventDefault()

    if (saving) return

    setSuccess('')
    setError('')

    if (!statuses.includes(status)) {
      setError('Please select a valid grievance status.')
      return
    }

    if (!department) {
      setError('Department information is missing.')
      return
    }

    if (remarks.trim().length > 1000) {
      setError('Remarks cannot exceed 1000 characters.')
      return
    }

    if (status === 'Resolved' && !remarks.trim()) {
      setError('Please explain how the grievance was resolved.')
      return
    }

    if (typeof updateDepartmentGrievance !== 'function') {
      setError('Department update function is unavailable.')
      return
    }

    setSaving(true)

    try {
      const result = await updateDepartmentGrievance(
        grievance.id,
        department,
        {
          status,
          departmentRemarks: remarks.trim(),
        }
      )

      if (!result?.success) {
        setError(
          result?.message || 'Unable to update the grievance.'
        )
        return
      }

      setSuccess(
        result.message || 'Grievance updated successfully.'
      )

    } catch (err) {
      console.error('Department grievance update error:', err)

      setError(
        err.message || 'Something went wrong while saving.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    setStatus(grievance.status)
    setRemarks(grievance.departmentRemarks || '')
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
      value: grievance.isAnonymous ? 'Anonymous' : 'Regular',
      icon: grievance.isAnonymous ? ShieldCheck : UserRound,
    },
  ]

  return (
    <div className="p-5 sm:p-8">

      <Link
        to="/department/grievances"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-900"
      >
        <ArrowLeft size={18} />
        Back to Assigned Grievances
      </Link>

      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-xl bg-teal-100 p-3 text-teal-700">
          <ClipboardList size={26} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Review Grievance
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review the issue and update its progress.
          </p>
        </div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-2">

        {/* Grievance Information */}
        <div className="space-y-6">

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-semibold text-teal-700">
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
                      className="shrink-0 text-teal-700"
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
                {grievance.description || 'No description provided.'}
              </p>
            </div>

          </section>

          {/* Administrative Remarks */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex items-center gap-2">
              <MessageSquareText
                size={21}
                className="text-blue-700"
              />

              <h2 className="font-bold text-slate-800">
                Administrative Remarks
              </h2>
            </div>

            <div className="mt-4 rounded-xl bg-blue-50 p-4">
              <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                {grievance.adminRemarks ||
                  'No administrative remarks provided yet.'}
              </p>
            </div>

          </section>

        </div>

        {/* Update Grievance Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-teal-100 p-3 text-teal-700">
              <FilePenLine size={23} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                Update Grievance
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Record department action and progress.
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="mt-7 space-y-6">

            <div>
              <label
                htmlFor="departmentStatus"
                className="text-sm font-semibold text-slate-700"
              >
                Grievance Status
              </label>

              <select
                id="departmentStatus"
                name="departmentStatus"
                value={status}
                disabled={saving}
                onChange={(e) => {
                  setStatus(e.target.value)
                  setSuccess('')
                  setError('')
                }}
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 disabled:opacity-60"
              >
                {statuses.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="departmentRemarks"
                className="text-sm font-semibold text-slate-700"
              >
                Department Remarks
              </label>

              <textarea
                id="departmentRemarks"
                name="departmentRemarks"
                rows={7}
                maxLength={1000}
                value={remarks}
                disabled={saving}
                onChange={(e) => {
                  setRemarks(e.target.value)
                  setSuccess('')
                  setError('')
                }}
                placeholder="Describe the action taken or current progress..."
                className="mt-2 w-full resize-y rounded-xl border border-slate-300 p-4 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 disabled:opacity-60"
              />

              <div className="mt-2 flex justify-between gap-3 text-xs text-slate-500">
                <span>
                  Remarks are visible to the student and administrator.
                </span>

                <span className="shrink-0">
                  {remarks.length}/1000
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-teal-100 bg-teal-50 p-4">
              <p className="text-xs leading-6 text-teal-800">
                Department officers can update grievance status and remarks.
                Department reassignment remains an administrative responsibility.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <AlertCircle size={19} className="shrink-0" />
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
              >
                <CheckCircle2 size={19} className="shrink-0" />
                {success}
              </div>
            )}

            <div className="flex flex-wrap gap-3">

              <button
                type="submit"
                disabled={saving}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Save Changes
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                disabled={saving}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
              >
                <RotateCcw size={17} />
                Reset
              </button>

            </div>

          </form>

          {grievance.departmentUpdatedAt && (
            <p className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500">
              Last department update:{' '}
              {new Date(
                grievance.departmentUpdatedAt
              ).toLocaleString('en-IN')}
            </p>
          )}

        </section>

      </div>

      <footer className="mt-8 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2026 CampusCare. Smart Campus Grievance Management System.
      </footer>

    </div>
  )
}

export default DepartmentGrievanceDetails
