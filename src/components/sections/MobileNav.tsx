import {motion} from 'motion/react';
import type {LucideIcon} from 'lucide-react';
import {CUBIC_TACTILE} from '../../lib/motion';
import type {SectionId} from './types';

interface MobileNavProps {
  mobileTabs: Array<{id: SectionId; label: string; icon: LucideIcon}>;
  mobileActiveSection: SectionId;
  scrollToSection: (sectionId: SectionId) => void;
}

export function MobileNav({
  mobileTabs,
  mobileActiveSection,
  scrollToSection,
}: MobileNavProps) {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 h-[calc(3.75rem+env(safe-area-inset-bottom))] pb-[env(safe-area-inset-bottom)] bg-[#FFFDF5] border-t-[3px] border-[#09090B] grid grid-cols-4 items-center px-2 gap-1"
    >
      {mobileTabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = mobileActiveSection === tab.id;
        return (
          <motion.button
            key={tab.id}
            type="button"
            whileTap={{scale: 0.92}}
            transition={CUBIC_TACTILE}
            onClick={() => scrollToSection(tab.id)}
            className={`relative flex flex-col items-center justify-center h-11 min-h-[44px] gap-0.5 rounded-xl border-2 transition-colors ${
              isActive
                ? 'bg-[#FFE600] text-[#09090B] border-[#09090B] shadow-[2px_2px_0_#09090B]'
                : 'border-transparent text-[#3F3F46]'
            }`}
          >
            <Icon className="w-[17px] h-[17px]" strokeWidth={2} />
            <span className="text-[10px] font-mono font-bold tracking-tight">
              {tab.label}
            </span>
          </motion.button>
        );
      })}
    </nav>
  );
}
