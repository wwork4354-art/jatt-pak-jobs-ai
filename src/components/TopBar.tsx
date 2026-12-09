import React, { useRef } from 'react';
import { Bell, Download, Grid } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';

interface TopBarProps {
  lang: Language;
  isInstalled: boolean;
  alertsEnabled: boolean;
  newAlertsCount: number;
  isLocked: boolean;
  onJobAlertsClick: () => void;
  onInstallClick: () => void;
  onSecretAdminTrigger: () => void;
  onOpenOurApps: () => void;
  onNavigateJobs: (anchorId: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  lang,
  isInstalled,
  alertsEnabled,
  newAlertsCount,
  isLocked,
  onJobAlertsClick,
  onInstallClick,
  onSecretAdminTrigger,
  onOpenOurApps,
  onNavigateJobs,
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
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-8">
        {/* Zone 1: Single-line brand wordmark with stealth 5x tap trigger */}
        <button
          type="button"
          onClick={handleLogoTap}
          className="text-sm sm:text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 cursor-pointer text-left"
          aria-label="Jatt Pak Jobs AI"
        >
          Jatt Pak Jobs AI
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => onNavigateJobs('jobs-directory')}
            className="hover:text-emerald-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.navAllJobs}
          </button>
          <button
            type="button"
            onClick={() => onNavigateJobs('overseas-jobs')}
            className="hover:text-emerald-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.navOverseas}
          </button>
          <button
            type="button"
            onClick={() => onNavigateJobs('ai-finder')}
            className="hover:text-emerald-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.navAiFinder}
          </button>
          <button
            type="button"
            onClick={() => onNavigateJobs('official-portals')}
            className="hover:text-emerald-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.navPortals}
          </button>
          <button
            type="button"
            onClick={onOpenOurApps}
            className="font-semibold text-emerald-800 hover:text-emerald-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.navOurAiApps}
          </button>
        </nav>

        {/* Zone 3: Mobile Our AI Apps tab + Job Alerts + green Install App button */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenOurApps}
            className="md:hidden inline-flex items-center gap-1 min-h-[40px] px-2.5 py-2 rounded-lg border border-slate-200 bg-white hover:border-emerald-400 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Grid className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>All Jatt Apps</span>
          </button>

          <button
            type="button"
            onClick={onJobAlertsClick}
            aria-label={
              lang === 'ur'
                ? `جاب الرٹس (${newAlertsCount} نئے)`
                : `Job Alerts (${newAlertsCount} unread)`
            }
            className={`relative inline-flex items-center gap-1.5 min-h-[40px] px-2.5 sm:px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
              alertsEnabled
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                : 'bg-white border-slate-200 text-slate-800 hover:border-emerald-400 hover:text-emerald-800'
            }`}
          >
            <Bell className="w-4 h-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span className="hidden sm:inline">{lang === 'ur' ? 'جاب الرٹس' : 'Job Alerts'}</span>
            {newAlertsCount > 0 && (
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-md bg-rose-600 text-white font-mono tabular-nums text-[11px] font-bold leading-none"
              >
                {newAlertsCount > 99 ? '99+' : newAlertsCount}
              </span>
            )}
          </button>

          {!isInstalled ? (
            <button
              type="button"
              onClick={onInstallClick}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 sm:px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white text-xs sm:text-sm font-semibold shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.installApp}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => (isLocked ? onOpenOurApps() : onNavigateJobs('ai-finder'))}
              className="inline-flex items-center min-h-[40px] px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isLocked ? t.navOurAiApps : t.navAiFinder}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
