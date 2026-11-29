import type {Dispatch, SetStateAction} from 'react';
import {motion, type MotionValue} from 'motion/react';
import {Code2, Play} from 'lucide-react';
import dmsPortoLogo from '../../assets/dms-porto-logo.png';
import type {AccessRole} from '../../context/DevMediaContext';
import type {FilmProject} from '../../data/portfolio';
import {CUBIC_EASE, CUBIC_TACTILE, MOTION_DURATIONS} from '../../lib/motion';
import type {SectionId} from './types';

interface SiteHeaderProps {
  heroRevealed: boolean;
  accessRole: AccessRole;
  devMode: boolean;
  toggleDevMode: () => void;
  activeTab: 'portfolio' | 'the-agent';
  activeSection: SectionId;
  scrollToSection: (sectionId: SectionId) => void;
  openTheAgentTab: () => void;
  resolvedShowreel: FilmProject;
  setActiveFilmId: Dispatch<SetStateAction<string | null>>;
  scrollYProgress: MotionValue<number>;
}

export function SiteHeader({
  heroRevealed,
  accessRole,
  devMode,
  toggleDevMode,
  activeTab,
  activeSection,
  scrollToSection,
  openTheAgentTab,
  resolvedShowreel,
  setActiveFilmId,
  scrollYProgress,
}: SiteHeaderProps) {
  return (
    <motion.header
      initial={{opacity: 0, y: -10}}
      animate={heroRevealed ? {opacity: 1, y: 0} : {opacity: 0, y: -10}}
      transition={{duration: MOTION_DURATIONS.choreo, delay: 0.04, ease: CUBIC_EASE}}
      className="sticky top-3 z-30 px-3 sm:px-6 pt-[env(safe-area-inset-top)] pointer-events-none"
    >
      <div className="pointer-events-auto relative max-w-6xl mx-auto px-3 sm:px-5 h-14 md:h-16 rounded-2xl bg-[#FFFDF5] border-[2.5px] border-[#09090B] shadow-[5px_5px_0_#09090B] overflow-hidden flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => scrollToSection('top')}
            aria-label="Back to top"
            className="inline-flex items-center shrink-0 min-h-[44px] px-1 -ml-1 rounded-xl select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]"
          >
            <img
              src={dmsPortoLogo}
              alt="dms porto"
              width={471}
              height={253}
              draggable={false}
              className="h-5 sm:h-6 md:h-7 w-auto object-contain"
            />
          </button>

          {accessRole === 'developer' && (
            <button
              type="button"
              onClick={toggleDevMode}
              aria-pressed={devMode}
              title="Open Dev Mode Media Studio (Ctrl+Shift+D)"
              className={`hidden sm:inline-flex items-center gap-1.5 h-8 rounded-xl px-3.5 text-xs font-mono font-bold cursor-pointer shrink-0 whitespace-nowrap ${
                devMode ? 'brutal-cta' : 'brutal-button bg-white'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Dev Mode</span>
            </button>
          )}
        </div>

        {/* Desktop Single-Line Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1.5 text-xs font-mono font-bold text-[#09090B]"
        >
          {(
            [
              {id: 'works', label: 'Works'},
              {id: 'color-grade', label: 'Color Grade'},
              {id: 'timeline', label: 'Timeline'},
              {id: 'capabilities', label: 'Services'},
              {id: 'contact', label: 'Contact'},
            ] as Array<{id: SectionId; label: string}>
          ).map((item) => {
            const isActive = activeTab === 'portfolio' && activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`px-3 py-1.5 rounded-xl border-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] ${
                  isActive
                    ? 'bg-[#FFE600] border-[#09090B] shadow-[2px_2px_0_#09090B] text-[#09090B]'
                    : 'border-transparent hover:bg-[#FEF9C3] hover:border-[#09090B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={openTheAgentTab}
            className={`ml-1.5 inline-flex items-center gap-1.5 h-9 rounded-xl px-4 text-xs font-mono font-bold whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'the-agent'
                ? 'brutal-cta-pink'
                : 'brutal-cta-purple'
            }`}
          >
            <span>The Agent</span>
          </button>
        </nav>

        {/* Mobile Quick Actions (>=44px touch targets) */}
        <div className="md:hidden flex items-center gap-1.5 shrink-0">
          <motion.button
            type="button"
            whileTap={{scale: 0.95}}
            transition={CUBIC_TACTILE}
            onClick={() =>
              activeTab === 'the-agent' ? scrollToSection('top') : openTheAgentTab()
            }
            className={`inline-flex items-center h-10 sm:h-11 rounded-xl px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-mono font-bold whitespace-nowrap shrink-0 ${
              activeTab === 'the-agent' ? 'brutal-cta-pink' : 'brutal-cta-purple'
            }`}
          >
            <span>{activeTab === 'the-agent' ? 'Works' : 'Agent'}</span>
          </motion.button>
          {accessRole === 'developer' && (
            <motion.button
              type="button"
              whileTap={{scale: 0.95}}
              transition={CUBIC_TACTILE}
              onClick={toggleDevMode}
              aria-pressed={devMode}
              className={`inline-flex items-center gap-1 h-10 sm:h-11 rounded-xl px-2.5 sm:px-3 text-[11px] sm:text-xs font-mono font-bold whitespace-nowrap shrink-0 ${
                devMode ? 'brutal-cta' : 'brutal-button bg-white'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Dev</span>
            </motion.button>
          )}
          <motion.button
            type="button"
            whileTap={{scale: 0.95}}
            transition={CUBIC_TACTILE}
            onClick={() => setActiveFilmId(resolvedShowreel.id)}
            className="brutal-cta inline-flex items-center gap-1 sm:gap-1.5 h-10 sm:h-11 rounded-xl px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-mono font-bold whitespace-nowrap shrink-0"
          >
            <Play className="w-3 h-3 fill-current" strokeWidth={2} />
            <span>Reel</span>
          </motion.button>
        </div>

        <motion.div
          aria-hidden="true"
          style={{scaleX: scrollYProgress}}
          className="pointer-events-none absolute bottom-0 inset-x-0 h-[3px] origin-left bg-[#7C3AED]"
        />
      </div>
    </motion.header>
  );
}
