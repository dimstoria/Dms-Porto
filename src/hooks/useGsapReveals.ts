import type {RefObject} from 'react';
import {useEffect} from 'react';
import {MOTION_DURATIONS} from '../lib/motion';
import {
  ensureGsapRegistered,
  GSAP_MEDIA,
  gsap,
  scheduleScrollTriggerRefresh,
} from '../lib/gsapCoordinator';

/**
 * GSAP hero staggered entrance + showreel parallax + portfolio
 * ScrollTrigger choreography. Runs only on the portfolio tab.
 */
export function useGsapReveals(
  activeTab: 'portfolio' | 'the-agent',
  heroRevealed: boolean,
  portfolioRootRef: RefObject<HTMLDivElement | null>,
  heroSectionRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    if (activeTab !== 'portfolio') return;
    const root = portfolioRootRef.current;
    if (!root) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          isMotion: GSAP_MEDIA.motion,
          isDesktopFine: GSAP_MEDIA.desktopFine,
          isReduce: GSAP_MEDIA.reduce,
        },
        (matchCtx) => {
          const conditions = matchCtx.conditions as {
            isMotion?: boolean;
            isDesktopFine?: boolean;
            isReduce?: boolean;
          };

          if (conditions.isReduce || !conditions.isMotion) {
            gsap.set('[data-gsap]', {
              clearProps: 'all',
              opacity: 1,
              x: 0,
              y: 0,
              scale: 1,
            });
            return;
          }

          if (!heroRevealed) {
            gsap.set(
              '[data-gsap="hero-avatar"], [data-gsap="hero-word"], [data-gsap="hero-sub"], [data-gsap="hero-cta"], [data-gsap="hero-showreel"], [data-gsap="hero-spec"]',
              {opacity: 0},
            );
            return;
          }

          const heroTl = gsap.timeline({defaults: {ease: 'power3.out'}});
          heroTl
            .fromTo(
              '[data-gsap="hero-avatar"]',
              {opacity: 0, y: 16},
              {
                opacity: 1,
                y: 0,
                duration: MOTION_DURATIONS.choreo,
                clearProps: 'transform,opacity',
              },
            )
            .fromTo(
              '[data-gsap="hero-word"]',
              {opacity: 0, y: 20},
              {
                opacity: 1,
                y: 0,
                duration: MOTION_DURATIONS.choreo,
                stagger: 0.032,
                clearProps: 'transform,opacity',
              },
              '-=0.36',
            )
            .fromTo(
              '[data-gsap="hero-sub"]',
              {opacity: 0, y: 14},
              {
                opacity: 1,
                y: 0,
                duration: MOTION_DURATIONS.macro,
                clearProps: 'transform,opacity',
              },
              '-=0.28',
            )
            .fromTo(
              '[data-gsap="hero-cta"]',
              {opacity: 0, y: 12},
              {
                opacity: 1,
                y: 0,
                duration: MOTION_DURATIONS.macro,
                clearProps: 'transform,opacity',
              },
              '-=0.26',
            )
            .fromTo(
              '[data-gsap="hero-showreel"]',
              {opacity: 0, y: 22, scale: 0.985},
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: MOTION_DURATIONS.choreo,
                ease: 'power2.out',
                clearProps: 'transform,opacity',
              },
              '-=0.24',
            )
            .fromTo(
              '[data-gsap="hero-spec"]',
              {opacity: 0, y: 12},
              {
                opacity: 1,
                y: 0,
                duration: MOTION_DURATIONS.macro,
                stagger: 0.055,
                clearProps: 'transform,opacity',
              },
              '-=0.32',
            );

          if (conditions.isDesktopFine) {
            const heroEl = heroSectionRef.current;
            const showreelMedia = root.querySelector('[data-gsap="hero-showreel-media"]');
            if (heroEl && showreelMedia) {
              gsap
                .timeline({
                  scrollTrigger: {
                    trigger: heroEl,
                    start: 'top top',
                    end: 'bottom top',
                    scrub: 0.55,
                  },
                })
                .fromTo(
                  showreelMedia,
                  {scale: 1, y: 0},
                  {
                    scale: 1.05,
                    y: -14,
                    ease: 'none',
                  },
                );
            }
          }

          const bindSafeReveal = (
            triggerEl: Element | null,
            buildTimeline: (tl: gsap.core.Timeline) => void,
            start = 'top 90%',
          ) => {
            if (!triggerEl) return;
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: triggerEl,
                start,
                fastScrollEnd: true,
                toggleActions: 'play none none none',
                onRefresh: (self) => {
                  const rect = triggerEl.getBoundingClientRect();
                  if (self.progress > 0 || rect.top <= window.innerHeight * 0.94) {
                    tl.progress(1);
                  }
                },
              },
            });
            buildTimeline(tl);
          };

          const worksSection = root.querySelector('#works');
          bindSafeReveal(worksSection, (tl) => {
            tl.from('[data-gsap="works-head"]', {
              opacity: 0,
              y: 18,
              duration: MOTION_DURATIONS.choreo,
              stagger: 0.07,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            });
          });

          const cgSection = root.querySelector('#color-grade');
          bindSafeReveal(cgSection, (tl) => {
            tl.from('[data-gsap="cg-head"]', {
              opacity: 0,
              y: 18,
              duration: MOTION_DURATIONS.choreo,
              stagger: 0.07,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            })
              .from(
                '[data-gsap="cg-stage"]',
                {
                  opacity: 0,
                  y: 22,
                  scale: 0.988,
                  duration: MOTION_DURATIONS.choreo,
                  ease: 'power3.out',
                  clearProps: 'transform,opacity',
                },
                '-=0.28',
              )
              .from(
                '[data-gsap="cg-meta"]',
                {
                  opacity: 0,
                  y: 12,
                  duration: MOTION_DURATIONS.macro,
                  stagger: 0.065,
                  ease: 'power2.out',
                  clearProps: 'transform,opacity',
                },
                '-=0.30',
              );
          });

          const tlSection = root.querySelector('#timeline');
          bindSafeReveal(tlSection, (tl) => {
            tl.from('[data-gsap="tl-head"]', {
              opacity: 0,
              y: 18,
              duration: MOTION_DURATIONS.choreo,
              stagger: 0.07,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            })
              .from(
                '[data-gsap="tl-inspector"]',
                {
                  opacity: 0,
                  y: 20,
                  duration: MOTION_DURATIONS.choreo,
                  ease: 'power3.out',
                  clearProps: 'transform,opacity',
                },
                '-=0.30',
              )
              .from(
                '[data-gsap="tl-nle"]',
                {
                  opacity: 0,
                  y: 18,
                  duration: MOTION_DURATIONS.choreo,
                  ease: 'power3.out',
                  clearProps: 'transform,opacity',
                },
                '-=0.32',
              )
              .from(
                '[data-gsap="tl-track"]',
                {
                  opacity: 0,
                  x: -10,
                  duration: MOTION_DURATIONS.macro,
                  stagger: 0.05,
                  ease: 'power2.out',
                  clearProps: 'transform,opacity',
                },
                '-=0.30',
              );
          });

          const capSection = root.querySelector('#capabilities');
          bindSafeReveal(capSection, (tl) => {
            tl.from('[data-gsap="cap-head"]', {
              opacity: 0,
              y: 16,
              duration: MOTION_DURATIONS.choreo,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            })
              .from(
                '[data-gsap="cap-sticky"]',
                {
                  opacity: 0,
                  y: 18,
                  duration: MOTION_DURATIONS.choreo,
                  ease: 'power3.out',
                  clearProps: 'transform,opacity',
                },
                '-=0.32',
              )
              .from(
                '[data-gsap="cap-row"]',
                {
                  opacity: 0,
                  y: 18,
                  duration: MOTION_DURATIONS.choreo,
                  stagger: 0.085,
                  ease: 'power3.out',
                  clearProps: 'transform,opacity',
                },
                '-=0.34',
              );
          });

          const contactSection = root.querySelector('#contact');
          bindSafeReveal(
            contactSection,
            (tl) => {
              tl.from('[data-gsap="contact-item"]', {
                opacity: 0,
                y: 18,
                duration: MOTION_DURATIONS.choreo,
                stagger: 0.065,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              });
            },
            'top 92%',
          );
        },
      );

      return () => mm.revert();
    }, portfolioRootRef);

    const rafId = heroRevealed ? scheduleScrollTriggerRefresh() : 0;
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [activeTab, heroRevealed]);
}
