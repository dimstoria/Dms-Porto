import type {Dispatch, SetStateAction} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ChevronDown} from 'lucide-react';
import {CLIENT_TESTIMONIALS, STUDIO_FAQ} from '../../data/portfolio';
import {CUBIC_EASE, MOTION_DURATIONS} from '../../lib/motion';

interface TestimonialsFaqSectionProps {
  expandedFaqId: string;
  setExpandedFaqId: Dispatch<SetStateAction<string>>;
}

export function TestimonialsFaqSection({
  expandedFaqId,
  setExpandedFaqId,
}: TestimonialsFaqSectionProps) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 md:pb-24 space-y-12 md:space-y-16">
      <div className="flex items-center gap-3 pt-4">
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#B8FF3B] border-2 border-[#09090B] shadow-[3px_3px_0_#09090B] text-xs font-mono font-bold uppercase tracking-wider text-[#09090B] shrink-0">
          05. Client Proof &amp; Studio FAQ
        </span>
        <div className="h-[2.5px] flex-1 bg-[#09090B]" />
      </div>

      {/* Client Testimonials Collage Grid */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-[clamp(1.65rem,2.9vw,2.45rem)] font-extrabold tracking-tight leading-[1.08] text-[#09090B] text-balance">
              Trusted by directors, labels, and design houses.
            </h2>
          </div>
          <p className="text-xs font-mono font-bold text-[#52525B]">
            Selected client feedback · Commercial &amp; Music Video
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {CLIENT_TESTIMONIALS.map((item, idx) => {
            const cardBg = ['bg-white', 'bg-[#FEF9C3]', 'bg-[#F3E8FF]'][idx % 3];
            return (
              <blockquote
                key={item.id}
                className={`brutal-card ${cardBg} rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6`}
              >
                <p className="text-sm sm:text-[15px] font-sans font-medium text-[#09090B] leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer className="pt-4 border-t-2 border-[#09090B] space-y-1">
                  <p className="text-sm font-display font-extrabold text-[#09090B]">
                    {item.author}
                  </p>
                  <p className="text-xs font-sans font-medium text-[#3F3F46]">
                    {item.role} · {item.organization}
                  </p>
                  <p className="text-[11px] font-mono font-bold text-[#7C3AED] pt-1">
                    {item.projectRef}
                  </p>
                </footer>
              </blockquote>
            );
          })}
        </div>
      </div>

      {/* Studio FAQ Accordion */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-14 items-start pt-4">
        <div className="md:col-span-5 space-y-3">
          <h3 className="font-display text-[clamp(1.5rem,2.6vw,2rem)] font-extrabold tracking-tight leading-[1.1] text-[#09090B] text-balance">
            Workflow, turnaround, and remote delivery.
          </h3>
          <p className="text-sm font-sans text-[#3F3F46] leading-relaxed max-w-[40ch]">
            Practical details on how shoots, remote assemblies, and DaVinci Resolve passes are scheduled.
          </p>
          <span className="inline-block px-3 py-1 rounded-full bg-[#FFE600] border-2 border-[#09090B] text-xs font-mono font-bold text-[#09090B]">
            Booking Window · Jakarta &amp; Worldwide Remote
          </span>
        </div>

        <div className="md:col-span-7 brutal-card-elevated rounded-3xl bg-white divide-y-[2.5px] divide-[#09090B] px-5 sm:px-6">
          {STUDIO_FAQ.map((faq) => {
            const isOpen = expandedFaqId === faq.id;
            return (
              <div key={faq.id} className="py-1">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedFaqId(isOpen ? '' : faq.id)}
                  className="w-full flex items-center justify-between gap-4 min-h-[54px] py-3 text-left cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]"
                >
                  <span className="text-sm sm:text-base font-display font-extrabold tracking-tight text-[#09090B]">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#09090B] transition-transform duration-[240ms] shrink-0 ${
                      isOpen ? 'rotate-180 text-[#7C3AED]' : ''
                    }`}
                    strokeWidth={2.25}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{opacity: 0, y: -4}}
                      animate={{opacity: 1, y: 0}}
                      exit={{opacity: 0, y: -4}}
                      transition={{duration: MOTION_DURATIONS.standard, ease: CUBIC_EASE}}
                      className="pb-4 space-y-2"
                    >
                      <p className="text-sm font-sans text-[#3F3F46] leading-relaxed">
                        {faq.answer}
                      </p>
                      <p className="text-[11px] font-mono font-bold text-[#7C3AED]">
                        {faq.detail}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
