export function SkeletonCard() {
  return (
    <div className="flex flex-col gap-1.5" aria-hidden="true">
      <div className="w-full aspect-[3/4] bg-stone-100 animate-pulse rounded-sm" />
      <div className="h-1.5 w-8 bg-stone-100 animate-pulse rounded" />
      <div className="h-2.5 w-full bg-stone-100 animate-pulse rounded" />
      <div className="h-2.5 w-10 bg-stone-100 animate-pulse rounded" />
    </div>
  );
}
