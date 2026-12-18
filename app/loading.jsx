import { Skeleton, TopLoadingBar, WakeUpNotice } from '@/app/components/LoadingPrimitives'

export default function Loading() {
  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      <TopLoadingBar active />

      {/* Navbar Skeleton */}
      <header className="sticky top-0 z-40 bg-surface/75 backdrop-blur-md border-b border-outline/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 h-16 flex items-center justify-between gap-3">
          <Skeleton className="h-4 w-24" />
          <div className="hidden lg:flex items-center gap-5">
            <Skeleton className="h-3.5 w-16" />
            <Skeleton className="h-3.5 w-14" />
            <Skeleton className="h-3.5 w-16" />
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-7 w-14" />
          </div>
          <div className="flex lg:hidden items-center gap-2">
            <Skeleton className="h-9 w-14" />
            <Skeleton className="h-9 w-9" />
          </div>
        </div>
      </header>

      {/* Hero Skeleton */}
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-outline">
          <div className="hero-grid-bg absolute inset-0 pointer-events-none" aria-hidden="true" />
          <div className="relative max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-10 sm:py-14 md:py-20">
            <div className="mb-5 flex justify-center sm:justify-start">
              <WakeUpNotice active message="กำลังปลุกเซิร์ฟเวอร์และโหลดข้อมูลพอร์ตโฟลิโอ..." />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-12 items-center">
              <div className="order-1 lg:order-2 lg:col-span-4 flex flex-col items-center lg:items-end">
                <div className="w-44 sm:w-52 lg:w-full lg:max-w-[280px] p-1.5 rounded-[8px] border border-outline bg-surface-panel">
                  <Skeleton className="w-full aspect-[4/5] rounded-[6px]" />
                </div>
              </div>

              <div className="order-2 lg:order-1 lg:col-span-8 flex flex-col gap-4">
                <Skeleton className="h-9 sm:h-11 w-4/5" />
                <Skeleton className="h-9 sm:h-11 w-3/5" />
                <div className="space-y-2 pt-1 max-w-xl">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-11/12" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
                <div className="flex flex-wrap gap-2.5 pt-2">
                  <Skeleton className="h-10 w-32" />
                  <Skeleton className="h-10 w-24" />
                  <Skeleton className="h-10 w-24" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About & Education Cards Skeleton */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="bg-surface-panel border border-outline rounded-[8px] p-4 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between pb-3 border-b border-outline">
                  <Skeleton className="h-5 w-28" />
                  <Skeleton className="h-3.5 w-20" />
                </div>
                <div className="space-y-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
