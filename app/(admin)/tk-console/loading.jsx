import { Skeleton, TopLoadingBar, WakeUpNotice } from '@/app/components/LoadingPrimitives'

export default function AdminLoading() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <TopLoadingBar active />

      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-outline">
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-6 w-52" />
          <Skeleton className="h-3.5 w-72 max-w-full" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-20" />
        </div>
      </div>

      <WakeUpNotice active message="กำลังเชื่อมต่อฐานข้อมูลและโหลดหน้าจัดการ..." />

      {/* Cards Skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-surface-panel border border-outline rounded-[8px] p-4 space-y-3"
          >
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-14" />
            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </div>

      {/* Panel Skeleton */}
      <div className="bg-surface-panel border border-outline rounded-[8px] p-4 sm:p-6 space-y-4">
        <Skeleton className="h-5 w-44" />
        <div className="space-y-3 pt-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-5/6" />
        </div>
      </div>
    </div>
  )
}
