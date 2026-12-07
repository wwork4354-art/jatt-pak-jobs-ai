import React from 'react';
import { ExternalLink, Gift, Lock, ShoppingBag, Sparkles, X } from 'lucide-react';
import { getLaunchableUrl } from '../services/ecosystemStore';
import type { EcosystemAppItem } from '../types/jobs';

interface JattAiHubModalProps {
  open: boolean;
  apps: EcosystemAppItem[];
  onClose: () => void;
  onSelectOffer: (app: EcosystemAppItem) => void;
}

export const JattAiHubModal: React.FC<JattAiHubModalProps> = ({
  open,
  apps,
  onClose,
  onSelectOffer,
}) => {
  if (!open) return null;

  const freeApps = apps.filter((a) => a.tier === 'free');
  const paidApps = apps.filter((a) => a.tier === 'paid');
  const trialApps = apps.filter((a) => a.tier === 'trial');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Jatt AI Apps Hub Showcase"
    >
      <div className="w-full max-w-4xl max-h-[92vh] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
              Jatt AI Apps Hub — Official Showcase
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Compare all 6 Jatt AI platforms: 100% Free Forever, Strictly Paid, and 1-Month Free Trial apps.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Apps Hub"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-7 overflow-y-auto">
          {/* Group 1: Totally Free Apps */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-emerald-800 uppercase tracking-wide">
              1. Totally Free Apps (100% Free Forever)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {freeApps.map((app) => {
                const launchUrl = getLaunchableUrl(app.url);
                return (
                  <div
                    key={app.id}
                    className="border border-emerald-200 bg-emerald-50/40 rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900">{app.name}</span>
                        <span className="rounded px-2 py-0.5 text-[11px] font-bold bg-emerald-100 text-emerald-900 whitespace-nowrap shrink-0">
                          {app.badge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{app.description}</p>
                    </div>
                    {launchUrl ? (
                      <a
                        href={launchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap"
                      >
                        <span>Open Free App</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectOffer(app)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        <span>Open Free App</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Group 2: Strictly Paid App (NO Free Trial) */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-amber-900 uppercase tracking-wide">
              2. Strictly Paid App (No Free Trial)
            </h3>
            <div className="grid grid-cols-1 gap-3.5">
              {paidApps.map((app) => {
                const launchUrl = getLaunchableUrl(app.url);
                return (
                  <div
                    key={app.id}
                    className="border border-amber-300 bg-amber-50/50 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <ShoppingBag className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
                        <span className="text-sm font-bold text-slate-900">{app.name}</span>
                        <span className="rounded px-2 py-0.5 text-[11px] font-bold bg-amber-200 text-amber-950 whitespace-nowrap">
                          {app.badge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700">{app.description}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectOffer(app)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Buy Pro</span>
                      </button>
                      {launchUrl && (
                        <a
                          href={launchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-amber-300 bg-white hover:bg-amber-100 text-amber-950 text-xs font-semibold whitespace-nowrap"
                        >
                          <span>Open Paid App</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Group 3: Paid Apps with 1-Month Free Trial Offer */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-sky-900 uppercase tracking-wide">
              3. Paid Apps with 1-Month Free Trial Offer
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {trialApps.map((app) => {
                const launchUrl = getLaunchableUrl(app.url);
                return (
                  <div
                    key={app.id}
                    className="border border-sky-200 bg-sky-50/40 rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <span className="inline-block rounded px-2 py-0.5 text-[11px] font-bold bg-sky-100 text-sky-900">
                        {app.badge}
                      </span>
                      <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-sky-700 shrink-0" aria-hidden="true" />
                        <span>{app.name}</span>
                      </div>
                      <p className="text-xs text-slate-600">{app.description}</p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectOffer(app)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        <Gift className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Claim 1 Month Free Trial</span>
                      </button>
                      {launchUrl && (
                        <a
                          href={launchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold whitespace-nowrap"
                        >
                          <span>Open App</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
