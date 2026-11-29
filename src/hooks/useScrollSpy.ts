import {useEffect} from 'react';
import type {SectionId} from '../components/sections/types';

/**
 * Observes the portfolio sections and reports the most visible one,
 * so the header nav can highlight the current section.
 */
export function useScrollSpy(
  activeTab: 'portfolio' | 'the-agent',
  onSectionChange: (sectionId: SectionId) => void,
) {
  useEffect(() => {
    if (activeTab !== 'portfolio') return;
    const sectionIds: SectionId[] = [
      'top',
      'works',
      'color-grade',
      'timeline',
      'capabilities',
      'contact',
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          onSectionChange(visible[0].target.id as SectionId);
        }
      },
      {rootMargin: '-25% 0px -45% 0px', threshold: [0.1, 0.35, 0.6]},
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [activeTab, onSectionChange]);
}
