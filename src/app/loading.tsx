export default function PublicLoading() {
  return (
    <div className="min-h-dvh w-full bg-white" aria-busy="true" aria-label="Loading page">
      {/* Top Bar & Header Skeleton */}
      <div className="h-9 w-full bg-[#07566A]" />
      <div className="w-full border-b border-[#DCEAE8] bg-white py-4">
        <div className="mx-auto flex w-full max-w-[1920px] items-center justify-between px-[clamp(1rem,3vw,4rem)]">
          <div className="h-10 w-48 animate-pulse rounded-lg bg-[#F3FAF9]" />
          <div className="hidden h-10 w-96 animate-pulse rounded-lg bg-[#F3FAF9] lg:block" />
        </div>
      </div>

      {/* Hero / Content Skeleton */}
      <div className="mx-auto w-full max-w-[1920px] space-y-10 px-[clamp(1rem,3vw,4rem)] py-12 lg:py-16">
        <div className="max-w-2xl space-y-4">
          <div className="h-12 w-3/4 animate-pulse rounded-lg bg-[#F3FAF9]" />
          <div className="h-5 w-full animate-pulse rounded-lg bg-[#F3FAF9]/75" />
          <div className="h-5 w-2/3 animate-pulse rounded-lg bg-[#F3FAF9]/75" />
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-48 animate-pulse rounded-xl border border-[#DCEAE8] bg-[#F3FAF9]/60"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
