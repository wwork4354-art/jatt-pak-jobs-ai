import { useCallback, useEffect, useMemo, useState } from 'react';
import { ShieldCheck, WifiOff } from 'lucide-react';
import { AppTrialPurchaseModal } from './components/AppTrialPurchaseModal';
import { FilterToolbar } from './components/FilterToolbar';
import { HeroAiFinder } from './components/HeroAiFinder';
import { InstallGuideModal } from './components/InstallGuideModal';
import { JattAiEcosystemSection } from './components/JattAiEcosystemSection';
import { JattAiHubModal } from './components/JattAiHubModal';
import { JattAiHubWelcomeBanner } from './components/JattAiHubWelcomeBanner';
import { JobAlertsModal } from './components/JobAlertsModal';
import { JobAlertToast } from './components/JobAlertToast';
import { JobCard } from './components/JobCard';
import { JobDetailModal } from './components/JobDetailModal';
import { NewJobsBanner } from './components/NewJobsBanner';
import { OverseasJobModal } from './components/OverseasJobModal';
import { OverseasJobsSection } from './components/OverseasJobsSection';
import { PortalsAndGuideSection } from './components/PortalsAndGuideSection';
import { StealthAdminModal } from './components/StealthAdminModal';
import { SubscriptionPaywall } from './components/SubscriptionPaywall';
import { TopBar } from './components/TopBar';
import { useJobAlerts } from './hooks/useJobAlerts';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import { TRANSLATIONS, type Language } from './i18n/translations';
import { mapOverseasToJobListing } from './services/aiFinderClient';
import { loadEcosystemApps } from './services/ecosystemStore';
import {
  loadAllOverseasJobs,
  loadAllPakJobs,
  saveLocalJob,
} from './services/localJobsStore';
import { getSubscriptionSnapshot } from './services/subscriptionStore';
import {
  EDUCATION_LEVELS,
  type Department,
  type EcosystemAppItem,
  type EducationLevel,
  type GlobalQuickFilter,
  type JobListing,
  type OverseasJobListing,
  type Province,
  type Sector,
} from './types/jobs';

const HUB_BANNER_DISMISSED_KEY = 'jpj_hub_banner_dismissed_v1';

type DirectoryEntry =
  | { kind: 'local'; listing: JobListing }
  | { kind: 'overseas'; listing: JobListing; overseasRef: OverseasJobListing };

function matchesGlobalQuickFilter(entry: DirectoryEntry, filter: GlobalQuickFilter): boolean {
  if (filter === 'all_world') return true;
  if (filter === 'pakistan_govt') {
    const isForeignCity =
      /saudi|uae|dubai|qatar|oman|bahrain|uk|europe|germany|poland|usa|canada|remote|international/i.test(
        entry.listing.city
      );
    return entry.kind === 'local' && entry.listing.sector === 'Government' && !isForeignCity;
  }
  if (filter === 'private_jobs') {
    return entry.listing.sector === 'Private';
  }
  if (filter === 'europe_uk') {
    if (entry.kind === 'overseas') {
      return ['Europe', 'UK', 'USA / Canada', 'Remote International'].includes(
        entry.overseasRef.country
      );
    }
    return /europe|uk|united kingdom|germany|poland|italy|canada|usa|remote/i.test(
      `${entry.listing.city} ${entry.listing.title} ${entry.listing.organization}`
    );
  }
  if (filter === 'gulf') {
    if (entry.kind === 'overseas') {
      return ['Saudi Arabia', 'UAE (Dubai)', 'Qatar', 'Oman', 'Bahrain'].includes(
        entry.overseasRef.country
      );
    }
    return /dubai|uae|saudi|riyadh|jeddah|qatar|oman|bahrain|gulf/i.test(
      `${entry.listing.city} ${entry.listing.title} ${entry.listing.organization}`
    );
  }
  if (filter === 'matric_no_exp') {
    if (entry.listing.education === 'Middle' || entry.listing.education === 'Matric') {
      return true;
    }
    if (
      entry.kind === 'overseas' &&
      (entry.overseasRef.skillCategory === 'General Labor' ||
        /matric|middle|no experience|unskilled/i.test(entry.overseasRef.educationRequired))
    ) {
      return true;
    }
    return false;
  }
  return true;
}

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [jobs, setJobs] = useState<JobListing[]>(() => loadAllPakJobs());
  const [overseasJobs, setOverseasJobs] = useState<OverseasJobListing[]>(() =>
    loadAllOverseasJobs()
  );
  const [ecosystemApps, setEcosystemApps] = useState<EcosystemAppItem[]>(() => loadEcosystemApps());
  const [activeOverseasJob, setActiveOverseasJob] = useState<OverseasJobListing | null>(null);

  const [globalQuickFilter, setGlobalQuickFilter] = useState<GlobalQuickFilter>('all_world');
  const [selectedEducation, setSelectedEducation] = useState<EducationLevel | 'All'>('All');
  const [selectedProvince, setSelectedProvince] = useState<Province | 'All'>('All');
  const [selectedDepartment, setSelectedDepartment] = useState<Department | 'All'>('All');
  const [selectedSector, setSelectedSector] = useState<Sector | 'All'>('All');
  const [keyword, setKeyword] = useState('');

  const [activeJob, setActiveJob] = useState<JobListing | null>(null);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [showAlertsModal, setShowAlertsModal] = useState(false);

  // Jatt AI Apps Hub state
  const [hubBannerDismissed, setHubBannerDismissed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(HUB_BANNER_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [showHubModal, setShowHubModal] = useState(false);
  const [activeOfferApp, setActiveOfferApp] = useState<EcosystemAppItem | null>(null);

  // Stealth Admin Panel & Subscription Paywall state
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [savingAiId, setSavingAiId] = useState<string | null>(null);
  const [subSnapshot, setSubSnapshot] = useState(() => getSubscriptionSnapshot());

  const refreshSubscription = useCallback(() => {
    setSubSnapshot(getSubscriptionSnapshot());
  }, []);

  // Automatic 30-day (720-hour) expiry monitor
  useEffect(() => {
    const checkExpiry = () => {
      setSubSnapshot(getSubscriptionSnapshot());
    };
    const timer = window.setInterval(checkExpiry, 30_000);
    const onFocusOrVisible = () => {
      if (document.visibilityState !== 'hidden') {
        checkExpiry();
      }
    };
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, []);

  const isLocked = !isAdminAuthenticated && subSnapshot.status !== 'active';

  // Close open job detail modals if subscription expires while viewing
  useEffect(() => {
    if (isLocked) {
      setActiveJob(null);
      setActiveOverseasJob(null);
    }
  }, [isLocked]);

  const { isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const t = TRANSLATIONS[lang];

  const handleNewDiscoveredJobs = useCallback(
    (newLocal: JobListing[], newOverseas: OverseasJobListing[]) => {
      if (newLocal.length > 0) {
        setJobs((prev) => {
          const seenIds = new Set(prev.map((j) => j.id));
          const seenTitles = new Set(prev.map((j) => j.title.toLowerCase()));
          const additions = newLocal.filter(
            (j) => !seenIds.has(j.id) && !seenTitles.has(j.title.toLowerCase())
          );
          return additions.length > 0 ? [...additions, ...prev] : prev;
        });
      }
      if (newOverseas.length > 0) {
        setOverseasJobs((prev) => {
          const seenIds = new Set(prev.map((o) => o.id));
          const seenTitles = new Set(prev.map((o) => o.title.toLowerCase()));
          const additions = newOverseas.filter(
            (o) => !seenIds.has(o.id) && !seenTitles.has(o.title.toLowerCase())
          );
          return additions.length > 0 ? [...additions, ...prev] : prev;
        });
      }
    },
    []
  );

  const {
    prefs: alertPrefs,
    permission: notificationPermission,
    newMatches,
    toastAlert,
    isSyncing,
    requestPermission,
    savePreferences: saveAlertPreferences,
    markAllRead,
    dismissBanner,
    dismissToast,
    sendTestAlert,
    syncLatestJobs,
  } = useJobAlerts(jobs, overseasJobs, !isLocked, handleNewDiscoveredJobs);

  const refreshLocalJobs = useCallback(() => {
    setJobs(loadAllPakJobs());
  }, []);

  const handleDismissHubBanner = () => {
    setHubBannerDismissed(true);
    try {
      window.localStorage.setItem(HUB_BANNER_DISMISSED_KEY, '1');
    } catch {
      // ignore
    }
  };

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

  const scrollToElement = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenAllJattApps = () => {
    scrollToElement('all-jatt-apps');
  };

  const handleNavigateJobs = (anchorId: string) => {
    if (isLocked) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    scrollToElement(anchorId);
  };

  const directoryEntries = useMemo<DirectoryEntry[]>(() => {
    const localEntries: DirectoryEntry[] = jobs.map((job) => ({
      kind: 'local',
      listing: job,
    }));
    const overseasEntries: DirectoryEntry[] = overseasJobs.map((o) => ({
      kind: 'overseas',
      listing: mapOverseasToJobListing(o),
      overseasRef: o,
    }));
    return [...localEntries, ...overseasEntries];
  }, [jobs, overseasJobs]);

  const globalFilterCounts = useMemo<Record<GlobalQuickFilter, number>>(() => {
    return {
      all_world: directoryEntries.length,
      pakistan_govt: directoryEntries.filter((e) => matchesGlobalQuickFilter(e, 'pakistan_govt'))
        .length,
      private_jobs: directoryEntries.filter((e) => matchesGlobalQuickFilter(e, 'private_jobs'))
        .length,
      europe_uk: directoryEntries.filter((e) => matchesGlobalQuickFilter(e, 'europe_uk')).length,
      gulf: directoryEntries.filter((e) => matchesGlobalQuickFilter(e, 'gulf')).length,
      matric_no_exp: directoryEntries.filter((e) => matchesGlobalQuickFilter(e, 'matric_no_exp'))
        .length,
    };
  }, [directoryEntries]);

  // Counts per education tab (respecting quick filter, province, department, sector, keyword filters)
  const countsByEducation = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    const baseFiltered = directoryEntries.filter((entry) => {
      if (!matchesGlobalQuickFilter(entry, globalQuickFilter)) return false;
      const job = entry.listing;
      if (selectedProvince !== 'All') {
        if (entry.kind === 'overseas' || job.province !== selectedProvince) return false;
      }
      if (selectedDepartment !== 'All' && job.department !== selectedDepartment) return false;
      if (selectedSector !== 'All' && job.sector !== selectedSector) return false;
      if (kw) {
        const hay =
          `${job.title} ${job.titleUrdu || ''} ${job.organization} ${job.department} ${job.city} ${job.province} ${job.scaleOrSalary || ''}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });

    const counts: Record<string, number> = { All: baseFiltered.length };
    for (const ed of EDUCATION_LEVELS) {
      counts[ed.id] = baseFiltered.filter((e) => e.listing.education === ed.id).length;
    }
    return counts;
  }, [
    directoryEntries,
    globalQuickFilter,
    selectedProvince,
    selectedDepartment,
    selectedSector,
    keyword,
  ]);

  const filteredEntries = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return directoryEntries.filter((entry) => {
      if (!matchesGlobalQuickFilter(entry, globalQuickFilter)) return false;
      const job = entry.listing;
      if (selectedEducation !== 'All' && job.education !== selectedEducation) return false;
      if (selectedProvince !== 'All') {
        if (entry.kind === 'overseas' || job.province !== selectedProvince) return false;
      }
      if (selectedDepartment !== 'All' && job.department !== selectedDepartment) return false;
      if (selectedSector !== 'All' && job.sector !== selectedSector) return false;
      if (kw) {
        const hay =
          `${job.title} ${job.titleUrdu || ''} ${job.organization} ${job.department} ${job.city} ${job.province} ${job.scaleOrSalary || ''}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }, [
    directoryEntries,
    globalQuickFilter,
    selectedEducation,
    selectedProvince,
    selectedDepartment,
    selectedSector,
    keyword,
  ]);

  const handleSelectGlobalQuickFilter = (filter: GlobalQuickFilter) => {
    setGlobalQuickFilter(filter);
    if (filter === 'europe_uk' || filter === 'gulf') {
      setSelectedProvince('All');
      setSelectedDepartment('All');
      setSelectedSector('All');
    } else if (filter === 'pakistan_govt' || filter === 'private_jobs') {
      setSelectedSector('All');
    }
  };

  const resetAllFilters = () => {
    setGlobalQuickFilter('all_world');
    setSelectedEducation('All');
    setSelectedProvince('All');
    setSelectedDepartment('All');
    setSelectedSector('All');
    setKeyword('');
  };

  const handleViewMatchedNewJobs = (kind: 'local' | 'overseas') => {
    if (isLocked) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (kind === 'overseas') {
      scrollToElement('overseas-jobs');
    } else {
      resetAllFilters();
      scrollToElement('jobs-directory');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        lang={lang}
        isInstalled={isInstalled}
        alertsEnabled={alertPrefs.enabled}
        newAlertsCount={isLocked ? 0 : newMatches.length}
        isLocked={isLocked}
        onJobAlertsClick={handleJobAlertsClick}
        onInstallClick={handleInstallClick}
        onSecretAdminTrigger={() => setShowAdminModal(true)}
        onOpenOurApps={handleOpenAllJattApps}
        onNavigateJobs={handleNavigateJobs}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {!hubBannerDismissed && (
          <JattAiHubWelcomeBanner
            lang={lang}
            apps={ecosystemApps}
            onOpenHubModal={() => setShowHubModal(true)}
            onJumpToAllApps={handleOpenAllJattApps}
            onDismiss={handleDismissHubBanner}
          />
        )}

        {isLocked ? (
          <>
            <div className="flex items-center justify-between gap-4">
              <div className="text-xs font-medium text-slate-600">
                <span className="font-mono tabular-nums font-bold text-slate-900">
                  {jobs.length + overseasJobs.length}
                </span>{' '}
                verified Pakistan &amp; Overseas vacancies + AI Finder ready to unlock
              </div>
              <div
                role="group"
                aria-label="Language switcher"
                className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                    lang === 'en' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLang('ur')}
                  className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                    lang === 'ur' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  اردو
                </button>
              </div>
            </div>

            <SubscriptionPaywall
              lang={lang}
              subscriptionStatus={subSnapshot.status}
              onUnlocked={refreshSubscription}
              onOpenOurApps={handleOpenAllJattApps}
            />

            <JattAiEcosystemSection
              lang={lang}
              apps={ecosystemApps}
              onSelectOffer={setActiveOfferApp}
              onOpenHubModal={() => setShowHubModal(true)}
            />
          </>
        ) : (
          <>
            {/* Compact Membership / Admin Status Strip */}
            <div className="rounded-xl bg-white border border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                {isAdminAuthenticated ? (
                  <span>
                    <strong className="text-slate-900">Owner Admin Mode Active</strong> · Paywall
                    bypassed for full access &amp; testing
                  </span>
                ) : (
                  <span>
                    <strong className="text-slate-900">30-Day Membership Active</strong> ·{' '}
                    <span className="font-mono tabular-nums font-semibold text-emerald-800">
                      {subSnapshot.remainingDays} days remaining
                    </span>{' '}
                    (Expires{' '}
                    <span className="font-mono tabular-nums">
                      {subSnapshot.record
                        ? new Date(subSnapshot.record.expiresAt).toLocaleDateString()
                        : ''}
                    </span>
                    )
                  </span>
                )}
              </div>
              {isAdminAuthenticated && (
                <button
                  type="button"
                  onClick={() => setShowAdminModal(true)}
                  className="font-semibold text-emerald-800 hover:underline cursor-pointer whitespace-nowrap"
                >
                  Open Admin Control Center
                </button>
              )}
            </div>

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
              localJobs={jobs}
              overseasJobs={overseasJobs}
              onSelectJob={setActiveJob}
              isAdmin={isAdminAuthenticated}
              onSaveAiJob={handleSaveAiJobToPortal}
              savingAiId={savingAiId}
            />

            <FilterToolbar
              lang={lang}
              globalQuickFilter={globalQuickFilter}
              onSelectGlobalQuickFilter={handleSelectGlobalQuickFilter}
              globalFilterCounts={globalFilterCounts}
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
              totalFiltered={filteredEntries.length}
              onReset={resetAllFilters}
            />

            {/* Jobs Grid */}
            <section aria-label="Job Listings">
              {filteredEntries.length === 0 ? (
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
                  {filteredEntries.map((entry) => (
                    <JobCard
                      key={entry.listing.id}
                      job={entry.listing}
                      lang={lang}
                      onSelect={() => {
                        if (entry.kind === 'overseas') {
                          setActiveOverseasJob(entry.overseasRef);
                        } else {
                          setActiveJob(entry.listing);
                        }
                      }}
                    />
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

            <JattAiEcosystemSection
              lang={lang}
              apps={ecosystemApps}
              onSelectOffer={setActiveOfferApp}
              onOpenHubModal={() => setShowHubModal(true)}
            />

            <PortalsAndGuideSection lang={lang} />
          </>
        )}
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

      {!isLocked && (
        <>
          <JobDetailModal job={activeJob} lang={lang} onClose={() => setActiveJob(null)} />
          <OverseasJobModal
            job={activeOverseasJob}
            lang={lang}
            onClose={() => setActiveOverseasJob(null)}
          />
        </>
      )}

      <JattAiHubModal
        open={showHubModal}
        apps={ecosystemApps}
        onClose={() => setShowHubModal(false)}
        onSelectOffer={(app) => {
          setShowHubModal(false);
          setActiveOfferApp(app);
        }}
      />

      <AppTrialPurchaseModal
        app={activeOfferApp}
        onClose={() => setActiveOfferApp(null)}
      />

      <InstallGuideModal
        open={showInstallGuide}
        isIOS={isIOS}
        onClose={() => setShowInstallGuide(false)}
      />

      {!isLocked && (
        <JobAlertToast
          lang={lang}
          alert={toastAlert}
          onView={(kind) => {
            dismissToast();
            handleViewMatchedNewJobs(kind);
          }}
          onDismiss={dismissToast}
        />
      )}

      <JobAlertsModal
        open={showAlertsModal}
        lang={lang}
        prefs={alertPrefs}
        permission={notificationPermission}
        unreadMatches={isLocked ? [] : newMatches}
        isSyncing={isSyncing}
        onRequestPermission={requestPermission}
        onSave={saveAlertPreferences}
        onSyncNow={() => syncLatestJobs({ triggerLiveAi: true, silent: false })}
        onMarkAllRead={markAllRead}
        onJumpToMatch={handleViewMatchedNewJobs}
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
        ecosystemApps={ecosystemApps}
        onEcosystemChanged={setEcosystemApps}
        onSubscriptionChanged={refreshSubscription}
      />
    </div>
  );
}
