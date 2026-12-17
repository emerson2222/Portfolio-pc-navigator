export default function PublicLoading() {
  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16" aria-label="Loading page" role="status">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl space-y-4 text-center">
          <div className="mx-auto h-3 w-24 animate-pulse rounded-full bg-blue-100" />
          <div className="mx-auto h-10 w-64 animate-pulse rounded-xl bg-slate-200" />
          <div className="mx-auto h-4 w-full max-w-md animate-pulse rounded-full bg-slate-200" />
        </div>
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map(item => (
            <div key={item} className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="aspect-[4/3] animate-pulse bg-slate-100" />
              <div className="space-y-3 p-5"><div className="h-4 w-2/3 animate-pulse rounded-full bg-slate-200" /><div className="h-3 w-full animate-pulse rounded-full bg-slate-100" /><div className="h-3 w-1/2 animate-pulse rounded-full bg-slate-100" /></div>
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">Loading page content…</span>
    </div>
  )
}
