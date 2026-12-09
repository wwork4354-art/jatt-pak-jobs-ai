import React from 'react';
import { Globe, RotateCcw, Search } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import {
  DEPARTMENTS,
  EDUCATION_LEVELS,
  PROVINCES,
  type Department,
  type EducationLevel,
  type GlobalQuickFilter,
  type Province,
  type Sector,
} from '../types/jobs';

export const GLOBAL_QUICK_FILTERS: {
  id: GlobalQuickFilter;
  labelEn: string;
  labelUr: string;
}[] = [
  { id: 'all_world', labelEn: 'All World', labelUr: 'پاکستان و دنیا بھر' },
  { id: 'pakistan_govt', labelEn: 'Pakistan Govt', labelUr: 'پاکستان سرکاری' },
  { id: 'private_jobs', labelEn: 'Private Jobs', labelUr: 'پرائیویٹ نوکریاں' },
  { id: 'europe_uk', labelEn: 'Europe / UK', labelUr: 'یورپ / برطانیہ / کینیڈا' },
  { id: 'gulf', labelEn: 'Gulf (UAE/Saudi)', labelUr: 'خلیج (سعودی / دبئی)' },
  { id: 'matric_no_exp', labelEn: 'Matric / No Experience', labelUr: 'میٹرک / بغیر تجربہ' },
];

interface FilterToolbarProps {
  lang: Language;
  globalQuickFilter: GlobalQuickFilter;
  onSelectGlobalQuickFilter: (filter: GlobalQuickFilter) => void;
  globalFilterCounts: Record<GlobalQuickFilter, number>;
  selectedEducation: EducationLevel | 'All';
  onSelectEducation: (edu: EducationLevel | 'All') => void;
  selectedProvince: Province | 'All';
  onSelectProvince: (prov: Province | 'All') => void;
  selectedDepartment: Department | 'All';
  onSelectDepartment: (dept: Department | 'All') => void;
  selectedSector: Sector | 'All';
  onSelectSector: (sector: Sector | 'All') => void;
  keyword: string;
  onKeywordChange: (val: string) => void;
  countsByEducation: Record<string, number>;
  totalFiltered: number;
  onReset: () => void;
}

export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  lang,
  globalQuickFilter,
  onSelectGlobalQuickFilter,
  globalFilterCounts,
  selectedEducation,
  onSelectEducation,
  selectedProvince,
  onSelectProvince,
  selectedDepartment,
  onSelectDepartment,
  selectedSector,
  onSelectSector,
  keyword,
  onKeywordChange,
  countsByEducation,
  totalFiltered,
  onReset,
}) => {
  const t = TRANSLATIONS[lang];
  const hasActiveFilters =
    globalQuickFilter !== 'all_world' ||
    selectedEducation !== 'All' ||
    selectedProvince !== 'All' ||
    selectedDepartment !== 'All' ||
    selectedSector !== 'All' ||
    keyword.trim().length > 0;

  return (
    <section
      id="jobs-directory"
      aria-label="Global, Education, Province, and Department Filters"
      className="space-y-5"
    >
      {/* Global & Category Quick Filter Chips */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              {lang === 'ur' ? 'عالمی و مقامی کیٹیگری فلٹرز' : 'Global & Category Quick Filters'}
            </h2>
          </div>
          <span className="text-xs sm:text-sm font-mono tabular-nums text-slate-600">
            {totalFiltered} {t.showingJobs}
          </span>
        </div>

        <div
          role="group"
          aria-label="Global and category quick filters"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {GLOBAL_QUICK_FILTERS.map((chip) => {
            const active = globalQuickFilter === chip.id;
            const count = globalFilterCounts[chip.id] ?? 0;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectGlobalQuickFilter(chip.id)}
                className={`min-h-[42px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:text-emerald-800'
                }`}
              >
                {lang === 'ur' ? chip.labelUr : chip.labelEn}{' '}
                <span className="ml-1 font-mono tabular-nums opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Prominent 1-Click Education Filter Tabs */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-slate-800">{t.educationHeading}</h3>

        <div
          role="tablist"
          aria-label="Filter jobs by education level"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedEducation === 'All'}
            onClick={() => onSelectEducation('All')}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
              selectedEducation === 'All'
                ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:text-emerald-800'
            }`}
          >
            {t.allJobsTab}{' '}
            <span className="ml-1 font-mono tabular-nums opacity-80">
              ({countsByEducation['All'] ?? 0})
            </span>
          </button>

          {EDUCATION_LEVELS.map((edu) => {
            const active = selectedEducation === edu.id;
            const count = countsByEducation[edu.id] ?? 0;
            return (
              <button
                key={edu.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectEducation(edu.id)}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                  active
                    ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:text-emerald-800'
                }`}
              >
                {edu.shortTag}{' '}
                <span className="ml-1 font-mono tabular-nums opacity-80">
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Province, Department, Sector & Keyword Filter Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Keyword filter */}
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={keyword}
              onChange={(e) => onKeywordChange(e.target.value)}
              placeholder={t.keywordPlaceholder}
              aria-label={t.keywordPlaceholder}
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 transition-colors"
            />
          </div>

          {/* Province selector */}
          <div className="md:col-span-3">
            <select
              aria-label={t.provinceLabel}
              value={selectedProvince}
              onChange={(e) => onSelectProvince(e.target.value as Province | 'All')}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-sm font-medium text-slate-800 focus:outline-none focus:border-emerald-600 cursor-pointer"
            >
              <option value="All">{t.allProvinces}</option>
              {PROVINCES.map((p) => (
                <option key={p.id} value={p.id}>
                  {lang === 'ur' ? `${p.labelUr} (${p.labelEn})` : p.labelEn}
                </option>
              ))}
            </select>
          </div>

          {/* Department selector */}
          <div className="md:col-span-2">
            <select
              aria-label={t.departmentLabel}
              value={selectedDepartment}
              onChange={(e) => onSelectDepartment(e.target.value as Department | 'All')}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-sm font-medium text-slate-800 focus:outline-none focus:border-emerald-600 cursor-pointer"
            >
              <option value="All">{t.allDepartments}</option>
              {DEPARTMENTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.labelEn}
                </option>
              ))}
            </select>
          </div>

          {/* Sector segmented buttons */}
          <div className="md:col-span-2 flex items-center bg-slate-100 p-1 rounded-lg">
            {(['All', 'Government', 'Private'] as const).map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => onSelectSector(sec)}
                className={`flex-1 min-h-[36px] px-2 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedSector === sec
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sec === 'All'
                  ? t.sectorAll
                  : sec === 'Government'
                    ? t.sectorGovt
                    : t.sectorPrivate}
              </button>
            ))}
          </div>
        </div>

        {/* Quick 1-Click Province & Department Chips */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            {PROVINCES.map((p) => {
              const active = selectedProvince === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectProvince(active ? 'All' : p.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {lang === 'ur' ? p.labelUr : p.labelEn}
                </button>
              );
            })}
            <span className="mx-1 text-slate-300" aria-hidden="true">
              |
            </span>
            {DEPARTMENTS.slice(0, 8).map((d) => {
              const active = selectedDepartment === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onSelectDepartment(active ? 'All' : d.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {d.labelEn}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.resetFilters}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
