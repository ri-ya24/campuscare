
import { useContext } from 'react'
import { useParams, Link } from 'react-router-dom'

import {
  ArrowLeft,
  ClipboardList,
  CalendarDays,
  Building2,
  Tag,
  ShieldCheck,
  Clock3,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

import AdminResponse from '../components/grievance/AdminResponse'
import { GrievanceContext } from '../context/GrievanceContext'

const statusSteps = [
  {
    title: 'Pending',
    description: 'Grievance submitted and awaiting review.',
    icon: Clock3,
  },
  {
    title: 'In Progress',
    description: 'The concerned department is addressing the issue.',
    icon: LoaderCircle,
  },
  {
    title: 'Resolved',
    description: 'The grievance has been resolved.',
    icon: CheckCircle2,
  },
]

function GrievanceDetails() {
  const { id } = useParams()
  const { grievances } = useContext(GrievanceContext)

  // Find the grievance using its ID
  const grievance = grievances.find((item) => item.id === id)

  // Handle invalid grievance ID
  if (!grievance) {
    return (
      <div className="p-5 sm:p-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">

          <AlertCircle
            size={45}
            className="mx-auto mb-4 text-slate-400"
          />

          <h1 className="text-xl font-bold text-slate-800">
            Grievance Not Found
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            The requested grievance could not be found.
          </p>

          <Link
            to="/my-grievances"
            className="mt-6 inline-block rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Back to My Grievances
          </Link>

        </div>
      </div>
    )
  }

  // Find the current stage of the grievance
  const currentStep = statusSteps.findIndex(
    (step) => step.title === grievance.status
  )

  const statusColor =
    grievance.status === 'Resolved'
      ? 'bg-green-100 text-green-700'
      : grievance.status === 'Pending'
      ? 'bg-amber-100 text-amber-700'
      : 'bg-purple-100 text-purple-700'

  return (
    <div className="p-5 sm:p-8">

      {/* Back Button */}
      <Link
        to="/my-grievances"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:underline"
      >
        <ArrowLeft size={18} />
        Back to My Grievances
      </Link>

      {/* Page Heading */}
      <div className="mb-8 flex items-center gap-3">

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
          <ClipboardList size={25} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Grievance Details
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View grievance information and track its progress.
          </p>
        </div>

      </div>

      <div className="grid items-start gap-6 xl:grid-cols-3">

        {/* Grievance Information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <p className="text-sm font-semibold text-blue-700">
              {grievance.id}
            </p>

            <span
              className={`rounded-full px-4 py-2 text-xs font-semibold ${statusColor}`}
            >
              {grievance.status}
            </span>

          </div>

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            {grievance.subject}
          </h2>

          {/* Information Grid */}
          <div className="mt-6 grid gap-6 border-y border-slate-100 py-6 sm:grid-cols-2">

            <div className="flex items-start gap-3">
              <Tag size={20} className="text-blue-600" />

              <div>
                <p className="text-xs text-slate-500">Category</p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {grievance.category}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Building2 size={20} className="text-blue-600" />

              <div>
                <p className="text-xs text-slate-500">
                  Concerned Department
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {grievance.department || 'Not assigned'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CalendarDays size={20} className="text-blue-600" />

              <div>
                <p className="text-xs text-slate-500">
                  Submission Date
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {grievance.date}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ShieldCheck size={20} className="text-blue-600" />

              <div>
                <p className="text-xs text-slate-500">
                  Anonymous Submission Requested
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {grievance.isAnonymous ? 'Yes' : 'No'}
                </p>
              </div>
            </div>

          </div>

          {/* Description */}
          <div className="mt-6">

            <h3 className="font-semibold text-slate-800">
              Grievance Description
            </h3>

            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
              {grievance.description || 'No description available.'}
            </p>

          </div>

        </section>

        {/* Progress Tracker */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <h2 className="font-bold text-slate-800">
            Grievance Progress
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Track the current stage of your grievance.
          </p>

          <div className="mt-7">

            {statusSteps.map((step, index) => {
              const Icon = step.icon
              const isCompleted = index < currentStep
              const isCurrent = index === currentStep

              return (
                <div
                  key={step.title}
                  className="relative flex gap-4 pb-8 last:pb-0"
                >

                  {/* Connecting Line */}
                  {index !== statusSteps.length - 1 && (
                    <div
                      className={`absolute left-5 top-10 h-[calc(100%-40px)] w-0.5 ${
                        isCompleted
                          ? 'bg-green-400'
                          : 'bg-slate-200'
                      }`}
                    />
                  )}

                  {/* Status Icon */}
                  <div
                    className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                      isCompleted
                        ? 'bg-green-100 text-green-600'
                        : isCurrent
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {isCompleted
                      ? <CheckCircle2 size={20} />
                      : <Icon size={20} />}
                  </div>

                  {/* Status Information */}
                  <div className="pt-1">

                    <h3
                      className={`text-sm font-semibold ${
                        isCurrent
                          ? 'text-blue-700'
                          : isCompleted
                          ? 'text-green-700'
                          : 'text-slate-400'
                      }`}
                    >
                      {step.title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {step.description}
                    </p>

                    {isCurrent && (
                      <span className="mt-2 inline-block rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                        Current Stage
                      </span>
                    )}

                  </div>

                </div>
              )
            })}

          </div>

        </section>

      </div>

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2026 CampusCare. Smart Campus Grievance Management System.
      </footer>

    </div>
  )
}

export default GrievanceDetails
