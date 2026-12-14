export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-64 rounded-xl bg-slate-200" />
        <div className="h-4 w-96 max-w-full rounded-lg bg-slate-100" />
        <div className="grid gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-36 rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
