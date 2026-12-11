import {Link2, MessageCircle, QrCode, Share2} from 'lucide-react';

// Positions computed along the SVG arc path below (cubic Bézier,
// t = 0.1 / 0.4 / 0.65 / 0.9) so each chip sits centered on the band
// instead of floating near it.
const CHIPS = [
  {Icon: Link2, top: '7%', left: '73%', size: 'h-[4.5rem] w-[4.5rem]', iconSize: 'h-7 w-7'},
  {Icon: MessageCircle, top: '24%', left: '88%', size: 'h-[5.5rem] w-[5.5rem]', iconSize: 'h-8 w-8'},
  {Icon: Share2, top: '45%', left: '89%', size: 'h-16 w-16', iconSize: 'h-6 w-6'},
  {Icon: QrCode, top: '70%', left: '81%', size: 'h-[4.75rem] w-[4.75rem]', iconSize: 'h-7 w-7'},
];

export function HeroGraphic() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-sm">
      <div className="absolute inset-0 rounded-[3rem] border border-brand-light bg-gradient-to-br from-brand-light/50 via-surface to-surface" />

      {/* Subtle dot texture for depth, bottom-left quadrant */}
      <div
        aria-hidden="true"
        className="absolute bottom-8 left-8 h-28 w-28 opacity-[0.15]"
        style={{
          backgroundImage: 'radial-gradient(var(--color-ink) 1.5px, transparent 1.5px)',
          backgroundSize: '14px 14px',
        }}
      />

      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="arc-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-brand-light)" />
            <stop offset="100%" stopColor="var(--color-accent-light)" />
          </linearGradient>
        </defs>
        <path
          d="M 260 20 C 380 40, 390 180, 300 320"
          fill="none"
          stroke="url(#arc-gradient)"
          strokeWidth="44"
          strokeLinecap="round"
        />
      </svg>

      {CHIPS.map(({Icon, top, left, size, iconSize}, index) => (
        <span
          key={index}
          style={{top, left}}
          className={`absolute -translate-x-1/2 -translate-y-1/2 ${size} flex items-center justify-center rounded-full bg-ink text-bg shadow-xl shadow-ink/25 ring-4 ring-surface`}
        >
          <Icon className={iconSize} strokeWidth={2} />
        </span>
      ))}
    </div>
  );
}
