export default function SettingsLoading() {
  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <div className="h-8 w-32 rounded-md bg-accent animate-pulse" />
        <div className="mt-2 h-4 w-52 rounded-md bg-accent animate-pulse" />
      </div>
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <div className="h-5 w-36 rounded-md bg-accent animate-pulse" />
        <div className="h-10 w-40 rounded-md bg-accent animate-pulse" />
      </div>
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <div className="h-5 w-28 rounded-md bg-accent animate-pulse" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-20 rounded-lg bg-accent animate-pulse" />
          <div className="h-20 rounded-lg bg-accent animate-pulse" />
        </div>
      </div>
    </div>
  );
}
