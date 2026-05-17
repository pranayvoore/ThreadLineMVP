export function ProductGridSkeleton() {
  return (
    <div>
      {/* Filter skeleton */}
      <div className="flex items-center justify-between mb-8">
        <div className="h-4 w-24 shimmer rounded" />
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-8 w-20 shimmer rounded" />
          ))}
        </div>
      </div>

      {/* Grid skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-product shimmer rounded" />
            <div className="space-y-1.5">
              <div className="h-4 w-3/4 shimmer rounded" />
              <div className="h-3 w-1/2 shimmer rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
