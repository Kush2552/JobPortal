export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white p-6 rounded-xl border border-slate-200 animate-pulse space-y-3"
        >
          <div className="h-5 w-1/3 bg-slate-200 rounded" />
          <div className="h-4 w-1/4 bg-slate-100 rounded" />
          <div className="flex gap-2 pt-2">
            <div className="h-6 w-16 bg-slate-100 rounded-full" />
            <div className="h-6 w-20 bg-slate-100 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}