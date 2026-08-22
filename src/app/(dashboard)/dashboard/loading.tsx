export default function DashboardLoading() {
  return (
    <div className="min-h-full space-y-6" aria-label="Loading dashboard" role="status">
      <div className="flex items-center justify-between gap-4"><div className="space-y-3"><div className="h-7 w-48 animate-pulse rounded-lg bg-slate-200" /><div className="h-4 w-72 max-w-[70vw] animate-pulse rounded-full bg-slate-100" /></div><div className="hidden h-10 w-32 animate-pulse rounded-xl bg-slate-100 sm:block" /></div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">{[0, 1, 2, 3, 4].map(item => <div key={item} className="h-32 animate-pulse rounded-2xl bg-white shadow-sm ring-1 ring-slate-100" />)}</div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2"><div className="h-72 animate-pulse rounded-2xl bg-white shadow-sm ring-1 ring-slate-100" /><div className="h-72 animate-pulse rounded-2xl bg-white shadow-sm ring-1 ring-slate-100" /></div>
      <span className="sr-only">Loading dashboard content…</span>
    </div>
  )
}
