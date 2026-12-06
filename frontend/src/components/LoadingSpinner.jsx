export default function LoadingSpinner({ text = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-orangeLight border-t-brand-orange" />
      <p className="mt-3 text-sm font-medium text-zinc-500">{text}</p>
    </div>
  );
}

export function CardSkeletonGrid({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse overflow-hidden rounded-2xl border border-zinc-100 bg-white"
        >
          <div className="h-44 bg-zinc-200" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-3/4 rounded bg-zinc-200" />
            <div className="h-3 w-1/2 rounded bg-zinc-100" />
            <div className="h-8 w-full rounded-xl bg-zinc-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
