import type {Dispatch, FormEvent, SetStateAction} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Clapperboard,
  Copy,
  ExternalLink,
  Handshake,
  Mail,
} from 'lucide-react';
import {toast} from 'sonner';
import {MagneticButton} from '../MagneticButton';
import dmsPortoLogo from '../../assets/dms-porto-logo.png';
import {
  PROJECT_SCOPES,
  STUDIO_EMAIL,
  STUDIO_SOCIALS,
  type FilmProject,
} from '../../data/portfolio';
import {CUBIC_MICRO, CUBIC_TACTILE} from '../../lib/motion';
import type {SectionId} from './types';

export interface SubmittedBrief {
  id?: string;
  savedOnServer?: boolean;
  name: string;
  email: string;
  scope: string;
  notes: string;
  mailtoHref: string;
  summaryText: string;
}

export type BriefFormErrors = {
  name?: string;
  email?: string;
  notes?: string;
};

interface ContactSectionProps {
  formName: string;
  setFormName: Dispatch<SetStateAction<string>>;
  formEmail: string;
  setFormEmail: Dispatch<SetStateAction<string>>;
  formScope: string;
  setFormScope: Dispatch<SetStateAction<string>>;
  formNotes: string;
  setFormNotes: Dispatch<SetStateAction<string>>;
  formErrors: BriefFormErrors;
  setFormErrors: Dispatch<SetStateAction<BriefFormErrors>>;
  isSubmittingBrief: boolean;
  submittedBrief: SubmittedBrief | null;
  setSubmittedBrief: Dispatch<SetStateAction<SubmittedBrief | null>>;
  handleSubmitInquiry: (e: FormEvent) => Promise<boolean>;
  handleCopyEmail: () => void;
  emailCopied: boolean;
  resolvedShowreel: FilmProject;
  setActiveFilmId: Dispatch<SetStateAction<string | null>>;
  scrollToSection: (sectionId: SectionId) => void;
  setMobileSheetOpen: Dispatch<SetStateAction<boolean>>;
}

export function ContactSection({
  formName,
  setFormName,
  formEmail,
  setFormEmail,
  formScope,
  setFormScope,
  formNotes,
  setFormNotes,
  formErrors,
  setFormErrors,
  isSubmittingBrief,
  submittedBrief,
  setSubmittedBrief,
  handleSubmitInquiry,
  handleCopyEmail,
  emailCopied,
  resolvedShowreel,
  setActiveFilmId,
  scrollToSection,
  setMobileSheetOpen,
}: ContactSectionProps) {
  return (
    <section
      id="contact"
      className="relative border-t-[3px] border-[#09090B] bg-brutal-checker pt-14 md:pt-24 pb-8 overflow-hidden"
    >
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 space-y-12">
        {/* Centered Tactile Icon + Availability Pill + Headline + Chunky CTAs */}
        <div className="max-w-xl mx-auto text-center space-y-5">
          <div
            data-gsap="contact-item"
            className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFE600] border-[3px] border-[#09090B] shadow-[5px_5px_0_#09090B] text-[#09090B]"
          >
            <Handshake className="w-7 h-7" strokeWidth={2.25} />
          </div>

          <div>
            <p
              data-gsap="contact-item"
              className="inline-block px-3.5 py-1 rounded-full bg-[#B8FF3B] border-2 border-[#09090B] shadow-[3px_3px_0_#09090B] text-xs font-mono font-bold uppercase tracking-wider text-[#09090B]"
            >
              Bookings Open · Jakarta &amp; Worldwide Remote
            </p>
          </div>

          <h2
            data-gsap="contact-item"
            className="font-display text-[clamp(1.95rem,3.9vw,3rem)] font-extrabold tracking-tight leading-[1.06] text-[#09090B] text-balance"
          >
            Tell me about your next project
          </h2>

          <p
            data-gsap="contact-item"
            className="text-sm sm:text-base font-sans font-medium text-[#3F3F46] leading-relaxed"
          >
            Available for commercial shoots, remote narrative editing, and DaVinci Resolve
            color grading across Southeast Asia and worldwide.
          </p>

          <div
            data-gsap="contact-item"
            className="flex flex-wrap items-center justify-center gap-3 pt-1"
          >
            <MagneticButton>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="brutal-cta inline-flex items-center gap-2 h-12 rounded-2xl px-6 text-xs sm:text-sm font-mono font-bold cursor-pointer"
              >
                {emailCopied ? (
                  <Check className="w-4 h-4" strokeWidth={2.25} />
                ) : (
                  <Mail className="w-4 h-4" strokeWidth={2.25} />
                )}
                <span>{emailCopied ? 'Copied Email' : 'Email Me'}</span>
              </button>
            </MagneticButton>

            <MagneticButton strength={0.18}>
              <button
                type="button"
                onClick={() => {
                  if (window.innerWidth < 768) {
                    setMobileSheetOpen(true);
                  } else {
                    setSubmittedBrief(null);
                    document.getElementById('inquiry-name')?.focus();
                  }
                }}
                className="brutal-cta-purple inline-flex items-center gap-2 h-12 rounded-2xl px-6 text-xs sm:text-sm font-mono font-bold cursor-pointer"
              >
                <Clapperboard className="w-4 h-4 text-[#FFE600]" strokeWidth={2.25} />
                <span>Start Project Brief</span>
              </button>
            </MagneticButton>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {STUDIO_SOCIALS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="brutal-button group inline-flex items-center gap-1 min-h-[44px] sm:min-h-[38px] rounded-xl bg-white px-4 text-xs font-mono font-bold"
              >
                <span>{social.label}</span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 text-[#7C3AED] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={2.25}
                />
              </a>
            ))}
          </div>
        </div>

        {/* Mobile Prepared Brief Confirmation Banner */}
        {submittedBrief && (
          <div className="brutal-card-elevated md:hidden rounded-2xl bg-white p-5 space-y-4">
            <div className="space-y-1">
              <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#B8FF3B] border-2 border-[#09090B] text-[11px] font-mono font-bold text-[#09090B]">
                {submittedBrief.savedOnServer ? 'Brief Sent & Logged' : 'Brief Ready to Dispatch'}
              </span>
              <h3 className="text-base font-display font-extrabold text-[#09090B] pt-1">
                {submittedBrief.scope} for {submittedBrief.name}
              </h3>
            </div>
            <div className="flex flex-col gap-2">
              <a
                href={submittedBrief.mailtoHref}
                onClick={() => {
                  setFormName('');
                  setFormEmail('');
                  setFormNotes('');
                }}
                className="brutal-cta inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl px-5 text-xs font-mono font-bold"
              >
                <span>Open Draft in Email App</span>
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={2.25} />
              </a>
              <button
                type="button"
                onClick={() => setSubmittedBrief(null)}
                className="brutal-button min-h-[44px] rounded-xl bg-white px-4 text-xs font-mono font-bold"
              >
                Send Another Brief
              </button>
            </div>
          </div>
        )}

        {/* Desktop Brief Form inside Elevated Neo-Brutalist Card */}
        <div
          data-gsap="contact-item"
          className="brutal-card-elevated hidden md:block max-w-3xl mx-auto rounded-3xl bg-white p-8"
        >
          {submittedBrief ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-mono font-bold text-[#7C3AED]">
                    {submittedBrief.savedOnServer
                      ? `Brief Logged (${submittedBrief.id ?? 'Studio Inbox'}) & Copied`
                      : 'Brief Copied & Ready to Send'}
                  </p>
                  <h3 className="text-xl font-display font-extrabold tracking-tight text-[#09090B]">
                    {submittedBrief.scope} for {submittedBrief.name}
                  </h3>
                  <p className="text-xs font-sans font-medium text-[#3F3F46]">
                    Reply address: {submittedBrief.email}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#B8FF3B] border-2 border-[#09090B] shadow-[2px_2px_0_#09090B] px-3 py-1 text-xs font-mono font-bold text-[#09090B]">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  <span>{submittedBrief.savedOnServer ? 'Sent' : 'Prepared'}</span>
                </span>
              </div>

              <div className="brutal-subtle rounded-2xl p-4 text-sm font-sans text-[#09090B] whitespace-pre-wrap leading-relaxed">
                {submittedBrief.notes}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={submittedBrief.mailtoHref}
                    onClick={() => {
                      setFormName('');
                      setFormEmail('');
                      setFormNotes('');
                    }}
                    className="brutal-cta inline-flex items-center gap-2 h-11 rounded-xl px-6 text-xs sm:text-sm font-mono font-bold"
                  >
                    <span>Open Draft in Email App</span>
                    <ExternalLink className="w-4 h-4" strokeWidth={2.25} />
                  </a>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(submittedBrief.summaryText);
                        toast.success('Brief summary copied to clipboard');
                      } catch {
                        toast.info(`Email direct: ${STUDIO_EMAIL}`);
                      }
                    }}
                    className="brutal-button inline-flex items-center gap-1.5 h-11 rounded-xl bg-white px-5 text-xs sm:text-sm font-mono font-bold cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#7C3AED]" strokeWidth={2} />
                    <span>Copy Brief</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSubmittedBrief(null)}
                  className="brutal-button h-11 rounded-xl bg-[#FCE7F3] px-4 text-xs font-mono font-bold cursor-pointer"
                >
                  Send Another Brief
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitInquiry} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label htmlFor="inquiry-name" className="block text-xs font-mono font-bold uppercase text-[#09090B]">
                    Your Name
                  </label>
                  <input
                    id="inquiry-name"
                    type="text"
                    autoComplete="name"
                    value={formName}
                    onChange={(e) => {
                      setFormName(e.target.value);
                      if (formErrors.name) {
                        setFormErrors((prev) => ({...prev, name: undefined}));
                      }
                    }}
                    aria-invalid={Boolean(formErrors.name)}
                    aria-describedby={formErrors.name ? 'inquiry-name-error' : undefined}
                    placeholder="Your name"
                    className={`brutal-input w-full h-11 rounded-xl px-3.5 text-base md:text-sm focus:outline-none ${
                      formErrors.name ? 'border-[#FF4D8D]' : ''
                    }`}
                  />
                  {formErrors.name && (
                    <p id="inquiry-name-error" role="alert" className="rounded-lg bg-[#FF4D8D] border-2 border-[#09090B] px-2.5 py-1 text-xs font-mono font-bold text-[#09090B]">
                      {formErrors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="inquiry-email" className="block text-xs font-mono font-bold uppercase text-[#09090B]">
                    Email Address
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    autoComplete="email"
                    value={formEmail}
                    onChange={(e) => {
                      setFormEmail(e.target.value);
                      if (formErrors.email) {
                        setFormErrors((prev) => ({...prev, email: undefined}));
                      }
                    }}
                    aria-invalid={Boolean(formErrors.email)}
                    aria-describedby={formErrors.email ? 'inquiry-email-error' : undefined}
                    placeholder="you@studio.com"
                    className={`brutal-input w-full h-11 rounded-xl px-3.5 text-base md:text-sm focus:outline-none ${
                      formErrors.email ? 'border-[#FF4D8D]' : ''
                    }`}
                  />
                  {formErrors.email && (
                    <p id="inquiry-email-error" role="alert" className="rounded-lg bg-[#FF4D8D] border-2 border-[#09090B] px-2.5 py-1 text-xs font-mono font-bold text-[#09090B]">
                      {formErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2.5">
                <span id="desktop-scope-label" className="block text-xs font-mono font-bold uppercase text-[#09090B]">
                  Project Scope
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="desktop-scope-label"
                  className="flex flex-wrap gap-2"
                >
                  {PROJECT_SCOPES.map((scope) => {
                    const selected = formScope === scope;
                    return (
                      <motion.button
                        key={scope}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        whileTap={{scale: 0.96}}
                        transition={CUBIC_TACTILE}
                        onClick={() => setFormScope(scope)}
                        className={`inline-flex items-center gap-1.5 min-h-[44px] md:min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-mono font-bold cursor-pointer ${
                          selected ? 'brutal-cta' : 'brutal-button bg-white'
                        }`}
                      >
                        <AnimatePresence initial={false}>
                          {selected && (
                            <motion.span
                              key="scope-check"
                              initial={{opacity: 0, scale: 0.7}}
                              animate={{opacity: 1, scale: 1}}
                              exit={{opacity: 0, scale: 0.7}}
                              transition={CUBIC_MICRO}
                              className="inline-flex"
                            >
                              <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                            </motion.span>
                          )}
                        </AnimatePresence>
                        <span>{scope}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="inquiry-notes" className="block text-xs font-mono font-bold uppercase text-[#09090B]">
                  Project Brief &amp; Timeline
                </label>
                <textarea
                  id="inquiry-notes"
                  rows={3}
                  value={formNotes}
                  onChange={(e) => {
                    setFormNotes(e.target.value);
                    if (formErrors.notes) {
                      setFormErrors((prev) => ({...prev, notes: undefined}));
                    }
                  }}
                  aria-invalid={Boolean(formErrors.notes)}
                  aria-describedby={formErrors.notes ? 'inquiry-notes-error' : undefined}
                  placeholder="Share shoot dates, deliverables, or visual references..."
                  className={`brutal-input w-full rounded-xl px-3.5 py-3 text-base md:text-sm focus:outline-none ${
                    formErrors.notes ? 'border-[#FF4D8D]' : ''
                  }`}
                />
                {formErrors.notes && (
                  <p id="inquiry-notes-error" role="alert" className="rounded-lg bg-[#FF4D8D] border-2 border-[#09090B] px-2.5 py-1 text-xs font-mono font-bold text-[#09090B]">
                    {formErrors.notes}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <span className="text-xs font-mono font-bold text-[#52525B]">
                  {STUDIO_EMAIL} · Typical response within 24 hours
                </span>
                <MagneticButton>
                  <button
                    type="submit"
                    disabled={isSubmittingBrief}
                    className="brutal-cta h-11 rounded-xl px-6 text-xs sm:text-sm font-mono font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmittingBrief ? 'Sending Project Brief...' : 'Send Project Brief'}
                  </button>
                </MagneticButton>
              </div>
            </form>
          )}
        </div>

        {/* Bold Neo-Brutalist Footer Bar */}
        <footer className="brutal-card rounded-2xl bg-white px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-xs font-mono font-bold text-[#09090B]">
          <div className="inline-flex items-center gap-3">
            <img
              src={dmsPortoLogo}
              alt="dms porto"
              width={471}
              height={253}
              draggable={false}
              className="h-5 w-auto object-contain shrink-0"
            />
            <span>© 2026 dms porto · All rights reserved.</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 md:gap-2.5">
            <button
              type="button"
              onClick={() => setActiveFilmId(resolvedShowreel.id)}
              className="inline-flex items-center min-h-[44px] md:min-h-0 px-2 py-2 md:px-1.5 md:py-1 hover:text-[#7C3AED] transition-colors cursor-pointer"
            >
              Showreel
            </button>
            <span aria-hidden="true" className="text-[#09090B]/40">/</span>
            <button
              type="button"
              onClick={() => scrollToSection('works')}
              className="inline-flex items-center min-h-[44px] md:min-h-0 px-2 py-2 md:px-1.5 md:py-1 hover:text-[#7C3AED] transition-colors cursor-pointer"
            >
              Works
            </button>
            <span aria-hidden="true" className="text-[#09090B]/40">/</span>
            <button
              type="button"
              onClick={() => scrollToSection('color-grade')}
              className="inline-flex items-center min-h-[44px] md:min-h-0 px-2 py-2 md:px-1.5 md:py-1 hover:text-[#7C3AED] transition-colors cursor-pointer"
            >
              Color Grade
            </button>
            <span aria-hidden="true" className="text-[#09090B]/40">/</span>
            <button
              type="button"
              onClick={() => scrollToSection('timeline')}
              className="inline-flex items-center min-h-[44px] md:min-h-0 px-2 py-2 md:px-1.5 md:py-1 hover:text-[#7C3AED] transition-colors cursor-pointer"
            >
              Timeline
            </button>
            <span aria-hidden="true" className="text-[#09090B]/40">/</span>
            <button
              type="button"
              onClick={() => scrollToSection('capabilities')}
              className="inline-flex items-center min-h-[44px] md:min-h-0 px-2 py-2 md:px-1.5 md:py-1 hover:text-[#7C3AED] transition-colors cursor-pointer"
            >
              Services
            </button>
            <span aria-hidden="true" className="text-[#09090B]/40">/</span>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1 min-h-[44px] md:min-h-0 px-2 py-2 md:px-1.5 md:py-1 hover:text-[#7C3AED] transition-colors cursor-pointer"
            >
              <Copy className="w-3 h-3" strokeWidth={2} />
              <span>{STUDIO_EMAIL}</span>
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}
