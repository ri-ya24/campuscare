
import { ArrowUpRight } from 'lucide-react'

function StatCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
          <Icon size={22} />
        </div>
        <ArrowUpRight size={19} className="text-slate-300" />
      </div>

      <h3 className="mt-5 text-3xl font-bold text-slate-900">{value}</h3>
      <p className="mt-1 text-sm font-semibold text-slate-700">{title}</p>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  )
}

export default StatCard
