import React from 'react';
import { ArrowDown, LayoutGrid, X } from 'lucide-react';
import type { Language } from '../i18n/translations';
import type { EcosystemAppItem } from '../types/jobs';

interface JattAiHubWelcomeBannerProps {
  lang: Language;
  apps: EcosystemAppItem[];
  onOpenHubModal: () => void;
  onJumpToAllApps: () => void;
  onDismiss: () => void;
}

export const JattAiHubWelcomeBanner: React.FC<JattAiHubWelcomeBannerProps> = ({
  lang,
  apps,
  onOpenHubModal,
  onJumpToAllApps,
  onDismiss,
}) => {
  const freeCount = apps.filter((a) => a.tier === 'free').length;
  const paidCount = apps.filter((a) => a.tier === 'paid').length;
  const trialCount = apps.filter((a) => a.tier === 'trial').length;

  return (
    <section
      aria-label="Jatt AI Apps Hub Welcome Banner"
      className="rounded-2xl bg-slate-900 text-white border border-slate-800 px-5 py-4 sm:px-6 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
    >
      <div className="space-y-1.5 min-w-0" dir={lang === 'ur' ? 'rtl' : 'ltr'}>
        <div className="text-xs font-bold tracking-wide text-amber-400">
          Jatt AI Apps Hub · {apps.length} Official Platforms
        </div>
        <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
          {lang === 'ur'
            ? 'ہماری 6 آفیشل AI ایپس دریافت کریں — فری ایپس، پرو بزنس شاپ اور 1 ماہ کا فری ٹرائل'
            : 'Welcome to Jatt AI Apps Hub — Free Forever, Pro Paid & 1-Month Trial Apps'}
        </h2>
        <p className="text-xs text-slate-300">
          {freeCount} Totally Free Forever · {paidCount} Strictly Paid (Rs. 300/mo, No Trial) ·{' '}
          {trialCount} Apps with 1-Month Free Trial
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenHubModal}
          className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap transition-colors"
        >
          <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Open Apps Hub</span>
        </button>

        <button
          type="button"
          onClick={onJumpToAllApps}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap transition-colors"
        >
          <span>All Jatt Apps</span>
          <ArrowDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss welcome banner"
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
