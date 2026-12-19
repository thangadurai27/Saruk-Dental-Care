export default function AdminLoading() {
  return (
    <div
      className="flex min-h-screen w-full overflow-x-hidden bg-[#F7F9FA]"
      aria-busy="true"
      aria-label="Loading admin panel"
    >
      {/* Sidebar skeleton (compact on tablet, expanded on desktop) */}
      <div className="hidden w-[76px] shrink-0 bg-[#075B6B] p-3 md:block lg:w-[250px] lg:p-4">
        <div className="flex items-center justify-center gap-3 px-1 py-1.5 lg:justify-start">
          <div className="h-9 w-9 shrink-0 animate-pulse rounded-lg bg-white/15" />
          <div className="hidden space-y-1.5 lg:block">
            <div className="h-3.5 w-28 animate-pulse rounded bg-white/15" />
            <div className="h-2.5 w-16 animate-pulse rounded bg-white/10" />
          </div>
        </div>
        <div className="mt-8 space-y-2">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div
              key={i}
              className="mx-auto h-[44px] w-[44px] animate-pulse rounded-lg bg-white/10 lg:w-full"
            />
          ))}
        </div>
      </div>

      {/* Main skeleton */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="h-[76px] border-b border-[#E2E8F0] bg-white px-6 py-4">
          <div className="h-6 w-40 animate-pulse rounded-md bg-[#E2E8F0]" />
          <div className="mt-1.5 h-3.5 w-64 animate-pulse rounded bg-[#F1F5F9]" />
        </div>
        <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {[1, 2, 3, 4, 5].map((card) => (
              <div
                key={card}
                className="h-[76px] animate-pulse rounded-xl border border-[#E2E8F0] bg-white"
              />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="h-72 animate-pulse rounded-xl border border-[#E2E8F0] bg-white xl:col-span-8" />
            <div className="h-72 animate-pulse rounded-xl border border-[#E2E8F0] bg-white xl:col-span-4" />
          </div>
        </div>
      </div>
    </div>
  );
}
