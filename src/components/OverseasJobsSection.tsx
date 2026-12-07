import React, { useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, Globe2, ShieldAlert } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import {
  OVERSEAS_COUNTRIES,
  OVERSEAS_SKILL_CATEGORIES,
  type OverseasCountry,
  type OverseasJobListing,
  type OverseasSkillCategory,
} from '../types/jobs';

interface OverseasJobsSectionProps {
  lang: Language;
  jobs: OverseasJobListing[];
  loading: boolean;
  onSelectJob: (job: OverseasJobListing) => void;
}

const VERIFIED_OVERSEAS_PORTALS = [
  {
    name: 'OEC Pakistan',
    role: 'Govt-to-Govt Foreign Jobs (Saudi, Korea, EU)',
    url: 'https://oec.gov.pk',
  },
  {
    name: 'Bureau of Emigration (BE&OE)',
    role: 'Verify Agent License & Permission Numbers',
    url: 'https://beoe.gov.pk',
  },
  {
    name: 'Bayt.com',
    role: 'UAE, Saudi, Qatar & Bahrain Employers',
    url: 'https://www.bayt.com',
  },
  {
    name: 'GulfTalent',
    role: 'GCC Engineering, Admin & Trades',
    url: 'https://www.gulftalent.com',
  },
  {
    name: 'LinkedIn Jobs',
    role: 'UK, Europe & Remote International Roles',
    url: 'https://www.linkedin.com/jobs',
  },
];

export const OverseasJobsSection: React.FC<OverseasJobsSectionProps> = ({
  lang,
  jobs,
  loading,
  onSelectJob,
}) => {
  const t = TRANSLATIONS[lang];
  const [selectedCountry, setSelectedCountry] = useState<OverseasCountry | 'All'>('All');
  const [selectedSkill, setSelectedSkill] = useState<OverseasSkillCategory | 'All'>('All');

  const countsByCountry = useMemo(() => {
    const base =
      selectedSkill === 'All'
        ? jobs
        : jobs.filter((j) => j.skillCategory === selectedSkill);
    const counts: Record<string, number> = { All: base.length };
    for (const c of OVERSEAS_COUNTRIES) {
      counts[c.id] = base.filter((j) => j.country === c.id).length;
    }
    return counts;
  }, [jobs, selectedSkill]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (selectedCountry !== 'All' && job.country !== selectedCountry) return false;
      if (selectedSkill !== 'All' && job.skillCategory !== selectedSkill) return false;
      return true;
    });
  }, [jobs, selectedCountry, selectedSkill]);

  return (
    <section
      id="overseas-jobs"
      aria-label="Overseas and International Jobs for Pakistani Citizens"
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 space-y-6"
    >
      {/* Section Header */}
      <div className="space-y-2" dir={lang === 'ur' ? 'rtl' : 'ltr'}>
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800">
          <Globe2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Pakistani Overseas Employment &amp; Global Remote</span>
        </div>
        <h2
          className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight"
          style={{ textWrap: 'balance' }}
        >
          {t.overseasHeading}
        </h2>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          {t.overseasSubtitle}
        </p>
      </div>

      {/* 1. 1-Click Country Filters */}
      <div className="space-y-2.5">
        <div
          role="tablist"
          aria-label="Filter overseas jobs by country"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCountry === 'All'}
            onClick={() => setSelectedCountry('All')}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
              selectedCountry === 'All'
                ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400 hover:text-emerald-800'
            }`}
          >
            {t.overseasAllCountries}{' '}
            <span className="ml-1 font-mono tabular-nums opacity-80">
              ({countsByCountry['All'] ?? 0})
            </span>
          </button>

          {OVERSEAS_COUNTRIES.map((country) => {
            const active = selectedCountry === country.id;
            const count = countsByCountry[country.id] ?? 0;
            return (
              <button
                key={country.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCountry(country.id)}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                  active
                    ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400 hover:text-emerald-800'
                }`}
              >
                {lang === 'ur' ? country.labelUr : country.labelEn}{' '}
                <span className="ml-1 font-mono tabular-nums opacity-80">({count})</span>
              </button>
            );
          })}
        </div>

        {/* 2. Skill & Education Matching Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setSelectedSkill('All')}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
              selectedSkill === 'All'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
            }`}
          >
            <div className="text-xs font-bold truncate">{t.overseasAllSkills}</div>
            <div
              className={`text-[11px] truncate ${
                selectedSkill === 'All' ? 'text-slate-300' : 'text-slate-500'
              }`}
            >
              All trades &amp; degrees
            </div>
          </button>

          {OVERSEAS_SKILL_CATEGORIES.map((cat) => {
            const active = selectedSkill === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedSkill(active ? 'All' : cat.id)}
                className={`min-h-[44px] px-3.5 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                }`}
              >
                <div className="text-xs font-bold truncate">
                  {lang === 'ur' ? cat.labelUr : cat.labelEn}
                </div>
                <div
                  className={`text-[11px] truncate ${
                    active ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {cat.subLabel}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Overseas Jobs Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-56 rounded-xl border border-slate-200 bg-slate-50 p-5 animate-pulse"
            />
          ))}
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-800">
            No overseas listings match this country and skill combination.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCountry('All');
              setSelectedSkill('All');
            }}
            className="min-h-[42px] px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            Show All Overseas Jobs
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredJobs.map((job) => (
            <article
              key={job.id}
              className="bg-slate-50/60 border border-slate-200 hover:border-emerald-300 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors"
            >
              <div className="space-y-3">
                {/* Quiet 1-line unboxed kicker */}
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
                  <span className="truncate">
                    {job.country} <span aria-hidden="true">·</span> {job.channelName}
                  </span>
                  <span className="shrink-0 font-mono tabular-nums text-emerald-800 font-semibold">
                    {job.portalName}
                  </span>
                </div>

                {/* Title */}
                <div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {job.title}
                  </h3>
                  <p dir="rtl" className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {job.titleUrdu}
                  </p>
                </div>

                {/* Skill & Education Category Tag (crisp rectangular box, not pill) */}
                <div>
                  <span className="inline-block rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                    {job.skillCategory} · {job.educationRequired}
                  </span>
                </div>

                {/* Unboxed Salary, City & Deadline */}
                <div className="pt-2 border-t border-slate-200/70 space-y-1 text-xs text-slate-600">
                  <div className="font-mono tabular-nums font-bold text-slate-900">
                    {job.salaryDisplay}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">{job.city}</span>
                    <span className="font-mono tabular-nums shrink-0">
                      {t.lastDateLabel}: {job.lastDate}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectJob(job)}
                className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>{t.overseasViewChecklist}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      )}

      {/* 3. Scam Alert / Agent Verification Tip + Verified Apply Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
        <div className="lg:col-span-5 bg-amber-50/70 border border-amber-300 rounded-xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-950">
            <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0" aria-hidden="true" />
            <span>{t.overseasScamTitle}</span>
          </div>
          <p className="text-xs sm:text-sm text-amber-950/90 leading-relaxed">
            Before paying any fee or handing over your original passport, always verify the
            agency&apos;s OEP License &amp; Demand Permission Number on{' '}
            <a
              href="https://beoe.gov.pk"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-bold"
            >
              beoe.gov.pk
            </a>
            . Never travel on a Visit Visa for labor work, and prefer government-to-government{' '}
            <a
              href="https://oec.gov.pk"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-bold"
            >
              OEC Pakistan
            </a>{' '}
            openings.
          </p>
          <p dir="rtl" className="text-xs sm:text-sm text-amber-950 leading-relaxed pt-1">
            پیسہ یا اصل پاسپورٹ دینے سے پہلے ہمیشہ beoe.gov.pk پر ایجنٹ کا لائسنس اور ڈیمانڈ پرمیشن نمبر چیک کریں۔ ورک کے لیے وزٹ ویزے پر ہرگز نہ جائیں۔
          </p>
        </div>

        <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">{t.overseasVerifiedChannels}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {VERIFIED_OVERSEAS_PORTALS.map((portal) => (
              <a
                key={portal.name}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white border border-slate-200 hover:border-emerald-400 rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors group"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-800 truncate">
                    {portal.name}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">{portal.role}</div>
                </div>
                <ExternalLink
                  className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-700 shrink-0"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
