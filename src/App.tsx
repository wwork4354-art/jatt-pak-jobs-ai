import { useCallback, useMemo, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { FilterToolbar } from './components/FilterToolbar';
import { HeroAiFinder } from './components/HeroAiFinder';
import { InstallGuideModal } from './components/InstallGuideModal';
import { JobAlertsModal } from './components/JobAlertsModal';
import { JobCard } from './components/JobCard';
import { JobDetailModal } from './components/JobDetailModal';
import { NewJobsBanner } from './components/NewJobsBanner';
import { OverseasJobModal } from './components/OverseasJobModal';
import { OverseasJobsSection } from './components/OverseasJobsSection';
import { PortalsAndGuideSection } from './components/PortalsAndGuideSection';
import { StealthAdminModal } from './components/StealthAdminModal';
import { TopBar } from './components/TopBar';
import { useJobAlerts } from './hooks/useJobAlerts';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import { TRANSLATIONS, type Language } from './i18n/translations';
import {
  loadAllOverseasJobs,
  loadAllPakJobs,
  saveLocalJob,
} from './services/localJobsStore';
import {
  EDUCATION_LEVELS,
  type Department,
  type EducationLevel,
  type JobListing,
  type OverseasJobListing,
  type Province,
  type Sector,
} from './types/jobs';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [jobs, setJobs] = useState<JobListing[]>(() => loadAllPakJobs());
  const [overseasJobs] = useState<OverseasJobListing[]>(() => loadAllOverseasJobs());
  const [activeOverseasJob, setActiveOverseasJob] = useState<OverseasJobListing | null>(null);

  const [selectedEducation, setSelectedEducation] = useState<EducationLevel | 'All'>('All');
  const [selectedProvince, setSelectedProvince] = useState<Province | 'All'>('All');
  const [selectedDepartment, setSelectedDepartment] = useState<Department | 'All'>('All');
  const [selectedSector, setSelectedSector] = useState<Sector | 'All'>('All');
  const [keyword, setKeyword] = useState('');

  const [activeJob, setActiveJob] = useState<JobListing | null>(null);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [showAlertsModal, setShowAlertsModal] = useState(false);

  // Stealth Admin Panel state
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [savingAiId, setSavingAiId] = useState<string | null>(null);

  const { isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const t = TRANSLATIONS[lang];

  const {
    prefs: alertPrefs,
    permission: notificationPermission,
    newMatches,
    requestPermission,
    savePreferences: saveAlertPreferences,
    dismissBanner,
    sendTestAlert,
  } = useJobAlerts(jobs, overseasJobs, true);

  const refreshLocalJobs = useCallback(() => {
    setJobs(loadAllPakJobs());
  }, []);

  const handleJobAlertsClick = async () => {
    if (notificationPermission === 'default') {
      await requestPermission();
    }
    setShowAlertsModal(true);
  };

  const handleInstallClick = async () => {
    const result = await install();
    if (result === 'unavailable') {
      setShowInstallGuide(true);
    }
  };

  const handleSaveAiJobToPortal = (aiJob: JobListing) => {
    if (!isAdminAuthenticated) return;
    setSavingAiId(aiJob.id);
    try {
      saveLocalJob(aiJob);
      refreshLocalJobs();
    } finally {
      setSavingAiId(null);
    }
  };

  // Counts per education tab (respecting province, department, sector, keyword filters)
  const countsByEducation = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    const baseFiltered = jobs.filter((job) => {
      if (selectedProvince !== 'All' && job.province !== selectedProvince) return false;
      if (selectedDepartment !== 'All' && job.department !== selectedDepartment) return false;
      if (selectedSector !== 'All' && job.sector !== selectedSector) return false;
      if (kw) {
        const hay = `${job.title} ${job.titleUrdu || ''} ${job.organization} ${job.department} ${job.city} ${job.province}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });

    const counts: Record<string, number> = { All: baseFiltered.length };
    for (const ed of EDUCATION_LEVELS) {
      counts[ed.id] = baseFiltered.filter((j) => j.education === ed.id).length;
    }
    return counts;
  }, [jobs, selectedProvince, selectedDepartment, selectedSector, keyword]);

  const filteredJobs = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return jobs.filter((job) => {
      if (selectedEducation !== 'All' && job.education !== selectedEducation) return false;
      if (selectedProvince !== 'All' && job.province !== selectedProvince) return false;
      if (selectedDepartment !== 'All' && job.department !== selectedDepartment) return false;
      if (selectedSector !== 'All' && job.sector !== selectedSector) return false;
      if (kw) {
        const hay = `${job.title} ${job.titleUrdu || ''} ${job.organization} ${job.department} ${job.city} ${job.province}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }, [
    jobs,
    selectedEducation,
    selectedProvince,
    selectedDepartment,
    selectedSector,
    keyword,
  ]);

  const resetAllFilters = () => {
    setSelectedEducation('All');
    setSelectedProvince('All');
    setSelectedDepartment('All');
    setSelectedSector('All');
    setKeyword('');
  };

  const handleViewMatchedNewJobs = (kind: 'local' | 'overseas') => {
    if (kind === 'overseas') {
      document.getElementById('overseas-jobs')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      resetAllFilters();
      document.getElementById('jobs-directory')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        lang={lang}
        isInstalled={isInstalled}
        alertsEnabled={alertPrefs.enabled}
        newAlertsCount={newMatches.length}
        onJobAlertsClick={handleJobAlertsClick}
        onInstallClick={handleInstallClick}
        onSecretAdminTrigger={() => setShowAdminModal(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        <NewJobsBanner
          lang={lang}
          matches={newMatches}
          onViewMatches={handleViewMatchedNewJobs}
          onDismiss={dismissBanner}
        />

        <HeroAiFinder
          lang={lang}
          onChangeLang={setLang}
          selectedEducation={selectedEducation}
          selectedProvince={selectedProvince}
          selectedDepartment={selectedDepartment}
          onSelectJob={setActiveJob}
          isAdmin={isAdminAuthenticated}
          onSaveAiJob={handleSaveAiJobToPortal}
          savingAiId={savingAiId}
        />

        <FilterToolbar
          lang={lang}
          selectedEducation={selectedEducation}
          onSelectEducation={setSelectedEducation}
          selectedProvince={selectedProvince}
          onSelectProvince={setSelectedProvince}
          selectedDepartment={selectedDepartment}
          onSelectDepartment={setSelectedDepartment}
          selectedSector={selectedSector}
          onSelectSector={setSelectedSector}
          keyword={keyword}
          onKeywordChange={setKeyword}
          countsByEducation={countsByEducation}
          totalFiltered={filteredJobs.length}
          onReset={resetAllFilters}
        />

        {/* Jobs Grid */}
        <section aria-label="Job Listings">
          {filteredJobs.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
              <h3 className="text-base font-bold text-slate-900">{t.emptyTitle}</h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">{t.emptyDesc}</p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-[42px] px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
              >
                {t.resetFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredJobs.map((job) => (
                <JobCard key={job.id} job={job} lang={lang} onSelect={setActiveJob} />
              ))}
            </div>
          )}
        </section>

        <OverseasJobsSection
          lang={lang}
          jobs={overseasJobs}
          loading={false}
          onSelectJob={setActiveOverseasJob}
        />

        <PortalsAndGuideSection lang={lang} />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>Jatt Pak Jobs AI — Pakistan Government &amp; Private Career Directory</span>
          <span>Always verify final deadlines on the official department portal.</span>
        </div>
      </footer>

      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
          <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.offlineNotice}</span>
        </div>
      )}

      <JobDetailModal job={activeJob} lang={lang} onClose={() => setActiveJob(null)} />

      <OverseasJobModal
        job={activeOverseasJob}
        lang={lang}
        onClose={() => setActiveOverseasJob(null)}
      />

      <InstallGuideModal
        open={showInstallGuide}
        isIOS={isIOS}
        onClose={() => setShowInstallGuide(false)}
      />

      <JobAlertsModal
        open={showAlertsModal}
        lang={lang}
        prefs={alertPrefs}
        permission={notificationPermission}
        onRequestPermission={requestPermission}
        onSave={saveAlertPreferences}
        onTestAlert={sendTestAlert}
        onClose={() => setShowAlertsModal(false)}
      />

      <StealthAdminModal
        open={showAdminModal}
        onClose={() => setShowAdminModal(false)}
        isAuthenticated={isAdminAuthenticated}
        onAuthenticated={() => setIsAdminAuthenticated(true)}
        onLogout={() => setIsAdminAuthenticated(false)}
        jobs={jobs}
        onJobsChanged={refreshLocalJobs}
      />
    </div>
  );
}
