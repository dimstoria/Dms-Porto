interface EyebrowPillProps {
  label: string;
}

export function EyebrowPill({label}: EyebrowPillProps) {
  return (
    <div className="inline-flex items-center gap-3">
      <span className="h-1.5 w-1.5 rounded-full bg-accent/70" aria-hidden="true" />
      <span className="rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
        {label}
      </span>
      <span className="h-1.5 w-1.5 rounded-full bg-accent/70" aria-hidden="true" />
    </div>
  );
}
