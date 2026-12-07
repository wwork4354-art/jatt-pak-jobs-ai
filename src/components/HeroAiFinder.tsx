import React, { useState } from 'react';
import { ExternalLink, Globe, Loader2, Search, X } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import {
  hasClientOpenRouterKey,
  searchWithClientOpenRouter,
} from '../services/openRouterClient';
import type { AiJobSearchResponse, JobListing } from '../types/jobs';
import { JobCard } from './JobCard';

interface HeroAiFinderProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  selectedEducation: string;
  selectedProvince: string;
  selectedDepartment: string;
  onSelectJob: (job: JobListing) => void;
  isAdmin: boolean;
  onSaveAiJob: (job: JobListing) => void;
  savingAiId: string | null;
}

const QUICK_PROMPTS = [
  { label: 'PPSC & FPSC Latest', query: 'Latest PPSC FPSC government jobs in Pakistan 2026' },
  { label: 'Matric Police & Army', query: 'Latest Matric pass Pakistan Police and Pak Army soldier jobs 2026' },
  { label: 'Banks & MTO Openings', query: 'Latest Bank MTO and officer jobs in Pakistan 2026' },
  { label: 'Diploma / Technical', query: 'Latest DAE Diploma technical WAPDA NADRA jobs Pakistan 2026' },
];

export const HeroAiFinder: React.FC<HeroAiFinderProps> = ({
  lang,
  onChangeLang,
  selectedEducation,
  selectedProvince,
  selectedDepartment,
  onSelectJob,
  isAdmin,
  onSaveAiJob,
  savingAiId,
}) => {
  const t = TRANSLATIONS[lang];
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<AiJobSearchResponse | null>(null);

  const runSearch = async (searchQuery: string) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);

    const searchParams = {
      query: trimmed,
      education: selectedEducation,
      province: selectedProvince,
      department: selectedDepartment,
    };

    let clientError: string | null = null;

    // 1. Primary on static hosting (Vercel) & client: direct OpenRouter call via VITE_OPENROUTER_API_KEY
    if (hasClientOpenRouterKey()) {
      try {
        const directPayload = await searchWithClientOpenRouter(searchParams);
        setResults(directPayload);
        setLoading(false);
        return;
      } catch (err) {
        clientError = err instanceof Error ? err.message : 'OpenRouter request failed.';
      }
    }

    // 2. Fallback to backend /api/ai/find-jobs when Express server is available (Gemini + Groq + Server OpenRouter)
    try {
      const res = await fetch('/api/ai/find-jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(searchParams),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          clientError ||
            'VITE_OPENROUTER_API_KEY is not configured in environment variables for static hosting.'
        );
      }
      const payload = (await res.json()) as AiJobSearchResponse & { error?: string };
      if (!res.ok) {
        throw new Error(
          clientError
            ? `${clientError} | ${payload?.error || `HTTP ${res.status}`}`
            : payload?.error || `AI search request failed (HTTP ${res.status}).`
        );
      }
      setResults(payload);
    } catch (err) {
      const serverMsg =
        err instanceof Error ? err.message : 'Unable to reach AI job search service.';
      setError(
        clientError && !serverMsg.includes(clientError)
          ? `${clientError} | ${serverMsg}`
          : serverMsg
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <section
      id="ai-finder"
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 space-y-6"
    >
      {/* Hero Header + Language Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div className="space-y-2.5 max-w-3xl" dir={lang === 'ur' ? 'rtl' : 'ltr'}>
          <h1
            className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {t.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            {t.heroSubtitle}
          </p>
        </div>

        {/* Language Toggle (English / Urdu) placed in Hero workspace toolbar */}
        <div
          role="group"
          aria-label="Language switcher"
          className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start shrink-0"
        >
          <button
            type="button"
            onClick={() => onChangeLang('en')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              lang === 'en'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onChangeLang('ur')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              lang === 'ur'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            اردو
          </button>
        </div>
      </div>

      {/* AI Latest Jobs Finder Bar */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Globe className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>{t.aiFinderTitle}</span>
          </div>
          <span className="text-xs text-slate-500 hidden sm:inline">
            Live Google Search Grounding
          </span>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.aiFinderPlaceholder}
              aria-label={t.aiFinderTitle}
              className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-700"
            />
          </div>

          <button
            type="submit"
            disabled={loading || query.trim().length < 2}
            className="min-h-[46px] px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-700/50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{t.aiSearching}</span>
              </>
            ) : (
              <span>{t.aiFinderBtn}</span>
            )}
          </button>
        </form>

        {/* Quick Live Search Prompts */}
        <div className="flex flex-wrap items-center gap-2">
          {QUICK_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              disabled={loading}
              onClick={() => {
                setQuery(item.query);
                runSearch(item.query);
              }}
              className="px-3 py-1.5 rounded-md bg-white border border-slate-200 hover:border-emerald-500 text-xs font-medium text-slate-700 hover:text-emerald-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Error state */}
        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
          >
            {error}
          </div>
        )}
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-56 rounded-xl border border-slate-200 bg-slate-50 p-5 flex flex-col justify-between animate-pulse"
            >
              <div className="space-y-3">
                <div className="h-3 w-2/3 bg-slate-200 rounded" />
                <div className="h-5 w-full bg-slate-200 rounded" />
                <div className="h-6 w-28 bg-emerald-100 rounded-md" />
              </div>
              <div className="h-11 w-full bg-slate-200 rounded-lg" />
            </div>
          ))}
        </div>
      )}

      {/* AI Search Results */}
      {!loading && results && (
        <div className="space-y-4 pt-2 border-t border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                {t.aiResultsHeading}
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">{results.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => setResults(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.clearAiResults}</span>
            </button>
          </div>

          {results.jobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  lang={lang}
                  onSelect={onSelectJob}
                  isAdmin={isAdmin}
                  onSaveAiJob={onSaveAiJob}
                  savingAiId={savingAiId}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600">
              No structured openings matched directly. Check the verified source links below.
            </p>
          )}

          {results.sources.length > 0 && (
            <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">{t.aiSourcesLabel}</span>
              {results.sources.map((src) => (
                <a
                  key={src.uri}
                  href={src.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-700 hover:underline font-medium"
                >
                  <span>{src.title}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
