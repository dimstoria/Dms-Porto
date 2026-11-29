import type {Dispatch, RefObject, SetStateAction} from 'react';
import {motion, type MotionValue} from 'motion/react';
import {ArrowUpRight, Play} from 'lucide-react';
import {DevMediaSlotBadge} from '../DevMediaSlotBadge';
import {FilmImage} from '../FilmImage';
import {HeroAmbientAccents} from '../HeroAmbientAccents';
import {MagneticButton} from '../MagneticButton';
import type {ResolvedMedia} from '../../context/DevMediaContext';
import {STUDIO_TECHNICAL_SPECS, type FilmProject} from '../../data/portfolio';
import {CUBIC_TACTILE} from '../../lib/motion';
import type {AvatarFrameConfig} from '../../utils/devMediaStore';
import type {SectionId} from './types';

const SPEC_CARD_COLORS = [
  'bg-white',
  'bg-[#FEF9C3]',
  'bg-[#F3E8FF]',
  'bg-[#FCE7F3]',
];

interface HeroSectionProps {
  heroSectionRef: RefObject<HTMLElement | null>;
  heroScrollProgress: MotionValue<number>;
  resolvedAvatar: ResolvedMedia;
  resolvedShowreel: FilmProject;
  avatarFrame: AvatarFrameConfig;
  isDesktopMotion: boolean;
  devMode: boolean;
  scrollToSection: (sectionId: SectionId) => void;
  setActiveFilmId: Dispatch<SetStateAction<string | null>>;
}

export function HeroSection({
  heroSectionRef,
  heroScrollProgress,
  resolvedAvatar,
  resolvedShowreel,
  avatarFrame,
  isDesktopMotion,
  devMode,
  scrollToSection,
  setActiveFilmId,
}: HeroSectionProps) {
  return (
    <section
      id="top"
      ref={heroSectionRef}
      className="relative w-full max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-14 md:pt-14 md:pb-20 overflow-x-clip"
    >
      <HeroAmbientAccents
        heroScrollProgress={heroScrollProgress}
        constraintsRef={heroSectionRef}
      />

      <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
        {/* Portrait & Direct Studio Identity */}
        <div
          data-gsap="hero-avatar"
          className="inline-flex flex-col items-center gap-3"
        >
          <div
            className={`relative h-20 w-20 sm:h-24 sm:w-24 rounded-full overflow-hidden border-[3px] border-[#09090B] bg-[#FFE600] shadow-[5px_5px_0_#09090B] ${
              devMode ? 'ring-4 ring-[#7C3AED]' : ''
            }`}
          >
            {resolvedAvatar.kind === 'video' ? (
              <video
                src={resolvedAvatar.src}
                autoPlay
                loop
                muted
                playsInline
                style={{
                  transform: `scale(${avatarFrame.scale})`,
                  transformOrigin: `${avatarFrame.posX}% ${avatarFrame.posY}%`,
                }}
                className="w-full h-full object-cover contrast-105"
              />
            ) : (
              <img
                src={resolvedAvatar.src}
                alt="Dimas, Video Editor and Cinematographer"
                width={192}
                height={192}
                fetchPriority="high"
                style={{
                  transform: `scale(${avatarFrame.scale})`,
                  transformOrigin: `${avatarFrame.posX}% ${avatarFrame.posY}%`,
                }}
                className="w-full h-full object-cover contrast-105"
              />
            )}
            <DevMediaSlotBadge
              slotKey="asset:portraitAvatar"
              label="Edit"
              position="center"
              compact
            />
          </div>
          <p className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#B8FF3B] border-2 border-[#09090B] shadow-[3px_3px_0_#09090B] text-xs font-mono font-bold tracking-tight text-[#09090B]">
            Dimas · Director of Photography &amp; Editor · Jakarta
          </p>
        </div>

        {/* Oversized Syne Display Headline with Tilted Neo-Brutalist Stamp Words */}
        <h1
          aria-label="Shaping quiet rhythm and kinetic clarity in every frame."
          className="font-display text-[clamp(2.2rem,5.2vw,4.3rem)] font-extrabold tracking-[-0.03em] leading-[1.12] text-[#09090B] text-balance"
        >
          {[
            'Shaping',
            'quiet',
            'rhythm',
            'and',
            'kinetic',
            'clarity',
            'in',
            'every',
            'frame.',
          ].map((word, idx) => {
            const isYellowStamp = word === 'rhythm';
            const isPurpleStamp = word === 'frame.';
            return (
              <span
                key={`${word}-${idx}`}
                data-gsap="hero-word"
                aria-hidden="true"
                className={`inline-block mr-[0.22em] last:mr-0 ${
                  isYellowStamp
                    ? '-rotate-2 bg-[#FFE600] text-[#09090B] px-2.5 py-0.5 border-[2.5px] border-[#09090B] shadow-[4px_4px_0_#09090B] rounded-xl my-0.5'
                    : isPurpleStamp
                      ? 'rotate-2 bg-[#7C3AED] text-white px-2.5 py-0.5 border-[2.5px] border-[#09090B] shadow-[4px_4px_0_#09090B] rounded-xl my-0.5'
                      : ''
                }`}
              >
                {word}
              </span>
            );
          })}
        </h1>

        <p
          data-gsap="hero-sub"
          className="text-sm sm:text-base font-sans font-medium text-[#3F3F46] leading-[1.65] max-w-xl mx-auto"
        >
          Crafting commercial films, minimalist music videos, and tactile brand documentaries, from camera choreography on set to final color and cut.
        </p>

        {/* Dual Chunky Neo-Brutalist CTA Buttons */}
        <div
          data-gsap="hero-cta"
          className="flex flex-wrap items-center justify-center gap-3.5 pt-1"
        >
          <MagneticButton>
            <button
              type="button"
              onClick={() => setActiveFilmId(resolvedShowreel.id)}
              className="brutal-cta group inline-flex items-center gap-2 h-12 rounded-2xl px-6 text-xs sm:text-sm font-mono font-bold cursor-pointer"
            >
              <span>Watch 2026 Showreel</span>
              <ArrowUpRight
                className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={2.25}
              />
            </button>
          </MagneticButton>

          <MagneticButton strength={0.18}>
            <button
              type="button"
              onClick={() => scrollToSection('works')}
              className="brutal-button inline-flex items-center h-12 rounded-2xl bg-white px-6 text-xs sm:text-sm font-mono font-bold cursor-pointer"
            >
              Browse Works
            </button>
          </MagneticButton>
        </div>
      </div>

      {/* Bright Yellow Neo-Brutalist Bezel Enclosing Calibrated Neutral Showreel */}
      <div
        data-gsap="hero-showreel"
        className="relative mt-10 md:mt-14 max-w-4xl mx-auto"
      >
        <div
          className={`relative rounded-3xl bg-[#FFE600] border-[3px] border-[#09090B] shadow-[8px_8px_0_#09090B] p-2 sm:p-3 ${
            devMode ? 'ring-4 ring-[#7C3AED]' : ''
          }`}
        >
          <motion.button
            type="button"
            data-cursor="Watch Reel ↗"
            whileTap={{scale: 0.99}}
            transition={CUBIC_TACTILE}
            onClick={() => setActiveFilmId(resolvedShowreel.id)}
            aria-label="Play 2026 Showreel"
            className="group relative block w-full aspect-video rounded-2xl overflow-hidden bg-[#09090B] border-[2.5px] border-[#09090B] text-left cursor-pointer md:cursor-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7C3AED]"
          >
            <div className="w-full h-full transition-transform duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]">
              <div
                data-gsap="hero-showreel-media"
                className={`w-full h-full ${isDesktopMotion ? 'will-change-transform' : ''}`}
              >
                <FilmImage
                  src={resolvedShowreel.image}
                  kind={resolvedShowreel.imageKind}
                  alt="Minimalist daylight film studio set with cinema camera on slider dolly"
                  title="2026 Director Showreel"
                  priority
                />
              </div>
            </div>

            <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/88 via-[#09090B]/20 to-transparent pointer-events-none" />

            <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6 flex items-end justify-between gap-4 text-white">
              <div className="space-y-1.5">
                <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#FFE600] border-2 border-[#09090B] text-[11px] font-mono font-bold text-[#09090B] tabular-nums">
                  {['Showreel 2026', resolvedShowreel.duration, resolvedShowreel.fps]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
                <p className="text-sm sm:text-lg font-display font-extrabold tracking-tight text-white">
                  Director of Photography &amp; Lead Editor
                </p>
              </div>

              <span className="brutal-cta inline-flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-[180ms] group-hover:scale-105 shrink-0">
                <Play className="w-5 h-5 fill-current ml-0.5" strokeWidth={2.25} />
              </span>
            </div>
          </motion.button>
        </div>

        <DevMediaSlotBadge
          slotKey="asset:showreelHero"
          label="Ganti Cover & Video Reel"
          position="top-left"
        />
      </div>

      {/* Colorful Collage Studio Production Specs Grid */}
      <div className="mt-10 md:mt-14 max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-left">
        {STUDIO_TECHNICAL_SPECS.map((spec, idx) => (
          <div
            key={spec.label}
            data-gsap="hero-spec"
            className={`brutal-card rounded-2xl p-4 sm:p-5 space-y-1 ${SPEC_CARD_COLORS[idx % SPEC_CARD_COLORS.length]}`}
          >
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#52525B]">
              {spec.label}
            </p>
            <p className="text-sm font-display font-extrabold tracking-tight text-[#09090B] tabular-nums">
              {spec.value}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
