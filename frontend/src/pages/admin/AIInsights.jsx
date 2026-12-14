import { useEffect, useState } from 'react'
import { BrainCircuit, RefreshCw, ShieldCheck, AlertTriangle } from 'lucide-react'
import { API_BASE_URL } from '../../config/api'

const API = `${API_BASE_URL}/api/ai`

export default function AIInsights() {
  const [data, setData] = useState(null)
    const [dataset, setDataset] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  const load = async () => {
    setError('')
    try {
      const token = sessionStorage.getItem('campuscare_token')
      const response = await fetch(`${API}/insights`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.message || 'Unable to load AI insights.')
      setData(result)
      const metaResponse = await fetch(`${API}/dataset-metadata`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const meta = await metaResponse.json()
      if (metaResponse.ok && meta.success) setDataset(meta)
    } catch (err) { setError(err.message) }
  }

  useEffect(() => { load() }, [])

  const verify = async (id) => {
    setBusy(id)
    try {
      const token = sessionStorage.getItem('campuscare_token')
      const response = await fetch(`${API}/verify/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ verified: true }),
      })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.message || 'Verification failed.')
      await load()
    } catch (err) { setError(err.message) } finally { setBusy('') }
  }

  const s = data?.summary || {}
  return <div className="p-5 sm:p-8">
    <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-violet-100 p-3 text-violet-700"><BrainCircuit size={25}/></div>
        <div><h1 className="text-2xl font-bold text-slate-900">AI Insights & Verification</h1>
          <p className="text-sm text-slate-500">Live AI predictions from CampusCare grievance records.</p></div>
      </div>
      <button onClick={load} className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm"><RefreshCw size={16}/> Refresh</button>
    </div>
    {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[
        ['AI analysed',s.total ?? 0],['High priority',s.high_priority ?? 0],
        ['Verified',s.verified ?? 0],['Awaiting verification',s.awaiting_verification ?? 0],
      ].map(([label,value])=><section key={label} className="rounded-xl border bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold text-slate-900">{value}</p></section>)}
    </div>
    <section className="mt-6 rounded-xl border bg-white p-5">
      <h2 className="mb-1 font-bold text-slate-900">Admin verification queue</h2>
      <p className="mb-4 text-xs text-slate-500">AI predictions are advisory. Verify only after reviewing the grievance.</p>
      {!data?.awaitingReview?.length ? <p className="py-8 text-center text-sm text-slate-500">No AI predictions awaiting verification.</p> :
        <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead><tr className="border-b text-xs text-slate-500"><th className="p-3">Grievance</th><th className="p-3">Suggested category</th><th className="p-3">Priority</th><th className="p-3">Department</th><th className="p-3">Action</th></tr></thead><tbody>
          {data.awaitingReview.map(row=><tr key={row.id} className="border-b last:border-0"><td className="p-3"><b>{row.id}</b><p className="max-w-xs truncate text-xs text-slate-500">{row.subject}</p></td><td className="p-3">{row.category || 'â€”'}</td><td className="p-3">{row.priority || 'â€”'}</td><td className="p-3">{row.department || 'â€”'}</td><td className="p-3"><button disabled={busy===row.id} onClick={()=>verify(row.id)} className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"><ShieldCheck size={14}/>{busy===row.id?'Savingâ€¦':'Verify'}</button></td></tr>)}
        </tbody></table></div>}
    </section>
    <div className="mt-6 grid gap-5 lg:grid-cols-2">
      {[['Priority distribution',data?.priorities],['AI department suggestions',data?.departments]].map(([title,rows])=><section key={title} className="rounded-xl border bg-white p-5"><h2 className="mb-3 font-bold">{title}</h2>{(rows||[]).map(row=><div key={row.name} className="mb-3"><div className="flex justify-between text-sm"><span>{row.name}</span><b>{row.value}</b></div><div className="mt-1 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-violet-500" style={{width:`${Math.min(100,(row.value/Math.max(1,s.total))*100)}%`}}/></div></div>)}</section>)}
    </div>
    <section className="mt-6 rounded-xl border bg-white p-5"><h2 className="mb-3 font-bold">Data provenance</h2><p className="mb-3 text-xs text-slate-500">Only live submitted grievances are stored in the operational database. Training dataset source labels are preserved separately in the CSV.</p>{(data?.dataSources||[]).map(row=><div key={row.source} className="flex justify-between border-b py-2 text-sm"><span>{row.source === 'live' ? 'Live grievance records' : row.source}</span><b>{row.count}</b></div>)}</section>
    <section className="mt-6 rounded-xl border bg-white p-5">
      <h2 className="mb-1 font-bold">Training dataset analytics</h2>
      <p className="text-sm font-semibold text-violet-700">{dataset?.datasetName || 'University Students Complaints Dataset'}</p>
      <p className="mb-3 text-xs text-slate-500">Public training dataset, maintained separately from live grievance records.</p>
      <div className="mb-4 text-2xl font-bold">{dataset?.totalRows ?? '—'} <span className="text-sm font-normal text-slate-500">training records</span></div>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          ['Complaint categories', dataset?.categoryCounts],
          ['Severity levels', dataset?.severityCounts],
          ['Responsible departments', dataset?.departmentCounts],
        ].map(([title, counts]) => (
          <div key={title} className="rounded-lg bg-slate-50 p-3">
            <h3 className="mb-2 text-sm font-semibold">{title}</h3>
            {Object.entries(counts || {}).map(([name, count]) => (
              <div key={name} className="flex justify-between gap-2 border-b py-2 text-xs last:border-0">
                <span>{name}</span><b>{count}</b>
              </div>
            ))}
          </div>
        ))}
      </div>
      <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">{dataset?.warning}</p>
    </section>    <section className="mt-6 rounded-xl border bg-white p-5">
      <h2 className="mb-3 font-bold">Potential duplicate matches</h2>
      {!data?.possibleDuplicateCases?.length ? <p className="text-sm text-slate-500">No possible duplicates recorded.</p> :
        data.possibleDuplicateCases.map(row=><div key={row.id} className="border-b py-3 last:border-0"><b className="text-sm">{row.id} Â· {row.subject}</b><p className="mt-1 text-xs text-slate-500">{(row.ai_duplicate_matches || []).map(match=>`${match.grievanceId} (${Math.round(match.similarity*100)}%)`).join(', ') || 'No match details'}</p></div>)}
    </section>
    <p className="mt-4 flex items-center gap-2 text-xs text-amber-700"><AlertTriangle size={14}/> AI outputs are decision-support suggestions, not automatic administrative decisions.</p>
  </div>
}

