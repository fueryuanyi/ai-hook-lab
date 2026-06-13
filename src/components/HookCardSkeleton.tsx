export default function HookCardSkeleton({ index }: { index: number }) {
  return (
    <div
      className="card p-5"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Top row */}
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-5 rounded-md skeleton-shimmer" />
        <div className="w-10 h-10 rounded-full skeleton-shimmer" />
      </div>

      {/* Text */}
      <div className="space-y-2.5 mb-5">
        <div className="h-4 rounded skeleton-shimmer w-full" />
        <div className="h-4 rounded skeleton-shimmer w-3/4" />
      </div>

      {/* Bottom row */}
      <div className="flex items-center justify-between">
        <div className="w-20 h-6 rounded-full skeleton-shimmer" />
        <div className="w-8 h-8 rounded-lg skeleton-shimmer" />
      </div>
    </div>
  );
}
