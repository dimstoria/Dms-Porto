import {Link2, MessageCircle, QrCode, Share2} from 'lucide-react';

const CHIPS = [
  {Icon: Link2, top: '6%', left: '58%', size: 'h-14 w-14', iconSize: 'h-6 w-6'},
  {Icon: MessageCircle, top: '28%', left: '82%', size: 'h-16 w-16', iconSize: 'h-7 w-7'},
  {Icon: Share2, top: '58%', left: '70%', size: 'h-12 w-12', iconSize: 'h-5 w-5'},
  {Icon: QrCode, top: '78%', left: '40%', size: 'h-14 w-14', iconSize: 'h-6 w-6'},
];

export function HeroGraphic() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-sm">
      <div className="absolute inset-0 rounded-[3rem] border border-brand-light bg-gradient-to-br from-brand-light/60 to-surface" />

      <svg
        viewBox="0 0 400 400"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M 260 20 C 380 40, 390 180, 300 320"
          fill="none"
          stroke="var(--color-brand-light)"
          strokeWidth="46"
          strokeLinecap="round"
        />
      </svg>

      {CHIPS.map(({Icon, top, left, size, iconSize}, index) => (
        <span
          key={index}
          style={{top, left}}
          className={`absolute -translate-x-1/2 -translate-y-1/2 ${size} flex items-center justify-center rounded-full bg-ink text-bg shadow-lg shadow-ink/20`}
        >
          <Icon className={iconSize} strokeWidth={2} />
        </span>
      ))}
    </div>
  );
}
