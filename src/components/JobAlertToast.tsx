import React from 'react';
import { ArrowRight, Bell, X } from 'lucide-react';
import type { Language } from '../i18n/translations';

interface JobAlertToastProps {
  lang: Language;
  alert: {
    title: string;
    subtitle: string;
    count: number;
    kind: 'local' | 'overseas';
  } | null;
  onView: (kind: 'local' | 'overseas') => void;
  onDismiss: () => void;
}

export const JobAlertToast: React.FC<JobAlertToastProps> = ({
  lang,
  alert,
  onView,
  onDismiss,
}) => {
  if (!alert) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-sm z-40 bg-slate-900 text-white rounded-xl border border-emerald-500/40 shadow-xl p-3.5 flex items-start gap-3"
    >
      <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
        <Bell className="w-4 h-4" aria-hidden="true" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-xs font-bold text-emerald-300">{alert.title}</div>
        <p className="text-xs text-slate-200 truncate mt-0.5">{alert.subtitle}</p>
        <div className="mt-2 flex items-center gap-3">
          <button
            type="button"
            onClick={() => onView(alert.kind)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-emerald-300 cursor-pointer"
          >
            <span>{lang === 'ur' ? 'نوکریاں دیکھیں' : 'View Jobs'}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification toast"
        className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
