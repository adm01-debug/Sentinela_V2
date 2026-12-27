import { Skeleton } from "@/components/Skeleton";

export const DashboardSkeleton = () => (
  <div className="animate-in fade-in space-y-6 duration-300">
    <Skeleton height={80} className="rounded-xl" />
    <div className="space-y-2">
      <Skeleton width={200} height={32} />
      <Skeleton width={320} height={16} />
    </div>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-card animate-in fade-in slide-in-from-bottom-2 fill-mode-both space-y-3 rounded-xl border p-5"
          style={{ animationDelay: `${i * 100}ms`, animationDuration: "400ms" }}
        >
          <div className="flex items-center justify-between">
            <Skeleton width={100} height={14} />
            <Skeleton width={36} height={36} className="rounded-lg" />
          </div>
          <Skeleton width={80} height={28} />
          <Skeleton width={140} height={12} />
        </div>
      ))}
    </div>
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-7">
      <div
        className="bg-card animate-in fade-in slide-in-from-bottom-2 fill-mode-both space-y-3 rounded-xl border p-5 lg:col-span-4"
        style={{ animationDelay: "400ms", animationDuration: "400ms" }}
      >
        <Skeleton width={180} height={16} />
        <Skeleton height={240} className="rounded-lg" />
      </div>
      <div
        className="bg-card animate-in fade-in slide-in-from-bottom-2 fill-mode-both space-y-3 rounded-xl border p-5 lg:col-span-3"
        style={{ animationDelay: "500ms", animationDuration: "400ms" }}
      >
        <Skeleton width={140} height={16} />
        <div className="flex h-[240px] items-center justify-center">
          <Skeleton width={180} height={180} className="rounded-full" />
        </div>
      </div>
    </div>
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="bg-card animate-in fade-in slide-in-from-bottom-2 fill-mode-both space-y-3 rounded-xl border p-5 lg:col-span-4"
          style={{ animationDelay: `${600 + i * 80}ms`, animationDuration: "400ms" }}
        >
          <Skeleton width={160} height={16} />
          <Skeleton height={180} className="rounded-lg" />
        </div>
      ))}
    </div>
  </div>
);
