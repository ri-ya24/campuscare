
<div className="mt-6 grid gap-5 lg:grid-cols-2">
  {[
    ['Priority distribution', dataset?.severityCounts],
    ['Department distribution', dataset?.departmentCounts],
  ].map(([title, counts]) => {
    const rows = Object.entries(counts || {})
    const maxValue = Math.max(1, ...rows.map(([, count]) => Number(count)))

    return (
      <section key={title} className="rounded-xl border bg-white p-5">
        <h2 className="mb-1 font-bold">{title}</h2>

        <p className="mb-4 text-xs text-slate-500">
          Training dataset · {dataset?.totalRows ?? 0} records
        </p>

        {rows.length === 0 ? (
          <p className="text-sm text-slate-500">
            Dataset statistics are not available.
          </p>
        ) : (
          rows.map(([name, count]) => (
            <div key={name} className="mb-4">
              <div className="flex justify-between text-sm">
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
            </div>
          ))
        )}
      </section>
    )
  })}
</div>
