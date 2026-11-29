import {
  Component,
  lazy,
  Suspense,
  type ErrorInfo,
  type FormEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Lenis from 'lenis';
import {
  Clapperboard,
  Film,
  Layers,
  Mail,
} from 'lucide-react';
import {
  MotionConfig,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import {
  toast,
} from 'sonner';
import {
  Toaster,
} from './components/ui/sonner';
import {
  AccessModeGate,
  type EntranceStage,
} from './components/AccessModeGate';
import {
  AmbientLiquidBackground,
} from './components/AmbientLiquidBackground';
import {
  ColorGradingCompare,
} from './components/ColorGradingCompare';
import {
  EditorialCursor,
} from './components/EditorialCursor';
import {
  GeminiFloatingChat,
} from './components/GeminiFloatingChat';
import {
  MarqueeStrip,
} from './components/MaximalismOrnaments';
import {
  MobileBookingSheet,
} from './components/MobileBookingSheet';
import {
  OfflineBanner,
} from './components/OfflineBanner';
import {
  TimelineBreakdown,
} from './components/TimelineBreakdown';
import {
  useScrollSpy,
} from './hooks/useScrollSpy';
import {
  useGsapReveals,
} from './hooks/useGsapReveals';
import type {SectionId} from './components/sections/types';
import type {BriefFormErrors, SubmittedBrief} from './components/sections/ContactSection';
import {buildBriefMailto, validateBrief} from './utils/validateBrief';
import {
  SiteHeader,
} from './components/sections/SiteHeader';
import {
  MobileNav,
} from './components/sections/MobileNav';
import {
  TestimonialsFaqSection,
} from './components/sections/TestimonialsFaqSection';
import {
  CapabilitiesSection,
} from './components/sections/CapabilitiesSection';
import {
  WorksSection,
} from './components/sections/WorksSection';
import {
  HeroSection,
} from './components/sections/HeroSection';
import {
  ContactSection,
} from './components/sections/ContactSection';
import {
  DevMediaProvider,
  useDevMedia,
} from './context/DevMediaContext';
import {
  AgentProvider,
} from './context/AgentContext';

const FilmLightboxModal = lazy(() =>
  import('./components/FilmLightboxModal').then((m) => ({default: m.FilmLightboxModal})),
);
const DevMediaDrawer = lazy(() =>
  import('./components/DevMediaDrawer').then((m) => ({default: m.DevMediaDrawer})),
);
const TheAgentTab = lazy(() =>
  import('./components/TheAgentTab').then((m) => ({default: m.TheAgentTab})),
);
import {
  type FilmCategory,
  type FilmProject,
  PROJECT_SCOPES,
  STUDIO_EMAIL,
} from './data/portfolio';
import {
  MEDIA_ASSETS,
} from './data/mediaAssets';
import {
  ensureGsapRegistered,
  scheduleScrollTriggerRefresh,
  ScrollTrigger,
  syncLenisWithGsap,
} from './lib/gsapCoordinator';


interface AppErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{children: ReactNode}, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = {hasError: false, message: ''};

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Portfolio render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFFDF5] bg-brutal-grid text-[#09090B] flex items-center justify-center p-6">
          <div className="brutal-card-elevated max-w-md w-full rounded-3xl bg-white p-6 sm:p-8 space-y-4 text-center">
            <span className="inline-block px-3 py-1 rounded-full bg-[#FFE600] border-2 border-[#09090B] text-xs font-mono font-bold uppercase tracking-widest text-[#09090B]">
              dms porto
            </span>
            <h1 className="text-xl font-display font-extrabold tracking-tight text-[#09090B]">
              Tampilan perlu dimuat ulang
            </h1>
            <p className="text-sm font-sans text-[#3F3F46] leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="brutal-cta inline-flex items-center justify-center h-11 rounded-xl px-6 text-sm font-mono font-bold cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <DevMediaProvider>
        <AgentProvider>
          <PortfolioApp />
        </AgentProvider>
      </DevMediaProvider>
    </AppErrorBoundary>
  );
}

function PortfolioApp() {
  const {
    accessRole,
    devMode,
    drawerOpen,
    toggleDevMode,
    avatarFrame,
    resolveSlot,
    resolveShowreel,
    resolveFilms,
  } = useDevMedia();

  const [selectedCategory, setSelectedCategory] = useState<FilmCategory>('All');
  const [activeFilmId, setActiveFilmId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId>('top');
  const [expandedCapIndex, setExpandedCapIndex] = useState<string>('01');
  const [expandedFaqId, setExpandedFaqId] = useState<string>('turnaround');
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'portfolio' | 'the-agent'>('portfolio');
  const [emailCopied, setEmailCopied] = useState(false);

  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formScope, setFormScope] = useState('Commercial / Brand Film');
  const [formNotes, setFormNotes] = useState('');
  const [isSubmittingBrief, setIsSubmittingBrief] = useState(false);
  const [formErrors, setFormErrors] = useState<BriefFormErrors>({});
  const [submittedBrief, setSubmittedBrief] = useState<SubmittedBrief | null>(null);

  const lenisRef = useRef<Lenis | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const portfolioRootRef = useRef<HTMLDivElement | null>(null);
  const didCheckDeepLinkRef = useRef(false);
  const pendingSectionScrollRef = useRef<SectionId | null>(null);
  const entranceTimersRef = useRef<number[]>([]);
  const [isDesktopMotion, setIsDesktopMotion] = useState(false);
  const [entranceStage, setEntranceStage] = useState<EntranceStage>('backdrop');
  const [entranceRunId, setEntranceRunId] = useState(0);
  const heroRevealed = accessRole !== 'pending';

  const clearEntranceTimers = useCallback(() => {
    entranceTimersRef.current.forEach((id) => window.clearTimeout(id));
    entranceTimersRef.current = [];
  }, []);

  useEffect(() => {
    clearEntranceTimers();

    if (accessRole !== 'pending') {
      setEntranceStage('interactive');
      return;
    }

    setEntranceStage('backdrop');
    const tLogo = window.setTimeout(() => setEntranceStage('logo'), 120);
    const tContainer = window.setTimeout(() => setEntranceStage('container'), 520);
    const tCards = window.setTimeout(() => setEntranceStage('cards'), 880);
    const tInteractive = window.setTimeout(
      () => setEntranceStage('interactive'),
      1350,
    );

    entranceTimersRef.current = [tLogo, tContainer, tCards, tInteractive];

    return () => {
      clearEntranceTimers();
    };
  }, [accessRole, entranceRunId, clearEntranceTimers]);

  const skipEntrance = useCallback(() => {
    clearEntranceTimers();
    setEntranceStage('interactive');
  }, [clearEntranceTimers]);

  const replayEntrance = useCallback(() => {
    clearEntranceTimers();
    setEntranceStage('backdrop');
    setEntranceRunId((id) => id + 1);
  }, [clearEntranceTimers]);

  const resolvedAvatar = resolveSlot('asset:portraitAvatar', MEDIA_ASSETS.portraitAvatar);
  const resolvedShowreel = useMemo(() => resolveShowreel(), [resolveShowreel]);
  const resolvedFilms = useMemo(() => resolveFilms(), [resolveFilms]);

  const lightboxQueue = useMemo(
    () => [resolvedShowreel, ...resolvedFilms],
    [resolvedShowreel, resolvedFilms],
  );

  const activeFilm: FilmProject | null = useMemo(() => {
    if (!activeFilmId) return null;
    return lightboxQueue.find((f) => f.id === activeFilmId) ?? null;
  }, [activeFilmId, lightboxQueue]);

  const activeFilmIndex = useMemo(() => {
    if (!activeFilm) return -1;
    return lightboxQueue.findIndex((f) => f.id === activeFilm.id);
  }, [activeFilm, lightboxQueue]);

  const prevFilm = activeFilmIndex > 0 ? lightboxQueue[activeFilmIndex - 1] : null;
  const nextFilm =
    activeFilmIndex >= 0 && activeFilmIndex < lightboxQueue.length - 1
      ? lightboxQueue[activeFilmIndex + 1]
      : null;

  const {scrollY, scrollYProgress} = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 45,
    stiffness: 380,
    mass: 0.5,
  });

  const thumbnailKineticScale = useTransform(
    smoothVelocity,
    [-2600, 0, 2600],
    [1.025, 1, 1.025],
  );

  const {scrollYProgress: heroScrollProgress} = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px) and (pointer: fine)');
    const syncDesktopMotion = () => setIsDesktopMotion(mq.matches);
    syncDesktopMotion();
    mq.addEventListener('change', syncDesktopMotion);
    return () => mq.removeEventListener('change', syncDesktopMotion);
  }, []);

  useEffect(() => {
    ensureGsapRegistered();
    if (!isDesktopMotion) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;
    const detachTicker = syncLenisWithGsap(lenis);

    return () => {
      detachTicker();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isDesktopMotion]);

  useGsapReveals(activeTab, heroRevealed, portfolioRootRef, heroSectionRef);

  useEffect(() => {
    if (activeTab !== 'portfolio' || !heroRevealed) return;
    const rafId = scheduleScrollTriggerRefresh();
    return () => window.cancelAnimationFrame(rafId);
  }, [selectedCategory, activeTab, heroRevealed]);

  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink) {
      canonicalLink.setAttribute('href', canonicalUrl);
    }
    const ogUrlMeta = document.querySelector('meta[property="og:url"]');
    if (ogUrlMeta) {
      ogUrlMeta.setAttribute('content', canonicalUrl);
    }
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    const isOverlayActive =
      accessRole === 'pending' ||
      activeFilmId !== null ||
      drawerOpen ||
      mobileSheetOpen;
    if (isOverlayActive) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [accessRole, activeFilmId, drawerOpen, mobileSheetOpen]);

  useEffect(() => {
    if (!didCheckDeepLinkRef.current) {
      didCheckDeepLinkRef.current = true;
      const params = new URLSearchParams(window.location.search);
      const workParam = params.get('work');
      if (workParam && lightboxQueue.some((f) => f.id === workParam)) {
        setActiveFilmId(workParam);
      }
      if (params.get('tab') === 'the-agent') {
        setActiveTab('the-agent');
      }
      return;
    }

    const url = new URL(window.location.href);
    if (activeFilmId) {
      url.searchParams.set('work', activeFilmId);
    } else {
      url.searchParams.delete('work');
    }
    if (activeTab === 'the-agent') {
      url.searchParams.set('tab', 'the-agent');
    } else {
      url.searchParams.delete('tab');
    }
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  }, [activeFilmId, activeTab, lightboxQueue]);

  useScrollSpy(activeTab, setActiveSection);

  const filteredFilms = useMemo(() => {
    if (selectedCategory === 'All') return resolvedFilms;
    return resolvedFilms.filter((film) => film.category === selectedCategory);
  }, [selectedCategory, resolvedFilms]);

  const performSectionScroll = useCallback((sectionId: SectionId) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    setActiveSection(sectionId);
    const isDesktop = window.innerWidth >= 768;
    const offset = isDesktop ? -84 : -76;

    if (lenisRef.current) {
      lenisRef.current.resize();
      ScrollTrigger.refresh();
      lenisRef.current.scrollTo(el, {offset});
    } else {
      const targetTop = Math.max(0, el.getBoundingClientRect().top + window.scrollY + offset);
      window.scrollTo({top: targetTop, behavior: 'smooth'});
    }
  }, []);

  useEffect(() => {
    if (activeTab !== 'portfolio' || !pendingSectionScrollRef.current) return;
    const targetId = pendingSectionScrollRef.current;
    pendingSectionScrollRef.current = null;

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        performSectionScroll(targetId);
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [activeTab, performSectionScroll]);

  const scrollToSection = (sectionId: SectionId) => {
    if (activeTab !== 'portfolio') {
      pendingSectionScrollRef.current = sectionId;
      setActiveTab('portfolio');
      return;
    }

    performSectionScroll(sectionId);
  };

  const openTheAgentTab = () => {
    setActiveTab('the-agent');
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, {immediate: true});
    } else {
      window.scrollTo({top: 0});
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_EMAIL);
      setEmailCopied(true);
      toast.success('Email copied to clipboard', {
        description: STUDIO_EMAIL,
      });
      window.setTimeout(() => setEmailCopied(false), 1800);
    } catch {
      toast.info(`Contact email: ${STUDIO_EMAIL}`);
    }
  };

  const handleOpenBriefTrigger = () => {
    if (window.innerWidth < 768) {
      setMobileSheetOpen(true);
    } else {
      setSubmittedBrief(null);
      scrollToSection('contact');
      window.setTimeout(() => {
        document.getElementById('inquiry-name')?.focus({preventScroll: true});
      }, 420);
    }
  };

  const handleSelectCapabilityScope = (capIndex: string) => {
    const scopeMap: Record<string, (typeof PROJECT_SCOPES)[number]> = {
      '01': 'Commercial / Brand Film',
      '02': 'Offline & Online Video Editing',
      '03': 'Color Grading Only',
    };
    const nextScope = scopeMap[capIndex] ?? PROJECT_SCOPES[0];
    setFormScope(nextScope);
    setSubmittedBrief(null);
    handleOpenBriefTrigger();
  };

  const handleSubmitInquiry = async (e: FormEvent): Promise<boolean> => {
    e.preventDefault();
    if (isSubmittingBrief) return false;

    const briefInput = {
      name: formName,
      email: formEmail,
      scope: formScope,
      notes: formNotes,
    };
    const nextErrors = validateBrief(briefInput);
    const trimmedName = formName.trim();
    const trimmedEmail = formEmail.trim();
    const trimmedNotes = formNotes.trim();

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      toast.error('Please review the highlighted fields below.');
      return false;
    }

    setFormErrors({});
    setIsSubmittingBrief(true);

    const {summaryText, mailtoHref} = buildBriefMailto(briefInput, STUDIO_EMAIL);

    let savedOnServer = false;
    let briefId: string | undefined;

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          scope: formScope,
          notes: trimmedNotes,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {ok?: boolean; inquiry?: {id?: string}};
        savedOnServer = Boolean(data.ok);
        briefId = data.inquiry?.id;
      }
    } catch {
      savedOnServer = false;
    } finally {
      setIsSubmittingBrief(false);
    }

    setSubmittedBrief({
      id: briefId,
      savedOnServer,
      name: trimmedName,
      email: trimmedEmail,
      scope: formScope,
      notes: trimmedNotes,
      mailtoHref,
      summaryText,
    });

    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(summaryText).catch(() => undefined);
    }

    if (savedOnServer) {
      toast.success('Project brief sent & saved', {
        description: 'Your brief has been logged to Dimstoria Studio and copied to clipboard.',
      });
      setFormName('');
      setFormEmail('');
      setFormNotes('');
    } else {
      // No form service is configured and there is no server on static
      // hosting, so the brief has NOT been sent yet. Keep the form filled
      // in and make email the primary way to send it; the form is cleared
      // only after the email draft is opened (see the mailto links in the
      // confirmation panel below).
      toast.error('Brief not saved to the studio inbox', {
        description:
          'The brief could not be saved on the server. Please send it via email — your draft is ready below.',
      });
    }
    return true;
  };

  const mobileActiveSection: SectionId =
    activeSection === 'color-grade' || activeSection === 'timeline' ? 'works' : activeSection;

  const mobileTabs: Array<{id: SectionId; label: string; icon: typeof Clapperboard}> = [
    {id: 'top', label: 'Reel', icon: Clapperboard},
    {id: 'works', label: 'Works', icon: Film},
    {id: 'capabilities', label: 'Services', icon: Layers},
    {id: 'contact', label: 'Contact', icon: Mail},
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`relative min-h-screen overflow-x-clip flex flex-col bg-[#FFFDF5] text-[#09090B] ${
          activeTab === 'portfolio'
            ? 'pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:pb-0'
            : 'pb-0'
        }`}
      >
        <AmbientLiquidBackground />
        <a
          href="#main-content"
          className="brutal-cta sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:rounded-xl focus:px-4 focus:py-2.5 focus:text-xs focus:font-mono focus:font-bold"
        >
          Skip to main content
        </a>
        <AccessModeGate
          entranceStage={entranceStage}
          entranceRunId={entranceRunId}
          onSkipEntrance={skipEntrance}
          onReplayEntrance={replayEntrance}
        />
        <OfflineBanner />
        {/* Subtle Optical Grain Overlay (desktop only) */}
        <div
          aria-hidden="true"
          className="hidden md:block film-grain-overlay pointer-events-none fixed inset-0 z-50 opacity-[0.025]"
        />
        <EditorialCursor />

        {/* Top Bar: Floating Retro Neo-Brutalist Navbar */}
        <SiteHeader heroRevealed={heroRevealed} accessRole={accessRole} devMode={devMode} toggleDevMode={toggleDevMode} activeTab={activeTab} activeSection={activeSection} scrollToSection={scrollToSection} openTheAgentTab={openTheAgentTab} resolvedShowreel={resolvedShowreel} setActiveFilmId={setActiveFilmId} scrollYProgress={scrollYProgress} />

        {activeTab === 'the-agent' ? (
          <main id="main-content" className="relative z-10 flex-1 bg-transparent">
            <Suspense fallback={null}>
              <TheAgentTab />
            </Suspense>
          </main>
        ) : (
          <div ref={portfolioRootRef} className="relative z-10">
            {/* BAND 1: Playful Neo-Brutalist Hero + Draggable Studio Stickers */}
            <HeroSection heroSectionRef={heroSectionRef} heroScrollProgress={heroScrollProgress} resolvedAvatar={resolvedAvatar} resolvedShowreel={resolvedShowreel} avatarFrame={avatarFrame} isDesktopMotion={isDesktopMotion} devMode={devMode} scrollToSection={scrollToSection} setActiveFilmId={setActiveFilmId} />

            {/* MARQUEE DIVIDER 1 */}
            <MarqueeStrip
              variant="yellow"
              items={[
                'COMMERCIAL FILMS',
                'MUSIC VIDEOS',
                'DAVINCI RESOLVE',
                'ANAMORPHIC OPTICS',
                '12-BIT RAW',
                'JAKARTA STUDIO',
              ]}
            />

            {/* BAND 2: Portfolio Sections */}
            <main id="main-content" className="flex-1 bg-transparent">
              {/* SECTION 01: Selected Works */}
            <WorksSection filteredFilms={filteredFilms} selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} setActiveFilmId={setActiveFilmId} thumbnailKineticScale={thumbnailKineticScale} isDesktopMotion={isDesktopMotion} devMode={devMode} />

              {/* MARQUEE DIVIDER 2 */}
              <MarqueeStrip
                variant="pink"
                reverse
                items={[
                  'LOG TO REC.709',
                  'FILM PRINT EMULATION',
                  'KODAK 2383',
                  'COLOR SCIENCE',
                  'FRAME BY FRAME',
                ]}
              />

              {/* SECTION 02: Color Grading Compare Slider */}
              <ColorGradingCompare />

              {/* SECTION 03: Interactive Editing Timeline Breakdown */}
              <TimelineBreakdown />

              {/* MARQUEE DIVIDER 3 */}
              <MarqueeStrip
                variant="purple"
                items={[
                  'NLE CUTDOWNS',
                  'SOUND DESIGN',
                  'CINEMATOGRAPHY',
                  'ON-SET DIT',
                  'GLOBAL REMOTE DELIVERY',
                ]}
              />

              {/* SECTION 04: Asymmetric Practice & Production Scope */}
            <CapabilitiesSection expandedCapIndex={expandedCapIndex} setExpandedCapIndex={setExpandedCapIndex} handleSelectCapabilityScope={handleSelectCapabilityScope} />

              {/* SECTION 05: Client Notes & Production FAQ */}
            <TestimonialsFaqSection expandedFaqId={expandedFaqId} setExpandedFaqId={setExpandedFaqId} />

              {/* BAND 4: Checkerboard Neo-Brutalist Contact & Footer */}
            <ContactSection formName={formName} setFormName={setFormName} formEmail={formEmail} setFormEmail={setFormEmail} formScope={formScope} setFormScope={setFormScope} formNotes={formNotes} setFormNotes={setFormNotes} formErrors={formErrors} setFormErrors={setFormErrors} isSubmittingBrief={isSubmittingBrief} submittedBrief={submittedBrief} setSubmittedBrief={setSubmittedBrief} handleSubmitInquiry={handleSubmitInquiry} handleCopyEmail={handleCopyEmail} emailCopied={emailCopied} resolvedShowreel={resolvedShowreel} setActiveFilmId={setActiveFilmId} scrollToSection={scrollToSection} setMobileSheetOpen={setMobileSheetOpen} />
            </main>

            {/* Mobile Bottom Warm-Cream Thumb-Zone Dock */}
            <MobileNav mobileTabs={mobileTabs} mobileActiveSection={mobileActiveSection} scrollToSection={scrollToSection} />
          </div>
        )}

        <MobileBookingSheet
          open={mobileSheetOpen}
          onOpenChange={setMobileSheetOpen}
          formName={formName}
          formEmail={formEmail}
          formScope={formScope}
          formNotes={formNotes}
          formErrors={formErrors}
          isSubmitting={isSubmittingBrief}
          onNameChange={(val) => {
            setFormName(val);
            if (formErrors.name) {
              setFormErrors((prev) => ({...prev, name: undefined}));
            }
          }}
          onEmailChange={(val) => {
            setFormEmail(val);
            if (formErrors.email) {
              setFormErrors((prev) => ({...prev, email: undefined}));
            }
          }}
          onScopeChange={setFormScope}
          onNotesChange={(val) => {
            setFormNotes(val);
            if (formErrors.notes) {
              setFormErrors((prev) => ({...prev, notes: undefined}));
            }
          }}
          onSubmit={handleSubmitInquiry}
        />

        <Suspense fallback={null}>
          {activeFilm !== null && accessRole !== 'pending' && (
            <FilmLightboxModal
              project={activeFilm}
              open={activeFilm !== null}
              onOpenChange={(open) => {
                if (!open) setActiveFilmId(null);
              }}
              hasPrev={Boolean(prevFilm)}
              hasNext={Boolean(nextFilm)}
              prevTitle={prevFilm?.title}
              nextTitle={nextFilm?.title}
              onPrev={prevFilm ? () => setActiveFilmId(prevFilm.id) : undefined}
              onNext={nextFilm ? () => setActiveFilmId(nextFilm.id) : undefined}
            />
          )}

          {accessRole === 'developer' && <DevMediaDrawer />}
        </Suspense>

        <GeminiFloatingChat
          visible={
            accessRole !== 'pending' &&
            activeFilm === null &&
            !drawerOpen &&
            !mobileSheetOpen
          }
          onJumpToContact={() => {
            if (window.innerWidth < 768) {
              setMobileSheetOpen(true);
            } else {
              scrollToSection('contact');
            }
          }}
        />

        <Toaster theme="light" position="bottom-left" />
      </div>
    </MotionConfig>
  );
}
