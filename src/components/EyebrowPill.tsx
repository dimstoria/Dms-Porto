interface EyebrowPillProps {
  label: string;
  className?: string;
}

export function EyebrowPill({label, className = ''}: EyebrowPillProps) {
  return (
    <div className={`eyebrow-badge justify-center ${className}`.trim()}>
      <span className="eyebrow-line max-sm:hidden" aria-hidden="true" />
      <span className="eyebrow-dot" aria-hidden="true" />
      <span className="eyebrow-pill">{label}</span>
      <span className="eyebrow-dot" aria-hidden="true" />
      <span className="eyebrow-line-right max-sm:hidden" aria-hidden="true" />
    </div>
  );
}
