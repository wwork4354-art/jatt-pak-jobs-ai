import React, { useEffect, useState } from 'react';
import { CheckSquare, ExternalLink, ShieldAlert, Square, X } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import type { OverseasJobListing } from '../types/jobs';

interface OverseasJobModalProps {
  job: OverseasJobListing | null;
  lang: Language;
  onClose: () => void;
}

function getSafeExternalUrl(raw: string): string {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // fallback below
  }
  return 'https://oec.gov.pk';
}

const CHANNEL_QUICK_LINKS = [
  { name: 'OEC Pakistan', url: 'https://oec.gov.pk' },
  { name: 'BE&OE Verify', url: 'https://beoe.gov.pk' },
  { name: 'Bayt', url: 'https://www.bayt.com' },
  { name: 'GulfTalent', url: 'https://www.gulftalent.com' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/jobs' },
];

export const OverseasJobModal: React.FC<OverseasJobModalProps> = ({ job, lang, onClose }) => {
  const t = TRANSLATIONS[lang];
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setCheckedSteps({});
  }, [job?.id]);

  useEffect(() => {
    if (!job) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [job, onClose]);

  if (!job) return null;

  const safeApplyUrl = getSafeExternalUrl(job.applyUrl);

  const toggleItem = (idx: number) => {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="overseas-modal-title"
    >
      <div
        className="w-full sm:max-w-3xl max-h-[92vh] bg-white rounded-t-2xl sm:rounded-2xl shadow-xl border border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-500">
              {job.country} <span aria-hidden="true">·</span> {job.channelName}
            </div>
            <h2
              id="overseas-modal-title"
              className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug"
            >
              {job.title}
            </h2>
            <p dir="rtl" className="text-sm font-medium text-slate-600">
              {job.titleUrdu}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.modalClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
          {/* Key Summary Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div>
              <div className="text-xs text-slate-500">Country / City</div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">
                {job.country} ({job.city})
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Salary Package</div>
              <div className="text-sm font-mono tabular-nums font-bold text-emerald-800 mt-0.5">
                {job.salaryDisplay}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">{t.modalAgeLimit}</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">{job.ageLimit}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">{t.lastDateLabel}</div>
              <div className="text-sm font-mono tabular-nums font-bold text-slate-900 mt-0.5">
                {job.lastDate}
              </div>
            </div>
          </div>

          {/* Eligibility & Benefits */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-emerald-800">
              Benefits: {job.benefits}
            </div>
            <h3 className="text-sm font-bold text-slate-900">{t.modalEligibility}</h3>
            <p className="text-sm text-slate-700 leading-relaxed">{job.eligibility}</p>
            <p
              dir="rtl"
              className="text-sm text-slate-700 leading-relaxed bg-slate-50 rounded-lg p-3 border border-slate-100"
            >
              {job.eligibilityUrdu}
            </p>
          </div>

          {/* Interactive Foreign Job Checklist: Passport, CV/Resume Format, Attestation, Interview */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900">
              Overseas Readiness Checklist (Passport, CV, Attestation &amp; Interview)
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {job.checklist.map((item, idx) => {
                const checked = !!checkedSteps[idx];
                return (
                  <li key={item.category}>
                    <button
                      type="button"
                      onClick={() => toggleItem(idx)}
                      className={`w-full min-h-[56px] p-3 rounded-lg border text-left flex items-start gap-2.5 transition-colors cursor-pointer ${
                        checked
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="text-xs font-bold text-slate-900">{item.category}</div>
                        <div className={`text-xs mt-0.5 ${checked ? 'line-through' : ''}`}>
                          {item.detail}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Step-by-Step Instructions (English & Roman Urdu) */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-slate-200">
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900">{t.modalStepsEn}</h3>
              <ol className="space-y-2.5">
                {job.stepsEnglish.map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <span className="font-mono tabular-nums text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded px-1.5 py-0.5 shrink-0 mt-0.5">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900">{t.modalStepsUr}</h3>
              <ol className="space-y-2.5">
                {job.stepsRomanUrdu.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm text-slate-700 bg-slate-50 rounded-lg p-2.5 border border-slate-100"
                  >
                    <span className="font-mono tabular-nums text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded px-1.5 py-0.5 shrink-0 mt-0.5">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Scam Alert / Agent Verification Tip */}
          <section className="bg-amber-50/70 border border-amber-300 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-950">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
              <span>{t.overseasScamTitle}</span>
            </div>
            <p className="text-xs sm:text-sm text-amber-950/90 leading-relaxed">{job.scamTipEn}</p>
            <p dir="rtl" className="text-xs sm:text-sm text-amber-950 leading-relaxed">
              {job.scamTipUr}
            </p>
          </section>

          {/* Direct Links to Verified Pakistani & International Portals */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-700">Official Channels:</span>
            {CHANNEL_QUICK_LINKS.map((ch) => (
              <a
                key={ch.name}
                href={ch.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 hover:border-emerald-400 text-slate-700 hover:text-emerald-800 font-medium"
              >
                <span>{ch.name}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="px-5 sm:px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-sm font-semibold cursor-pointer"
          >
            {t.modalClose}
          </button>

          <a
            href={safeApplyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto min-h-[46px] px-6 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
          >
            <span>Apply via {job.portalName}</span>
            <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
};
