import React from 'react';
import { ArrowRight, BookmarkPlus, ExternalLink } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { EDUCATION_LEVELS, type JobListing } from '../types/jobs';

interface JobCardProps {
  job: JobListing;
  lang: Language;
  onSelect: (job: JobListing) => void;
  isAdmin?: boolean;
  onSaveAiJob?: (job: JobListing) => void;
  savingAiId?: string | null;
}

function getSafeExternalUrl(raw: string): string {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // ignore invalid URL
  }
  return 'https://www.fpsc.gov.pk';
}

export const JobCard: React.FC<JobCardProps> = ({
  job,
  lang,
  onSelect,
  isAdmin,
  onSaveAiJob,
  savingAiId,
}) => {
  const t = TRANSLATIONS[lang];
  const eduMeta = EDUCATION_LEVELS.find((e) => e.id === job.education);
  const eduLabel = eduMeta ? eduMeta.shortTag : job.education;
  const safeApplyUrl = getSafeExternalUrl(job.applyUrl);

  const isGlobalLocation =
    /saudi|uae|dubai|qatar|oman|bahrain|uk|europe|germany|poland|usa|canada|remote|international/i.test(
      job.city
    );
  const locationDisplay = isGlobalLocation ? job.city : `${job.city}, ${job.province}`;

  return (
    <article className="bg-white border border-slate-200 hover:border-emerald-300 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors duration-150">
      <div className="space-y-3">
        {/* Quiet 1-line unboxed text kicker */}
        <div className="flex items-center justify-between gap-3 text-xs font-medium text-slate-500">
          <span className="truncate">
            {job.organization} <span aria-hidden="true">·</span> {job.department}
          </span>
          <span className="shrink-0 font-semibold text-slate-700">{job.sector}</span>
        </div>

        {/* Job Title */}
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
            {job.title}
          </h3>
          {job.titleUrdu && (
            <p
              dir="rtl"
              className={`mt-1 text-sm text-slate-600 leading-relaxed ${
                lang === 'ur' ? 'font-semibold text-slate-800' : ''
              }`}
            >
              {job.titleUrdu}
            </p>
          )}
        </div>

        {/* Education tag & Salary metadata */}
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <span className="inline-block rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-800">
            {eduLabel}
          </span>
          {job.scaleOrSalary && (
            <span className="text-xs font-medium text-slate-700 font-mono tabular-nums truncate max-w-full">
              {job.scaleOrSalary}
            </span>
          )}
        </div>

        {/* Unboxed Location & Last Date metadata */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span className="truncate max-w-[60%]">{locationDisplay}</span>
          <span className="font-mono tabular-nums font-medium text-slate-800 shrink-0">
            {t.lastDateLabel}: {job.lastDate}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => onSelect(job)}
          className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-slate-900 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          <span>{t.viewDetailsApply}</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>

        <a
          href={safeApplyUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={lang === 'ur' ? 'آفیشل اپلائی لنک' : 'Official Apply Link'}
          aria-label={`Official Apply Link for ${job.title}`}
          className="min-h-[44px] px-3 rounded-lg border border-slate-200 bg-slate-50 hover:border-emerald-400 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors"
        >
          <span>{lang === 'ur' ? 'اپلائی' : 'Apply'}</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </a>

        {job.isAiResult && isAdmin && onSaveAiJob && (
          <button
            type="button"
            disabled={savingAiId === job.id}
            onClick={() => onSaveAiJob(job)}
            title="Publish to Portal"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-3 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
};
