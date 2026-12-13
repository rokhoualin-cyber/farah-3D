import React from 'react';
import { ArrowLeft, Settings } from 'lucide-react';
import { NavSection } from '../types/iptv';
import { Translations } from '../i18n/translations';
import { FarahLogo } from './FarahLogo';

interface SectionHeaderProps {
  t: Translations;
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onOpenSettings: () => void;
  onBackHome: () => void;
}

const TABS: Array<{ id: Exclude<NavSection, 'home'>; key: keyof Translations['nav'] }> = [
  { id: 'live', key: 'live' },
  { id: 'films', key: 'films' },
  { id: 'series', key: 'series' },
  { id: 'kids', key: 'kids' },
  { id: 'sport', key: 'sport' },
];

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  t,
  activeSection,
  onNavigate,
  onOpenSettings,
  onBackHome,
}) => {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-8 px-6 md:px-10 py-3.5 bg-[#07070c]/90 backdrop-blur-md border-b border-white/10">
      <button
        type="button"
        onClick={onBackHome}
        className="flex items-center gap-3 text-left cursor-pointer whitespace-nowrap shrink-0"
      >
        <ArrowLeft className="w-4 h-4 text-slate-400" />
        <FarahLogo size="sm" />
      </button>

      <nav className="hidden md:flex items-center gap-6">
        {TABS.map((tab) => {
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`pb-1 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 ${
                active
                  ? 'text-white border-sky-400'
                  : 'text-slate-400 border-transparent hover:text-white'
              }`}
            >
              {t.nav[tab.key]}
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenSettings}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Settings className="w-4 h-4" />
          <span className="hidden sm:inline">{t.nav.settings}</span>
        </button>
      </div>
    </header>
  );
};
