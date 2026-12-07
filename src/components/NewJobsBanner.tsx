import React from 'react';
import { ArrowDownRight, Bell, X } from 'lucide-react';
import type { Language } from '../i18n/translations';
import type { MatchedAlertItem } from '../hooks/useJobAlerts';

interface NewJobsBannerProps {
  lang: Language;
  matches: MatchedAlertItem[];
  onViewMatches: (kind: 'local' | 'overseas') => void;
  onDismiss: () => void;
}

export const NewJobsBanner: React.FC<NewJobsBannerProps> = ({
  lang,
  matches,
  onViewMatches,
  onDismiss,
}) => {
  if (matches.length === 0) return null;

  const first = matches[0];

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-emerald-50 border border-emerald-300 rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
          <Bell className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-bold text-emerald-950">
            {lang === 'ur'
              ? `نئی نوکریاں دستیاب ہیں! (${matches.length})`
              : `New Jobs Available! (${matches.length})`}
          </div>
          <p className="text-xs text-emerald-900 truncate mt-0.5">
            {first.title} <span aria-hidden="true">·</span> {first.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onViewMatches(first.kind)}
          className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
        >
          <span>{lang === 'ur' ? 'نوکریاں دیکھیں' : 'View New Jobs'}</span>
          <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss new jobs alert"
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-emerald-800 hover:bg-emerald-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
