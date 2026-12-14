
import { useEffect, useState } from 'react'
import {
  BrainCircuit,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react'
import { API_BASE_URL } from '../../config/api'

const API = `${API_BASE_URL}/api/ai`

const PRIORITY_ORDER = ['Urgent', 'High', 'Medium', 'Low']

function DistributionCard({ title, counts, total, description }) {
  const rows = Object.entries(counts || {})
  const maxValue = Math.max(1, ...rows.map(([, count]) => Number(count)))

  return (
    <section className="rounded-xl border bg-white p-5 shadow-sm">
      <h2 className="mb-1 font-bold text-slate-900">{title}</h2>
      {description && (
        <p className="mb-4 text-xs text-slate-500">{description}</p>
      )}

      {rows.length === 0 ? (
        <p className="py-4 text-sm text-slate-500">
          Statistics are not available.
        </p>
      ) : (
        rows.map(([name, count]) => (
          <div key={name} className="mb-4 last:mb-0">
            <div className="flex justify-between gap-3 text-sm">
              <span>{name}</span>
              <b>{count}</b>
            </div>
            <div className="mt-2 h-2 rounded-full bg-slate-100">
              <div
                className="h-2 rounded-full bg-violet-500"
                style={{
                  width: `${(Number(count) / maxValue) * 100}%`,
                }}
              />
            </div>
            {total > 0 && (
              <p className="mt-1 text-right text-xs text-slate-400">
                {((Number(count) / total) * 100).toFixed(1)}%
              </p>
            )}
          </div>
        ))
      )}
    </section>
  )
}

export default function AIInsights() {
  const [data, setData] = useState(null)
  const [dataset, setDataset] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [loading, setLoading] = useState(false)

  const load = async () => {
    setError('')
    setLoading(true)

    const token = sessionStorage.getItem('campuscare_token')
    const headers = { Authorization: `Bearer ${token}` }

    const [insightsResult, metadataResult] = await Promise.allSettled([
      fetch(`${API}/insights`, { headers }).then(async response => {
        const result = await response.json()
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Unable to load AI insights.')
        }
        return result
      }),
      fetch(`${API}/dataset-metadata`, { headers }).then(async response => {
        const result = await response.json()
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Unable to load dataset metadata.')
        }
        return result
      }),
    ])

    if (insightsResult.status === 'fulfilled') {
      setData(insightsResult.value)
    } else {
      setError(insightsResult.reason?.message || 'Unable to load live insights.')
    }

    if (metadataResult.status === 'fulfilled') {
      setDataset(metadataResult.value)
    } else {
      setError(previous =>
        previous || metadataResult.reason?.message || 'Unable to load dataset.'
      )
    }

    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const verify = async (id) => {
    setBusy(id)

    try {
      const token = sessionStorage.getItem('campuscare_token')
      const response = await fetch(
        `${API}/verify/${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ verified: true }),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Verification failed.')
      }

      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  const summary = data?.summary || {}
  const severity = dataset?.severityCounts || {}
  const departments = dataset?.departmentCounts || {}
  const categories = dataset?.categoryCounts || {}

  const liveRecords = (data?.dataSources || []).find(
    row => row.source === 'live'
  )?.count ?? summary.total ?? 0

  const priorityCounts = Object.fromEntries(
    PRIORITY_ORDER.map(name => [name, Number(severity[name] || 0)])
  )

  const sourceCounts = dataset?.sourceCounts || {}

  return (
    <div className="p-5 sm:p-8">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-100 p-3 text-violet-700">
            <BrainCircuit size={25} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              AI Insights & Verification
            </h1>
            <p className="text-sm text-slate-500">
              Training dataset analytics and live grievance verification.
            </p>
          </div>
        </div>

        <button
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* OVERVIEW */}
      <h2 className="mb-3 font-bold text-slate-900">AI & Dataset Overview</h2>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[
          ['Training records', dataset?.totalRows ?? 0],
          ['Urgent severity', priorityCounts.Urgent],
          ['High severity', priorityCounts.High],
          ['Live AI analysed', summary.total ?? 0],
          ['Verified grievances', summary.verified ?? 0],
          ['Awaiting verification', summary.awaiting_verification ?? 0],
        ].map(([label, value]) => (
          <section
            key={label}
            className="rounded-xl border bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {value}
            </p>
          </section>
        ))}
      </div>

      {/* PRIORITY AND DEPARTMENT */}
      <h2 className="mb-3 mt-7 font-bold text-slate-900">
        Training Dataset Distributions
      </h2>

      <div className="grid gap-5 lg:grid-cols-2">
        <DistributionCard
          title="Priority / Severity Distribution"
          counts={priorityCounts}
          total={dataset?.totalRows || 0}
          description="All four severity levels from the training CSV."
        />

        <DistributionCard
          title="Department Distribution"
          counts={departments}
          total={dataset?.totalRows || 0}
          description="Records grouped by responsible department."
        />
      </div>

      {/* VERIFICATION QUEUE */}
      <section className="mt-6 rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-1 font-bold text-slate-900">
          Admin Verification Queue
        </h2>
        <p className="mb-4 text-xs text-slate-500">
          Live grievances only. Training CSV records are not verification cases.
        </p>

        {!data?.awaitingReview?.length ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No AI predictions awaiting verification. Pending records: 0
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b text-xs text-slate-500">
                  <th className="p-3">Grievance</th>
                  <th className="p-3">Suggested category</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {data.awaitingReview.map(row => (
                  <tr key={row.id} className="border-b last:border-0">
                    <td className="p-3">
                      <b>{row.id}</b>
                      <p className="max-w-xs truncate text-xs text-slate-500">
                        {row.subject}
                      </p>
                    </td>
                    <td className="p-3">{row.category || '—'}</td>
                    <td className="p-3">{row.priority || '—'}</td>
                    <td className="p-3">{row.department || '—'}</td>
                    <td className="p-3">
                      <button
                        disabled={busy === row.id}
                        onClick={() => verify(row.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                      >
                        <ShieldCheck size={14} />
                        {busy === row.id ? 'Saving...' : 'Verify'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* CATEGORY DISTRIBUTION */}
      <div className="mt-6">
        <DistributionCard
          title="Complaint Category Distribution"
          counts={categories}
          total={dataset?.totalRows || 0}
          description="Academic, Administrative, Finance, Infrastructure and Technical complaints."
        />
      </div>

      {/* TRAINING DATASET */}
      <section className="mt-6 rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-1 font-bold text-slate-900">
          Training Dataset Analytics
        </h2>

        <p className="text-sm font-semibold text-violet-700">
          {dataset?.datasetName || 'University Students Complaints Dataset'}
        </p>

        <p className="mb-4 text-xs text-slate-500">
          Public training dataset, maintained separately from live grievance records.
        </p>

        <div className="mb-4 text-3xl font-bold">
          {dataset?.totalRows ?? 0}
          <span className="text-sm font-normal text-slate-500">
            {' '}training records
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            ['Complaint Categories', categories],
            ['Severity Levels', priorityCounts],
            ['Responsible Departments', departments],
          ].map(([title, counts]) => (
            <div key={title} className="rounded-lg bg-slate-50 p-3">
              <h3 className="mb-2 text-sm font-semibold">{title}</h3>
              {Object.entries(counts).map(([name, count]) => (
                <div
                  key={name}
                  className="flex justify-between gap-2 border-b py-2 text-xs last:border-0"
                >
                  <span>{name}</span>
                  <b>{count}</b>
                </div>
              ))}
              {Object.keys(counts).length === 0 && (
                <p className="text-xs text-slate-500">Data unavailable.</p>
              )}
            </div>
          ))}
        </div>

        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
          {dataset?.warning || 'Public dataset; real-world provenance has not been independently verified.'}
        </p>
      </section>

      {/* DATA PROVENANCE */}
      <section className="mt-6 rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-2 font-bold">Data Provenance</h2>
        <p className="mb-3 text-xs text-slate-500">
          Training data and live operational grievance records are reported separately.
        </p>

        <div className="flex justify-between border-b py-3 text-sm">
          <span>Live grievance records</span>
          <b>{liveRecords}</b>
        </div>

        {Object.entries(sourceCounts).map(([source, count]) => (
          <div
            key={source}
            className="flex justify-between border-b py-3 text-sm"
          >
            <span>Training source: {source}</span>
            <b>{count}</b>
          </div>
        ))}

        {Object.keys(sourceCounts).length === 0 && (
          <p className="py-2 text-xs text-slate-500">
            Training source information unavailable.
          </p>
        )}
      </section>

      {/* DUPLICATES */}
      <section className="mt-6 rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-3 font-bold">Potential Duplicate Matches</h2>

        {!data?.possibleDuplicateCases?.length ? (
          <p className="text-sm text-slate-500">
            No possible duplicates recorded. Count: 0
          </p>
        ) : (
          data.possibleDuplicateCases.map(row => (
            <div key={row.id} className="border-b py-3 last:border-0">
              <b className="text-sm">{row.id} · {row.subject}</b>
              <p className="mt-1 text-xs text-slate-500">
                {(row.ai_duplicate_matches || [])
                  .map(match =>
                    `${match.grievanceId} (${Math.round(match.similarity * 100)}%)`
                  )
                  .join(', ') || 'No match details'}
              </p>
            </div>
          ))
        )}
      </section>

      <p className="mt-4 flex items-center gap-2 text-xs text-amber-700">
        <AlertTriangle size={14} />
        AI outputs are decision-support suggestions, not automatic administrative decisions.
      </p>
    </div>
  )
}
