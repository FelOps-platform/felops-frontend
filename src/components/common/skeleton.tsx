type SkeletonTone = "light" | "dark";

const toneClasses: Record<SkeletonTone, string> = {
  light: "bg-neutral-200/70",
  dark: "bg-neutral-900/60",
};

export function Skeleton({
  className = "",
  tone = "light",
}: {
  className?: string;
  tone?: SkeletonTone;
}) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl ${toneClasses[tone]} ${className}`}
    />
  );
}

export function TableSkeleton({
  rows = 4,
  showFilter = false,
}: {
  rows?: number;
  showFilter?: boolean;
}) {
  return (
    <div aria-label="Loading table" className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <Skeleton tone="dark" className="h-10 w-full max-w-sm" />
        {showFilter ? (
          <Skeleton tone="dark" className="h-10 w-36 shrink-0" />
        ) : null}
      </div>

      <div className="space-y-2 rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: rows }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
        ))}
      </div>
    </div>
  );
}

export function ListPageSkeleton({ showFilter = false }: { showFilter?: boolean }) {
  return (
    <div aria-label="Loading page" className="space-y-6 max-w-6xl">
      <div className="space-y-3 border-b border-secondary-50/10 pb-6">
        <Skeleton tone="dark" className="h-9 w-48" />
        <Skeleton tone="dark" className="h-4 w-full max-w-md" />
      </div>

      <TableSkeleton showFilter={showFilter} />
    </div>
  );
}

export function CardListSkeleton({ rows = 2 }: { rows?: number }) {
  return (
    <div aria-label="Loading list" className="space-y-3">
      <Skeleton className="h-10 w-full max-w-md" />
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-24 w-full" />
      ))}
    </div>
  );
}

export function WizardPageSkeleton({
  orientation = "vertical",
}: {
  orientation?: "vertical" | "horizontal";
}) {
  const formSkeleton = (
    <div className="space-y-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-6 sm:p-8">
      <Skeleton className="h-8 w-1/3" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="ml-auto h-10 w-32" />
    </div>
  );

  return (
    <div
      aria-label="Loading wizard"
      className="max-w-6xl mx-auto p-4 space-y-6"
    >
      <div className="flex items-center gap-3.5 pb-5">
        <Skeleton tone="dark" className="h-10 w-10 shrink-0" />
        <div className="space-y-2">
          <Skeleton tone="dark" className="h-7 w-56 max-w-full" />
          <Skeleton tone="dark" className="h-4 w-40 max-w-full" />
        </div>
      </div>

      {orientation === "vertical" ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="hidden space-y-3 lg:col-span-4 lg:block">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} tone="dark" className="h-14 w-full" />
            ))}
          </div>
          <div className="lg:col-span-8">{formSkeleton}</div>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center justify-center gap-3">
            <Skeleton tone="dark" className="h-7 w-7 shrink-0" />
            <Skeleton tone="dark" className="h-0.5 flex-1" />
            <Skeleton tone="dark" className="h-7 w-7 shrink-0" />
            <Skeleton tone="dark" className="h-0.5 flex-1" />
            <Skeleton tone="dark" className="h-7 w-7 shrink-0" />
          </div>
          {formSkeleton}
        </div>
      )}
    </div>
  );
}
