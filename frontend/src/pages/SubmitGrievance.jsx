
import { useState, useContext, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { API_BASE_URL } from '../config/api'

import {
  FilePlus2,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  KeyRound,
  AlertTriangle,
  LoaderCircle,
  AlertCircle,
  Sparkles,
  BrainCircuit,
} from 'lucide-react'

import { GrievanceContext } from '../context/GrievanceContext'

const initialForm = {
  subject: '',
  category: '',
  department: '',
  description: '',
  isAnonymous: false,
}

const AI_API_URL = `${API_BASE_URL}/api/ai/predict`

function SubmitGrievance() {
  const { addGrievance } = useContext(GrievanceContext)

  const [formData, setFormData] = useState(initialForm)
  const [submittedGrievance, setSubmittedGrievance] = useState(null)
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // AI states
  const [aiLoading, setAiLoading] = useState(false)
  const [aiPrediction, setAiPrediction] = useState(null)
  const [aiError, setAiError] = useState('')

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: type === 'checkbox' ? checked : value,
    }))

    if (name === 'description') {
      setAiPrediction(null)
      setAiError('')
    }
  }

  // Get AI prediction
  const handleAIPrediction = async () => {
    const description = formData.description.trim()

    if (description.length < 10) {
      setAiError('Please enter at least 10 characters to get AI suggestions.')
      return
    }

    setAiLoading(true)
    setAiError('')
    setAiPrediction(null)

    try {
      const response = await fetch(AI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ description }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Unable to generate AI suggestions.'
        )
      }

      setAiPrediction(result)
    } catch (err) {
      setAiError(
        err.message || 'AI service is unavailable. Please try again.'
      )
    } finally {
      setAiLoading(false)
    }
  }

  // Live AI suggestions: debounce typing to avoid sending a request per keystroke.
  useEffect(() => {
    const text = formData.description.trim()
    if (text.length < 35 || submittedGrievance) return
    const timer = setTimeout(() => { handleAIPrediction() }, 700)
    return () => clearTimeout(timer)
  }, [formData.description])

  // Apply suggested department
  const applyAISuggestion = () => {
    if (!aiPrediction?.suggestedDepartment) return

    setFormData((previousData) => ({
      ...previousData,
      department: aiPrediction.suggestedDepartment,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (loading) return

    setError('')
    setLoading(true)

    try {
      const result = await addGrievance({
        ...formData,
        subject: formData.subject.trim(),
        description: formData.description.trim(),
      })

      if (!result?.success) {
        throw new Error(result?.message || 'Unable to submit grievance.')
      }

      setSubmittedGrievance({
        ...result.grievance,
        trackingPin: result.trackingPin,
      })

      setFormData(initialForm)
      setAiPrediction(null)
      setAiError('')
      setCopied(false)
      setCopyError('')
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const copyCredentials = async () => {
    if (!submittedGrievance) return

    const credentials =
      `Grievance ID: ${submittedGrievance.id}` +
      (submittedGrievance.trackingPin
        ? `\nTracking PIN: ${submittedGrievance.trackingPin}`
        : '')

    try {
      await navigator.clipboard.writeText(credentials)
      setCopied(true)
      setCopyError('')
    } catch {
      setCopyError('Unable to copy. Please save the credentials manually.')
    }
  }

  const handleReset = () => {
    setFormData(initialForm)
    setSubmittedGrievance(null)
    setCopied(false)
    setCopyError('')
    setError('')
    setAiPrediction(null)
    setAiError('')
  }

  const inputClass =
    'mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  return (
    <div className="p-5 sm:p-8">

      {/* Page Header */}
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
          <FilePlus2 size={25} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Submit Grievance
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Report campus-related issues and concerns.
          </p>
        </div>
      </div>

      {/* Submission Success */}
      {submittedGrievance && (
        <section className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-6">

          <div className="flex items-start gap-3">
            <CheckCircle2 size={28} className="shrink-0 text-green-600" />

            <div>
              <h2 className="font-bold text-green-800">
                {submittedGrievance.isAnonymous
                  ? 'Anonymous Grievance Submitted Successfully!'
                  : 'Grievance Submitted Successfully!'}
              </h2>

              <p className="mt-1 text-sm text-green-700">
                Your grievance has been recorded and is awaiting review.
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-green-200 bg-white p-5">

            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <p className="text-xs font-medium text-slate-500">
                  Grievance ID
                </p>

                <p className="mt-2 break-all text-lg font-bold text-blue-700">
                  {submittedGrievance.id}
                </p>
              </div>

              {submittedGrievance.isAnonymous && (
                <div>
                  <div className="flex items-center gap-2 text-slate-500">
                    <KeyRound size={15} />
                    <p className="text-xs font-medium">
                      Private Tracking PIN
                    </p>
                  </div>

                  <p className="mt-2 text-2xl font-bold tracking-widest text-slate-800">
                    {submittedGrievance.trackingPin}
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs font-medium text-slate-500">
                  Current Status
                </p>

                <span className="mt-2 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                  {submittedGrievance.status}
                </span>
              </div>

            </div>

            <button
              type="button"
              onClick={copyCredentials}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800"
            >
              {copied ? <Check size={17} /> : <Copy size={17} />}

              {copied
                ? 'Copied Successfully'
                : submittedGrievance.isAnonymous
                ? 'Copy Credentials'
                : 'Copy Grievance ID'}
            </button>

            {copyError && (
              <p role="alert" className="mt-2 text-xs text-red-600">
                {copyError}
              </p>
            )}

          </div>

          {submittedGrievance.isAnonymous && (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <AlertTriangle size={20} className="shrink-0 text-amber-600" />

              <div>
                <p className="text-sm font-semibold text-amber-800">
                  Keep your tracking credentials safe
                </p>

                <p className="mt-1 text-xs leading-5 text-amber-700">
                  Save your grievance ID and tracking PIN before leaving
                  this page. Both are required for anonymous tracking.
                </p>
              </div>
            </div>
          )}

          <Link
            to="/my-grievances"
            className="mt-4 inline-block text-sm font-semibold text-blue-700 hover:underline"
          >
            View My Grievances
          </Link>

        </section>
      )}

      {/* Grievance Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >

        <h2 className="font-bold text-slate-800">
          Grievance Information
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Please provide the necessary details about your issue.
        </p>

        {/* Subject */}
        <div className="mt-6">
          <label htmlFor="subject" className="text-sm font-semibold text-slate-700">
            Grievance Title *
          </label>

          <input
            id="subject"
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            placeholder="Enter a short title for your grievance"
            maxLength={150}
            required
            className={inputClass}
          />
        </div>

        {/* Category and Department */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2">

          <div>
            <label htmlFor="category" className="text-sm font-semibold text-slate-700">
              Category *
            </label>

            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className={inputClass}
            >
              <option value="">Select Category</option>
              <option value="Electrical">Electrical</option>
              <option value="Maintenance">Maintenance</option>
              <option value="IT / Network">IT / Network</option>
              <option value="Sanitation">Sanitation</option>
              <option value="Library">Library</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label htmlFor="department" className="text-sm font-semibold text-slate-700">
              Concerned Department *
            </label>

            <select
              id="department"
              name="department"
              value={formData.department}
              onChange={handleChange}
              required
              className={inputClass}
            >
              <option value="">Select Department</option>
              <option value="Administration">Administration</option>
              <option value="IT Department">IT Department</option>
              <option value="Maintenance Department">Maintenance Department</option>
              <option value="Library Department">Library Department</option>
              <option value="Student Welfare">Student Welfare</option>
            </select>
          </div>

        </div>

        {/* Description */}
        <div className="mt-6">
          <label htmlFor="description" className="text-sm font-semibold text-slate-700">
            Grievance Description *
          </label>

          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your issue in detail..."
            rows={6}
            maxLength={2000}
            required
            className={`${inputClass} resize-y`}
          />

          <p className="mt-1 text-right text-xs text-slate-400">
            {formData.description.length}/2000 characters
          </p>
        </div>

        {/* AI Recommendation Section */}
        <div className="mt-5 rounded-xl border border-indigo-200 bg-indigo-50 p-5">

          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
              <BrainCircuit size={23} />
            </div>

            <div className="flex-1">
              <h3 className="flex items-center gap-2 font-bold text-indigo-900">
                CampusCare AI Assistant
                <Sparkles size={16} />
              </h3>

              <p className="mt-1 text-xs leading-5 text-indigo-700">
                AI analyses your grievance description and recommends
                the appropriate department and priority level.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAIPrediction}
            disabled={aiLoading || formData.description.trim().length < 10}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {aiLoading ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Sparkles size={17} />
            )}

            {aiLoading ? 'Analyzing Grievance...' : 'Get AI Suggestions'}
          </button>

          {/* AI Error */}
          {aiError && (
            <div role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={18} className="shrink-0" />
              {aiError}
            </div>
          )}

          {/* AI Results */}
          {aiPrediction && (
            <div className="mt-5 rounded-xl border border-indigo-200 bg-white p-4">

              <div className="flex items-center gap-2">
                <CheckCircle2 size={19} className="text-green-600" />

                <h4 className="font-bold text-slate-800">
                  AI Analysis Completed
                </h4>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">

                <div className="rounded-lg bg-blue-50 p-4">
                  <p className="text-xs font-medium text-slate-500">
                    Suggested Department
                  </p>

                  <p className="mt-2 font-bold text-blue-800">
                    {aiPrediction.suggestedDepartment}
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    Confidence: {(
                      Number(aiPrediction.departmentConfidence) * 100
                    ).toFixed(1)}%
                  </p>
                </div>

                <div className="rounded-lg bg-amber-50 p-4">
                  <p className="text-xs font-medium text-slate-500">
                    Suggested Priority
                  </p>

                  <p className="mt-2 font-bold text-amber-800">
                    {aiPrediction.priority}
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    Confidence: {(
                      Number(aiPrediction.priorityConfidence) * 100
                    ).toFixed(1)}%
                  </p>
                </div>

              </div>

              <button
                type="button"
                onClick={applyAISuggestion}
                disabled={
                  !aiPrediction.suggestedDepartment ||
                  aiPrediction.suggestedDepartment === formData.department
                }
                className="mt-4 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Apply Suggested Department
              </button>

              <p className="mt-3 text-xs leading-5 text-slate-500">
                {aiPrediction.note ||
                  'AI suggestions are advisory. Please verify the department and priority before submission.'}
              </p>

            </div>
          )}

        </div>

        {/* Anonymous Submission */}
        <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-5">

          <div className="flex items-start gap-3">
            <ShieldCheck size={24} className="shrink-0 text-blue-700" />

            <div className="flex-1">
              <h3 className="text-sm font-bold text-blue-800">
                Anonymous Submission
              </h3>

              <p className="mt-1 text-xs leading-5 text-blue-700">
                Your identity will not be linked to an anonymous grievance
                record. A private tracking PIN will be generated for you.
              </p>

              <label className="mt-4 flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  name="isAnonymous"
                  checked={formData.isAnonymous}
                  onChange={handleChange}
                  className="h-4 w-4 accent-blue-700"
                />

                <span className="text-sm font-medium text-slate-700">
                  Submit this grievance anonymously
                </span>
              </label>
            </div>
          </div>

        </div>

        {/* Submission Error */}
        {error && (
          <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            {error}
          </div>
        )}

        {/* Buttons */}
        <div className="mt-7 flex flex-wrap gap-3">

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? <LoaderCircle size={18} className="animate-spin" />
              : <FilePlus2 size={18} />}

            {loading ? 'Submitting...' : 'Submit Grievance'}
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={loading}
            className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            Reset Form
          </button>

        </div>

      </form>

      <footer className="mt-8 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2026 CampusCare. Smart Campus Grievance Management System.
      </footer>

    </div>
  )
}

export default SubmitGrievance