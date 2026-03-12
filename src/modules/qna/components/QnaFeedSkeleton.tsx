export function QnaFeedSkeleton() {
  return (
    <div>
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="flex items-start gap-3 border-b border-border/60 px-4 py-4 last:border-b-0 md:px-5"
        >
          <div className="h-10 w-10 shrink-0 rounded-full bg-muted" />
          <div className="min-w-0 flex-1 space-y-3 pt-1">
            <div className="flex items-center gap-2">
              <div className="h-3.5 w-24 rounded-full bg-muted" />
              <div className="h-3.5 w-10 rounded-full bg-muted/80" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-full rounded-full bg-muted/80" />
              <div className="h-4 w-4/5 rounded-full bg-muted/70" />
            </div>
            <div className="flex gap-4">
              <div className="h-3.5 w-14 rounded-full bg-muted/70" />
              <div className="h-3.5 w-16 rounded-full bg-muted/70" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
