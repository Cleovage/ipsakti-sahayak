export default function Loading() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:py-14" aria-busy="true" aria-label="Loading">
      {/* ——— Brand skeleton ——— */}
      <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="shimmer size-9 rounded-xl opacity-70" />
            <div className="shimmer h-6 w-32 rounded-full opacity-60" />
          </div>
          <div className="shimmer h-9 w-72 rounded-lg opacity-70" />
          <div className="shimmer h-4 w-full max-w-md rounded-md opacity-50" />
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <div className="shimmer h-7 w-44 rounded-full opacity-60" />
          <div className="shimmer h-7 w-36 rounded-full opacity-50" />
        </div>
      </div>

      {/* ——— Ask console skeleton ——— */}
      <div className="glass rounded-2xl p-4 sm:p-5">
        <div className="space-y-2.5">
          <div className="shimmer h-4 w-2/3 rounded-md opacity-70" />
          <div className="shimmer h-4 w-5/6 rounded-md opacity-50" />
        </div>
        <div className="mt-3 flex items-center gap-2">
          <div className="shimmer h-9 w-24 rounded-xl opacity-60" />
          <div className="shimmer h-9 w-24 rounded-xl opacity-60" />
          <div className="shimmer ml-auto h-9 w-28 rounded-xl opacity-70" />
        </div>
      </div>

      {/* ——— Answer skeleton ——— */}
      <div className="glass-deep mt-7 rounded-2xl p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="shimmer h-3.5 w-40 rounded-md opacity-60" />
          <div className="shimmer h-3.5 w-32 rounded-md opacity-50" />
        </div>
        <div className="space-y-3">
          <div className="shimmer h-4 w-2/3 rounded-md opacity-70" />
          <div className="shimmer h-4 w-full rounded-md opacity-70" />
          <div className="shimmer h-4 w-5/6 rounded-md opacity-70" />
          <div className="shimmer h-20 w-full rounded-xl opacity-40" />
        </div>
      </div>
    </main>
  );
}
