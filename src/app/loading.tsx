export default function Loading() {
  return (
    <div className="px-4 py-5 space-y-4 animate-pulse">
      <div className="h-36 rounded-2xl bg-slate-200" />
      <div className="h-5 w-44 rounded-lg bg-slate-200" />
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-2xl border border-slate-200 bg-white"
          />
        ))}
      </div>
    </div>
  );
}
