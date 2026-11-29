import type {Dispatch, SetStateAction} from 'react';
import {AnimatePresence, LayoutGroup, motion, type MotionValue} from 'motion/react';
import {Film, Play} from 'lucide-react';
import {DevMediaSlotBadge} from '../DevMediaSlotBadge';
import {FilmImage} from '../FilmImage';
import {HorizontalScrollFade} from '../HorizontalScrollFade';
import type {FilmCategory, FilmProject} from '../../data/portfolio';
import {
  CUBIC_EASE,
  CUBIC_EMPHASIS,
  CUBIC_INDICATOR,
  CUBIC_TACTILE,
  MOTION_DURATIONS,
} from '../../lib/motion';

const CATEGORIES: FilmCategory[] = ['All', 'Commercial', 'Music Video', 'Documentary', 'Color & Edit'];

const WORK_CARD_COLORS = [
  'bg-white',
  'bg-[#FEF9C3]',
  'bg-[#F3E8FF]',
  'bg-[#FCE7F3]',
  'bg-[#ECFCCB]',
];

interface WorksSectionProps {
  filteredFilms: FilmProject[];
  selectedCategory: FilmCategory;
  setSelectedCategory: Dispatch<SetStateAction<FilmCategory>>;
  setActiveFilmId: Dispatch<SetStateAction<string | null>>;
  thumbnailKineticScale: MotionValue<number>;
  isDesktopMotion: boolean;
  devMode: boolean;
}

export function WorksSection({
  filteredFilms,
  selectedCategory,
  setSelectedCategory,
  setActiveFilmId,
  thumbnailKineticScale,
  isDesktopMotion,
  devMode,
}: WorksSectionProps) {
  return (
    <section
      id="works"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-20 space-y-6 md:space-y-10"
    >
      <div data-gsap="works-head" className="flex items-center gap-3 pt-4">
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FF4D8D] border-2 border-[#09090B] shadow-[3px_3px_0_#09090B] text-xs font-mono font-bold uppercase tracking-wider text-[#09090B] shrink-0">
          01. Selected Works · Filmography
        </span>
        <div className="h-[2.5px] flex-1 bg-[#09090B]" />
      </div>

      <div
        data-gsap="works-head"
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6"
      >
        <div className="space-y-2 max-w-xl">
          <h2 className="font-display text-[clamp(1.75rem,3.2vw,2.6rem)] font-extrabold tracking-tight leading-[1.06] text-[#09090B]">
            Filmography &amp; Cutdowns
          </h2>
          <p className="text-[clamp(0.875rem,1.05vw,1rem)] font-sans text-[#3F3F46] leading-[1.6] max-w-[52ch]">
            Tap any film card to open the full viewer, playable cut, and camera notes.
          </p>
        </div>

        <HorizontalScrollFade className="max-w-full self-start md:self-auto">
          <div
            role="tablist"
            aria-label="Filter films by category"
            className="brutal-card inline-flex items-center gap-1.5 p-1.5 rounded-2xl w-max bg-white"
          >
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <motion.button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  whileTap={{scale: 0.95}}
                  transition={CUBIC_TACTILE}
                  onClick={() => setSelectedCategory(category)}
                  className={`relative px-4 min-h-[44px] md:min-h-[36px] text-xs font-mono font-bold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] ${
                    isActive ? 'text-[#09090B]' : 'text-[#3F3F46] hover:bg-[#FEF9C3]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-category-tab"
                      transition={CUBIC_INDICATOR}
                      className="absolute inset-0 rounded-xl bg-[#FFE600] border-2 border-[#09090B] shadow-[2px_2px_0_#09090B]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </motion.button>
              );
            })}
          </div>
        </HorizontalScrollFade>
      </div>

      {/* Mobile Tap Rows */}
      <div className="brutal-card-elevated relative md:hidden divide-y-[2.5px] divide-[#09090B] rounded-2xl overflow-hidden bg-white">
        <AnimatePresence mode="popLayout" initial={false}>
          {filteredFilms.map((film, idx) => (
            <motion.div
              key={film.id}
              layout="position"
              initial={{opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, scale: 0.98}}
              transition={{
                duration: MOTION_DURATIONS.standard,
                delay: idx * 0.035,
                ease: CUBIC_EASE,
              }}
              className="relative"
            >
              <motion.button
                type="button"
                whileTap={{scale: 0.985}}
                transition={CUBIC_TACTILE}
                onClick={() => setActiveFilmId(film.id)}
                className="w-full flex items-center gap-3.5 p-3.5 text-left active:bg-[#FEF9C3] transition-colors min-h-[88px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#7C3AED]"
              >
                <div className="relative w-28 aspect-[16/10] rounded-xl overflow-hidden bg-[#09090B] border-2 border-[#09090B] shrink-0">
                  <FilmImage
                    src={film.image}
                    kind={film.imageKind}
                    alt={film.title}
                    title={film.title}
                    compactFallback
                  />
                  <span className="absolute right-1.5 bottom-1.5 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#FFE600] border border-[#09090B] text-[#09090B]">
                    <Play className="w-2.5 h-2.5 fill-current ml-0.5" strokeWidth={2} />
                  </span>
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-[10px] font-mono font-bold text-[#7C3AED] tabular-nums truncate">
                    {[film.category, film.aspect, film.duration].filter(Boolean).join(' · ')}
                  </p>
                  <h3 className="text-sm font-display font-extrabold tracking-tight text-[#09090B] truncate">
                    {film.title}
                  </h3>
                  <p className="text-xs font-sans font-medium text-[#3F3F46] truncate">
                    {film.client}
                  </p>
                </div>
              </motion.button>

              <DevMediaSlotBadge
                slotKey={`film:${film.id}:cover`}
                label="Edit"
                position="top-left"
                compact
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Desktop Expressive Collage Bento Grid */}
      <LayoutGroup id="desktop-film-grid">
        <motion.div
          layout
          transition={{layout: {duration: MOTION_DURATIONS.macro, ease: CUBIC_EASE}}}
          className="relative hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {filteredFilms.map((film, idx) => {
              const isFeaturedSpan = selectedCategory === 'All' && idx === 0;
              const cardColor = WORK_CARD_COLORS[idx % WORK_CARD_COLORS.length];
              const staggerDelay = Math.min(idx, 6) * 0.055;
              const layoutTransition = {
                duration: MOTION_DURATIONS.choreo,
                delay: staggerDelay,
                ease: CUBIC_EMPHASIS,
              };

              return (
                <motion.article
                  key={film.id}
                  id={`work-${film.id}`}
                  data-gsap="work-card"
                  layout
                  initial={{opacity: 0, y: 18, scale: 0.965}}
                  animate={{opacity: 1, y: 0, scale: 1}}
                  exit={{
                    opacity: 0,
                    scale: 0.95,
                    y: 10,
                    transition: {duration: MOTION_DURATIONS.micro, ease: CUBIC_EASE},
                  }}
                  transition={{
                    layout: layoutTransition,
                    opacity: {
                      duration: MOTION_DURATIONS.standard,
                      delay: staggerDelay * 0.8,
                      ease: CUBIC_EASE,
                    },
                    y: {duration: MOTION_DURATIONS.macro, delay: staggerDelay, ease: CUBIC_EASE},
                    scale: {
                      duration: MOTION_DURATIONS.macro,
                      delay: staggerDelay,
                      ease: CUBIC_EASE,
                    },
                  }}
                  className={`relative ${isFeaturedSpan ? 'md:col-span-2' : ''}`}
                >
                  <motion.button
                    type="button"
                    data-cursor="Watch Film ↗"
                    whileHover={{y: -4, x: -2}}
                    whileTap={{scale: 0.985}}
                    transition={CUBIC_TACTILE}
                    onClick={() => setActiveFilmId(film.id)}
                    className={`brutal-card ${cardColor} group w-full text-left rounded-3xl overflow-hidden hover:shadow-[8px_8px_0_#09090B] transition-shadow duration-200 cursor-pointer md:cursor-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7C3AED] ${
                      devMode ? 'ring-4 ring-[#7C3AED]' : ''
                    }`}
                  >
                    {/* Calibrated Neutral Dark Media Slot */}
                    <motion.div
                      layout
                      transition={{layout: layoutTransition}}
                      className={`relative w-full overflow-hidden bg-[#09090B] border-b-[2.5px] border-[#09090B] ${
                        isFeaturedSpan ? 'aspect-[16/9]' : 'aspect-[4/3]'
                      }`}
                    >
                      <motion.div
                        style={
                          !isDesktopMotion
                            ? undefined
                            : {scale: thumbnailKineticScale}
                        }
                        className={`w-full h-full ${isDesktopMotion ? 'will-change-transform' : ''}`}
                      >
                        <FilmImage
                          src={film.image}
                          kind={film.imageKind}
                          alt={`${film.title} for ${film.client}`}
                          title={film.title}
                          className="transition-transform duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                        />
                      </motion.div>

                      {/* Yellow Corner Viewfinder Reticles */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-3.5 opacity-0 scale-[0.97] group-hover:opacity-100 group-hover:scale-100 transition-[opacity,transform] duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                      >
                        <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#FFE600]" />
                        <span className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#FFE600]" />
                        <span className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#FFE600]" />
                        <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#FFE600]" />
                      </div>

                      <span className="pointer-events-none absolute top-3.5 right-3.5 text-[10px] font-mono font-bold text-[#09090B] bg-white border-2 border-[#09090B] shadow-[2px_2px_0_#09090B] rounded-lg px-2.5 py-0.5 tabular-nums">
                        {film.aspect}
                      </span>

                      <span className="brutal-cta absolute right-4 bottom-4 inline-flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-[180ms] group-hover:scale-105">
                        <Play className="w-4 h-4 fill-current ml-0.5" strokeWidth={2.25} />
                      </span>
                    </motion.div>

                    <motion.div
                      layout="position"
                      transition={{layout: layoutTransition}}
                      className="p-6 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-3 text-xs font-mono font-bold tabular-nums">
                        <span className="text-[#52525B] truncate">
                          {[film.category, film.client].filter(Boolean).join(' · ')}
                        </span>
                        <span className="text-[#7C3AED] shrink-0">
                          {[film.duration, film.fps].filter(Boolean).join(' · ')}
                        </span>
                      </div>

                      <h3 className="font-display text-xl font-extrabold tracking-tight text-[#09090B] group-hover:text-[#7C3AED] transition-colors">
                        {film.title}
                      </h3>

                      <p className="text-sm font-sans text-[#3F3F46] leading-relaxed line-clamp-2">
                        {film.summary}
                      </p>

                      <div className="pt-3 border-t-2 border-[#09090B] flex items-center justify-between gap-3 text-[11px] font-mono font-bold text-[#3F3F46]">
                        <span className="truncate">{film.cameraSpec}</span>
                        <span className="shrink-0 tabular-nums text-[#09090B]">{film.year}</span>
                      </div>
                    </motion.div>
                  </motion.button>

                  <DevMediaSlotBadge
                    slotKey={`film:${film.id}:cover`}
                    label="Ganti Media & Video"
                    position="top-left"
                  />
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>
    </section>
  );
}
