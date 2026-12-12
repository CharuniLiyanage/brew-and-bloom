
export default function MenuProductSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse overflow-hidden
        rounded-3xl border border-border bg-soft-white"
    >
      <div className="aspect-[4/3] bg-cream" />

      <div className="space-y-4 p-5">
        <div className="h-3 w-20 rounded bg-cream" />

        <div className="h-5 w-3/4 rounded bg-cream" />

        <div className="space-y-2">
          <div className="h-3 w-full rounded bg-cream" />
          <div className="h-3 w-4/5 rounded bg-cream" />
        </div>

        <div className="flex gap-2">
          <div className="h-6 w-24 rounded-full bg-cream" />
          <div className="h-6 w-20 rounded-full bg-cream" />
        </div>

        <div className="border-t border-border pt-4">
          <div className="h-6 w-28 rounded bg-cream" />
        </div>

        <div className="h-10 w-full rounded-full bg-cream" />
      </div>
    </div>
  );
}
