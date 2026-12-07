import React, { useRef } from 'react';
import { Download } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';

interface TopBarProps {
  lang: Language;
  isInstalled: boolean;
  onInstallClick: () => void;
  onSecretAdminTrigger: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  lang,
  isInstalled,
  onInstallClick,
  onSecretAdminTrigger,
}) => {
  const t = TRANSLATIONS[lang];
  const tapCountRef = useRef(0);
  const resetTimerRef = useRef<number | null>(null);

  const handleLogoTap = () => {
    tapCountRef.current += 1;
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
    }
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      onSecretAdminTrigger();
      return;
    }
    resetTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 3000);
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark with stealth 5x tap trigger */}
        <button
          type="button"
          onClick={handleLogoTap}
          className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 cursor-pointer text-left"
          aria-label="Jatt Pak Jobs AI"
        >
          Jatt Pak Jobs AI
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#jobs-directory"
            className="hover:text-emerald-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navAllJobs}
          </a>
          <a
            href="#overseas-jobs"
            className="hover:text-emerald-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navOverseas}
          </a>
          <a
            href="#ai-finder"
            className="hover:text-emerald-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navAiFinder}
          </a>
          <a
            href="#official-portals"
            className="hover:text-emerald-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navPortals}
          </a>
        </nav>

        {/* Zone 3: Single primary green Install App action */}
        <div className="flex items-center shrink-0">
          {!isInstalled ? (
            <button
              type="button"
              onClick={onInstallClick}
              className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white text-xs sm:text-sm font-semibold shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.installApp}</span>
            </button>
          ) : (
            <a
              href="#ai-finder"
              className="inline-flex items-center min-h-[40px] px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {t.navAiFinder}
            </a>
          )}
        </div>
      </div>
    </header>
  );
};
