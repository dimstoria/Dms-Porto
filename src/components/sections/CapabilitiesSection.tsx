import type {Dispatch, SetStateAction} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowUpRight, Camera, ChevronDown, Scissors, SlidersHorizontal} from 'lucide-react';
import {CAPABILITIES} from '../../data/portfolio';
import {CUBIC_EASE, CUBIC_TACTILE, MOTION_DURATIONS} from '../../lib/motion';

const CAPABILITY_ICONS = [Camera, Scissors, SlidersHorizontal];

interface CapabilitiesSectionProps {
  expandedCapIndex: string;
  setExpandedCapIndex: Dispatch<SetStateAction<string>>;
  handleSelectCapabilityScope: (capIndex: string) => void;
}

export function CapabilitiesSection({
  expandedCapIndex,
  setExpandedCapIndex,
  handleSelectCapabilityScope,
}: CapabilitiesSectionProps) {
  return (
    <section
      id="capabilities"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-24 space-y-8 md:space-y-12"
    >
      <div data-gsap="cap-head" className="flex items-center gap-3 pt-4">
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FFE600] border-2 border-[#09090B] shadow-[3px_3px_0_#09090B] text-xs font-mono font-bold uppercase tracking-wider text-[#09090B] shrink-0">
          04. Studio Practice · Capabilities
        </span>
        <div className="h-[2.5px] flex-1 bg-[#09090B]" />
      </div>

      {/* Mobile Accordion */}
      <div className="md:hidden space-y-4">
        <h2
          data-gsap="cap-head"
          className="font-display text-[clamp(1.75rem,4vw,2.1rem)] font-extrabold tracking-tight leading-[1.1] text-[#09090B]"
        >
          From camera package on set to final color and cut.
        </h2>

        <div className="brutal-card-elevated divide-y-[2.5px] divide-[#09090B] rounded-2xl bg-white px-4">
          {CAPABILITIES.map((cap) => {
            const isOpen = expandedCapIndex === cap.index;
            return (
              <div key={cap.index} data-gsap="cap-row" className="py-1">
                <motion.button
                  type="button"
                  aria-expanded={isOpen}
                  whileTap={{scale: 0.99}}
                  transition={CUBIC_TACTILE}
                  onClick={() => setExpandedCapIndex(isOpen ? '' : cap.index)}
                  className="w-full flex items-center justify-between gap-4 min-h-[54px] py-2 text-left rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="text-xs font-mono font-bold text-[#7C3AED] tabular-nums">
                      {cap.index}.
                    </span>
                    <span className="text-base font-display font-extrabold tracking-tight text-[#09090B]">
                      {cap.title}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#09090B] transition-transform duration-[240ms] shrink-0 ${
                      isOpen ? 'rotate-180 text-[#7C3AED]' : ''
                    }`}
                    strokeWidth={2.25}
                  />
                </motion.button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{opacity: 0, y: -4}}
                      animate={{opacity: 1, y: 0}}
                      exit={{opacity: 0, y: -4}}
                      transition={{duration: MOTION_DURATIONS.standard, ease: CUBIC_EASE}}
                      className="pb-4 pl-7 space-y-3"
                    >
                      <p className="text-sm font-sans text-[#3F3F46] leading-relaxed">
                        {cap.description}
                      </p>
                      <p className="text-[11px] font-mono font-bold text-[#7C3AED]">
                        {cap.deliverables}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleSelectCapabilityScope(cap.index)}
                        className="brutal-cta inline-flex items-center gap-1.5 min-h-[44px] rounded-xl px-5 text-xs font-mono font-bold cursor-pointer"
                      >
                        <span>Book this discipline</span>
                        <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.25} />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* Desktop 2-Zone Asymmetric Practice Ledger */}
      <div className="hidden md:grid md:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="md:col-span-5 md:sticky md:top-28">
          <div
            data-gsap="cap-sticky"
            className="rounded-3xl bg-[#7C3AED] text-white border-[3px] border-[#09090B] shadow-[8px_8px_0_#09090B] p-7 space-y-4"
          >
            <span className="inline-block px-3 py-1 rounded-full bg-[#FFE600] border-2 border-[#09090B] text-xs font-mono font-bold text-[#09090B]">
              Unified Studio Pipeline
            </span>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.5rem)] font-extrabold tracking-tight leading-[1.08] text-white">
              From camera package on set to final color and cut.
            </h2>
            <p className="text-sm sm:text-base font-sans text-white/90 leading-[1.65] max-w-[42ch]">
              Every production runs on a single unified pipeline so pacing, natural light, and color temperature stay cohesive through delivery.
            </p>
          </div>
        </div>

        <div className="md:col-span-7 space-y-4">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = CAPABILITY_ICONS[idx] ?? Camera;
            const rowBg = ['bg-white', 'bg-[#FEF9C3]', 'bg-[#FCE7F3]'][idx % 3];
            return (
              <div
                key={cap.index}
                data-gsap="cap-row"
                className={`brutal-card ${rowBg} rounded-2xl p-6 flex flex-col gap-3.5`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFE600] border-2 border-[#09090B] shadow-[3px_3px_0_#09090B] text-[#09090B] shrink-0">
                      <Icon className="w-4 h-4" strokeWidth={2.25} />
                    </span>
                    <div>
                      <span className="block text-[11px] font-mono font-bold text-[#7C3AED] tabular-nums">
                        Discipline {cap.index}
                      </span>
                      <h3 className="text-lg font-display font-extrabold tracking-tight text-[#09090B]">
                        {cap.title}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectCapabilityScope(cap.index)}
                    className="brutal-button group inline-flex items-center gap-1.5 min-h-[38px] rounded-xl bg-white px-4 text-xs font-mono font-bold cursor-pointer shrink-0"
                  >
                    <span>Select Scope</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 text-[#7C3AED] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={2.25}
                    />
                  </button>
                </div>

                <p className="text-sm font-sans text-[#3F3F46] leading-relaxed max-w-[60ch]">
                  {cap.description}
                </p>
                <p className="text-[11px] font-mono font-bold text-[#09090B] pt-3 border-t-2 border-[#09090B]">
                  {cap.deliverables}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
