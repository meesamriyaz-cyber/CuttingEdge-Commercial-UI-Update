export default function ServiceCardSkeleton() {
  return (
    <div className="flex flex-col justify-between rounded-2xl bg-white p-7 ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10 sm:p-8">
      <div>
        <div className="flex items-center justify-between gap-4">
          <div className="shimmer-skeleton h-4 w-24 rounded-md" />
          <div className="shimmer-skeleton h-4 w-20 rounded-md" />
        </div>
        <div className="shimmer-skeleton mt-5 h-7 w-2/3 rounded-md" />
        <div className="shimmer-skeleton mt-3 h-4 w-full rounded-md" />
        <div className="shimmer-skeleton mt-2 h-4 w-4/5 rounded-md" />
        <div className="shimmer-skeleton mt-5 h-3 w-3/5 rounded-md" />
      </div>
      <div className="mt-8 flex items-center justify-between border-t border-slate-900/10 pt-5 dark:border-white/10">
        <div className="shimmer-skeleton h-4 w-24 rounded-md" />
        <div className="shimmer-skeleton h-9 w-28 rounded-full" />
      </div>
    </div>
  );
}
