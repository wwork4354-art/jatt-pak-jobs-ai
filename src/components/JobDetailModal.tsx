import React, { useEffect, useState } from 'react';
import { CheckSquare, ExternalLink, Square, X } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { EDUCATION_LEVELS, type JobListing } from '../types/jobs';

interface JobDetailModalProps {
  job: JobListing | null;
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
  return 'https://www.fpsc.gov.pk';
}

export const JobDetailModal: React.FC<JobDetailModalProps> = ({ job, lang, onClose }) => {
  const t = TRANSLATIONS[lang];
  const [checkedDocs, setCheckedDocs] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setCheckedDocs({});
  }, [job?.id]);

  useEffect(() => {
    if (!job) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [job, onClose]);

  if (!job) return null;

  const eduMeta = EDUCATION_LEVELS.find((e) => e.id === job.education);
  const safeApplyUrl = getSafeExternalUrl(job.applyUrl);

  const toggleDoc = (idx: number) => {
    setCheckedDocs((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-modal-title"
    >
      <div
        className="w-full sm:max-w-3xl max-h-[92vh] bg-white rounded-t-2xl sm:rounded-2xl shadow-xl border border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-white">
          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-500">
              {job.organization} <span aria-hidden="true">·</span> {job.department}{' '}
              <span aria-hidden="true">·</span> {job.sector}
            </div>
            <h2
              id="job-modal-title"
              className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug"
            >
              {job.title}
            </h2>
            {job.titleUrdu && (
              <p dir="rtl" className="text-sm font-medium text-slate-600">
                {job.titleUrdu}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.modalClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
          {/* Key Summary Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div>
              <div className="text-xs text-slate-500">Education</div>
              <div className="text-sm font-bold text-emerald-800 mt-0.5">
                {eduMeta ? eduMeta.shortTag : job.education}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Location</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">
                {job.city}, {job.province}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">{t.lastDateLabel}</div>
              <div className="text-sm font-mono tabular-nums font-bold text-slate-900 mt-0.5">
                {job.lastDate}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">{t.modalAgeLimit}</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">
                {job.ageLimit}
              </div>
            </div>
          </div>

          {(job.scaleOrSalary || job.vacancies) && (
            <div className="flex flex-wrap items-center gap-6 text-sm text-slate-700 border-b border-slate-100 pb-4">
              {job.scaleOrSalary && (
                <div>
                  <span className="font-semibold text-slate-900">{t.modalSalary}:</span>{' '}
                  {job.scaleOrSalary}
                </div>
              )}
              {job.vacancies && (
                <div>
                  <span className="font-semibold text-slate-900">{t.modalVacancies}:</span>{' '}
                  <span className="font-mono tabular-nums">{job.vacancies}</span>
                </div>
              )}
            </div>
          )}

          {/* Eligibility Criteria */}
          <section className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">{t.modalEligibility}</h3>
            <p className="text-sm text-slate-700 leading-relaxed">{job.eligibility}</p>
            {job.eligibilityUrdu && (
              <p
                dir="rtl"
                className="text-sm text-slate-700 leading-relaxed bg-slate-50 rounded-lg p-3 border border-slate-100"
              >
                {job.eligibilityUrdu}
              </p>
            )}
          </section>

          {/* Interactive Required Documents Checklist */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900">{t.modalDocs}</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {job.requiredDocuments.map((doc, idx) => {
                const checked = !!checkedDocs[idx];
                return (
                  <li key={`${doc}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => toggleDoc(idx)}
                      className={`w-full min-h-[44px] px-3 py-2 rounded-lg border text-left text-sm flex items-center gap-2.5 transition-colors cursor-pointer ${
                        checked
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900 line-through'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span>{doc}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Step-by-Step Instructions: Simple English & Roman Urdu */}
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
        </div>

        {/* Sticky Modal Footer CTA */}
        <div className="px-5 sm:px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
          >
            {t.modalClose}
          </button>

          <a
            href={safeApplyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto min-h-[46px] px-6 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
          >
            <span>{t.modalApplyBtn}</span>
            <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
};
