
import { useState, useContext } from 'react'

import {
  Search,
  ShieldCheck,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  Eye,
  EyeOff,
  CalendarDays,
  Building2,
  Tag,
  RotateCcw,
} from 'lucide-react'

import { GrievanceContext } from '../context/GrievanceContext'
import AdminResponse from '../components/grievance/AdminResponse'

const statusSteps = [
  {
    title: 'Pending',
    icon: Clock3,
  },
  {
    title: 'In Progress',
    icon: LoaderCircle,
  },
  {
    title: 'Resolved',
    icon: CheckCircle2,
  },
]

function TrackGrievance() {
  const { trackGrievance } = useContext(GrievanceContext)

  const [grievanceId, setGrievanceId] = useState('')
  const [trackingPin, setTrackingPin] = useState('')
  const [showPin, setShowPin] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Track grievance using backend verification
  const handleTrack = async (e) => {
    e.preventDefault()

    if (loading) return

    setError('')
    setResult(null)

    if (!grievanceId.trim()) {
      setError('Please enter your grievance ID.')
      return
    }

    if (!/^\d{6}$/.test(trackingPin)) {
      setError('Please enter a valid six-digit tracking PIN.')
      return
    }

    setLoading(true)

    try {
      const response = await trackGrievance(
        grievanceId.trim().toUpperCase(),
        trackingPin
      )

      if (!response?.success || !response.grievance) {
        throw new Error(
          response?.message ||
          'Invalid grievance ID or tracking PIN. Please check your credentials and try again.'
        )
      }

      setResult(response.grievance)
    } catch (err) {
      setError(
        err.message ||
        'Unable to verify your grievance. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Reset tracking form
  const handleReset = () => {
    setGrievanceId('')
    setTrackingPin('')
    setShowPin(false)
    setResult(null)
    setError('')
    setLoading(false)
  }

  const currentStep = result
    ? statusSteps.findIndex(
        (step) => step.title === result.status
      )
    : -1

  const statusColor =
    result?.status === 'Resolved'
      ? 'bg-green-100 text-green-700'
      : result?.status === 'In Progress'
      ? 'bg-purple-100 text-purple-700'
      : 'bg-amber-100 text-amber-700'

  return (
    <div className="p-5 sm:p-8">

      {/* Page Heading */}
      <div className="mb-8 flex items-center gap-3">

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
          <Search size={26} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Track Grievance
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Track your anonymous grievance using your credentials.
          </p>
        </div>

      </div>

      {/* Tracking Form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

        <div className="flex items-center gap-3">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
            <ShieldCheck size={26} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              Anonymous Grievance Tracking
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Enter the grievance ID and tracking PIN provided at submission.
            </p>
          </div>

        </div>

        <form onSubmit={handleTrack} className="mt-7">

          <div className="grid gap-6 md:grid-cols-2">

            {/* Grievance ID */}
            <div>
              <label
                htmlFor="grievanceId"
                className="text-sm font-semibold text-slate-700"
              >
                Grievance ID *
              </label>

              <div className="relative mt-2">

                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="grievanceId"
                  type="text"
                  value={grievanceId}
                  onChange={(e) => {
                    setGrievanceId(e.target.value.toUpperCase())
                    setResult(null)
                    setError('')
                  }}
                  placeholder="Enter grievance ID"
                  autoComplete="off"
                  required
                  className="w-full rounded-xl border border-slate-300 py-3 pl-12 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>
            </div>

            {/* Tracking PIN */}
            <div>
              <label
                htmlFor="trackingPin"
                className="text-sm font-semibold text-slate-700"
              >
                Tracking PIN *
              </label>

              <div className="relative mt-2">

                <KeyRound
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="trackingPin"
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  autoComplete="off"
                  value={trackingPin}
                  onChange={(e) => {
                    setTrackingPin(
                      e.target.value.replace(/\D/g, '').slice(0, 6)
                    )

                    setResult(null)
                    setError('')
                  }}
                  maxLength={6}
                  placeholder="Enter six-digit PIN"
                  required
                  className="w-full rounded-xl border border-slate-300 py-3 pl-12 pr-12 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPin
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>

              </div>
            </div>

          </div>

          {/* Error Message */}
          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={20} className="shrink-0" />
              {error}
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap gap-3">

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? <LoaderCircle size={18} className="animate-spin" />
                : <Search size={18} />}

              {loading ? 'Verifying...' : 'Track Grievance'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-60"
            >
              <RotateCcw size={17} />
              Reset
            </button>

          </div>

        </form>

        {/* Information Notice */}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">

          <ShieldCheck
            size={21}
            className="shrink-0 text-blue-700"
          />

          <p className="text-xs leading-6 text-blue-800">
            Keep your grievance ID and tracking PIN confidential.
            Your credentials are verified securely against the
            grievance records stored in the backend database.
          </p>

        </div>

      </section>

      {/* Verified Grievance Result */}
      {result && (
        <>
          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

            {/* Verification Message */}
            <div
              role="status"
              className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700"
            >
              <CheckCircle2 size={23} />

              <div>
                <p className="text-sm font-semibold">
                  Grievance Successfully Verified
                </p>

                <p className="mt-1 text-xs">
                  Your grievance details are displayed below.
                </p>
              </div>

            </div>

            {/* Grievance Heading */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">

              <div>
                <p className="text-sm font-semibold text-blue-700">
                  {result.id}
                </p>

                <h2 className="mt-2 text-xl font-bold text-slate-900">
                  {result.subject}
                </h2>
              </div>

              <span
                className={`rounded-full px-4 py-2 text-xs font-semibold ${statusColor}`}
              >
                {result.status}
              </span>

            </div>

            {/* Grievance Information */}
            <div className="mt-6 grid gap-6 border-y border-slate-100 py-6 sm:grid-cols-2">

              <div className="flex items-start gap-3">
                <Tag size={21} className="shrink-0 text-blue-600" />

                <div>
                  <p className="text-xs text-slate-500">
                    Category
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {result.category}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Building2 size={21} className="shrink-0 text-blue-600" />

                <div>
                  <p className="text-xs text-slate-500">
                    Assigned Department
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {result.department || 'Not assigned yet'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarDays size={21} className="shrink-0 text-blue-600" />

                <div>
                  <p className="text-xs text-slate-500">
                    Submitted On
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {result.date || 'Not available'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck size={21} className="shrink-0 text-indigo-600" />

                <div>
                  <p className="text-xs text-slate-500">
                    Submission Type
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    Anonymous
                  </p>
                </div>
              </div>

            </div>

            {/* Status Tracker */}
            <div className="mt-7">

              <h3 className="font-bold text-slate-800">
                Grievance Progress
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Track the current stage of your grievance.
              </p>

              <div className="mt-8 flex items-start">

                {statusSteps.map((step, index) => {
                  const Icon = step.icon
                  const isCompleted = currentStep >= 0 && index < currentStep
                  const isCurrent = index === currentStep

                  return (
                    <div
                      key={step.title}
                      className="relative flex flex-1 flex-col items-center text-center"
                    >

                      {index !== statusSteps.length - 1 && (
                        <div
                          className={`absolute left-1/2 top-5 h-0.5 w-full ${
                            isCompleted
                              ? 'bg-blue-600'
                              : 'bg-slate-200'
                          }`}
                        />
                      )}

                      <div
                        className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full ${
                          isCompleted
                            ? 'bg-blue-600 text-white'
                            : isCurrent
                            ? 'bg-blue-100 text-blue-700 ring-4 ring-blue-50'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {isCompleted
                          ? <CheckCircle2 size={21} />
                          : <Icon size={21} />}
                      </div>

                      <p
                        className={`mt-3 text-xs font-semibold sm:text-sm ${
                          isCurrent
                            ? 'text-blue-700'
                            : isCompleted
                            ? 'text-slate-800'
                            : 'text-slate-400'
                        }`}
                      >
                        {step.title}
                      </p>

                      {isCurrent && (
                        <span className="mt-2 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-medium text-blue-700">
                          Current Stage
                        </span>
                      )}

                    </div>
                  )
                })}

              </div>

            </div>

          </section>

          {/* Administrative Response */}
          <AdminResponse grievance={result} />
        </>
      )}

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2026 CampusCare. Smart Campus Grievance Management System.
      </footer>

    </div>
  )
}

export default TrackGrievance
