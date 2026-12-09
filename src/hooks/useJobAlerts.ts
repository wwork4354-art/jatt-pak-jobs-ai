import { useCallback, useEffect, useRef, useState } from 'react';
import { runSmartJobFinder } from '../services/aiFinderClient';
import type { JobListing, OverseasJobListing } from '../types/jobs';

export type AlertCategoryId =
  | 'matric'
  | 'fa_ba'
  | 'bs_master_tech'
  | 'punjab_govt'
  | 'federal_forces'
  | 'overseas';

export interface AlertCategoryMeta {
  id: AlertCategoryId;
  labelEn: string;
  labelUr: string;
  description: string;
}

export const ALERT_CATEGORIES: AlertCategoryMeta[] = [
  {
    id: 'matric',
    labelEn: 'Matric & Middle Jobs',
    labelUr: 'میٹرک اور مڈل نوکریاں',
    description: 'Police Constable, Army Soldier, Driver, Security Guard',
  },
  {
    id: 'fa_ba',
    labelEn: 'FA / FSc & BA / BSc Jobs',
    labelUr: 'انٹرمیڈیٹ اور بی اے نوکریاں',
    description: 'PPSC Assistant, Computer Operator, NADRA, Bank MTO',
  },
  {
    id: 'bs_master_tech',
    labelEn: 'BS / Master & Diploma / Tech',
    labelUr: 'ماسٹرز اور ٹیکنیکل ڈپلومہ',
    description: 'FPSC BS-16/17, IT Officer, WAPDA DAE Technician',
  },
  {
    id: 'punjab_govt',
    labelEn: 'Punjab & All Pakistan Govt',
    labelUr: 'پنجاب و پاکستان سرکاری نوکریاں',
    description: 'Provincial & Federal Government vacancies',
  },
  {
    id: 'federal_forces',
    labelEn: 'Federal Govt, FPSC, NTS & Army',
    labelUr: 'وفاقی، ایف پی ایس سی، این ٹی ایس و فوج',
    description: 'Federal departments, testing agencies & defence',
  },
  {
    id: 'overseas',
    labelEn: 'Worldwide & Gulf (Europe, UK, Saudi, UAE)',
    labelUr: 'دنیا بھر و خلیجی نوکریاں (یورپ، برطانیہ، سعودی، دبئی)',
    description: 'Verified global jobs via OEC, BE&OE, Bayt & LinkedIn',
  },
];

export interface JobAlertPreferences {
  enabled: boolean;
  liveAutoSync: boolean;
  soundEnabled: boolean;
  categories: AlertCategoryId[];
  lastSeenIds: string[];
  lastSyncedAt: string;
  updatedAt: string;
}

export interface MatchedAlertItem {
  id: string;
  title: string;
  subtitle: string;
  kind: 'local' | 'overseas';
  sector?: string;
}

const STORAGE_KEY = 'jpj_job_alerts_v2';
const AUTO_SYNC_INTERVAL_MS = 3 * 60 * 1000; // Every 3 minutes

const DEFAULT_PREFS: JobAlertPreferences = {
  enabled: true,
  liveAutoSync: true,
  soundEnabled: true,
  categories: ['matric', 'punjab_govt', 'overseas'],
  lastSeenIds: [],
  lastSyncedAt: '',
  updatedAt: '',
};

function loadPreferences(): JobAlertPreferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<JobAlertPreferences>;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      liveAutoSync: typeof parsed.liveAutoSync === 'boolean' ? parsed.liveAutoSync : true,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      categories: Array.isArray(parsed.categories)
        ? (parsed.categories as AlertCategoryId[])
        : DEFAULT_PREFS.categories,
      lastSeenIds: Array.isArray(parsed.lastSeenIds)
        ? parsed.lastSeenIds.filter((x): x is string => typeof x === 'string')
        : [],
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : '',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function savePreferencesToStorage(prefs: JobAlertPreferences): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota failures
  }
}

export function playNotificationChime(): void {
  try {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const playTone = (freq: number, startOffset: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.08, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    playTone(659.25, 0, 0.16);
    playTone(880, 0.12, 0.22);

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 600);
  } catch {
    // Ignore audio blocks in restricted iframe contexts
  }
}

function matchesLocalJob(job: JobListing, categories: AlertCategoryId[]): boolean {
  if (categories.length === 0) return true;
  if (categories.includes('matric') && (job.education === 'Matric' || job.education === 'Middle')) {
    return true;
  }
  if (categories.includes('fa_ba') && (job.education === 'FA / FSc' || job.education === 'BA / BSc')) {
    return true;
  }
  if (
    categories.includes('bs_master_tech') &&
    (job.education === 'BS / Master' || job.education === 'Diploma / Technical')
  ) {
    return true;
  }
  if (
    categories.includes('punjab_govt') &&
    job.sector === 'Government'
  ) {
    return true;
  }
  if (
    categories.includes('federal_forces') &&
    (job.department === 'FPSC' ||
      job.department === 'NTS' ||
      job.department === 'Army' ||
      job.department === 'Banks')
  ) {
    return true;
  }
  return false;
}

export async function dispatchBrowserNotification(title: string, body: string): Promise<boolean> {
  try {
    if (typeof window === 'undefined' || typeof Notification === 'undefined') {
      return false;
    }
    if (Notification.permission !== 'granted') {
      return false;
    }
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && typeof reg.showNotification === 'function') {
          await reg.showNotification(title, {
            body,
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
            tag: 'jatt-pak-jobs-alert',
          });
          return true;
        }
      } catch {
        // Fallback to standard Notification constructor below
      }
    }
    new Notification(title, {
      body,
      icon: '/pwa-192x192.png',
      tag: 'jatt-pak-jobs-alert',
    });
    return true;
  } catch {
    return false;
  }
}

export function getBrowserNotificationPermission(): NotificationPermission | 'unsupported' {
  try {
    if (typeof window === 'undefined' || typeof Notification === 'undefined') {
      return 'unsupported';
    }
    return Notification.permission;
  } catch {
    return 'unsupported';
  }
}

const LIVE_PULSE_QUERIES = [
  'Latest Pakistan Government and Private jobs 2026',
  'Latest Europe UK Saudi UAE overseas jobs for Pakistanis 2026',
];

export function useJobAlerts(
  jobs: JobListing[],
  overseasJobs: OverseasJobListing[],
  loaded: boolean,
  onNewDiscoveredJobs?: (newJobs: JobListing[], newOverseas: OverseasJobListing[]) => void
) {
  const [prefs, setPrefs] = useState<JobAlertPreferences>(() => loadPreferences());
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    getBrowserNotificationPermission()
  );
  const [newMatches, setNewMatches] = useState<MatchedAlertItem[]>([]);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [toastAlert, setToastAlert] = useState<{
    title: string;
    subtitle: string;
    count: number;
    kind: 'local' | 'overseas';
  } | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const pulseIdxRef = useRef(0);
  const startupSyncedRef = useRef(false);
  const isSyncingRef = useRef(false);
  const jobsRef = useRef(jobs);
  const overseasJobsRef = useRef(overseasJobs);
  const prefsRef = useRef(prefs);
  const lastNotifiedSigRef = useRef('');

  useEffect(() => {
    jobsRef.current = jobs;
  }, [jobs]);

  useEffect(() => {
    overseasJobsRef.current = overseasJobs;
  }, [overseasJobs]);

  useEffect(() => {
    prefsRef.current = prefs;
  }, [prefs]);

  const computeMatches = useCallback(
    (categories: AlertCategoryId[]): MatchedAlertItem[] => {
      const currentJobs = jobsRef.current;
      const currentOverseas = overseasJobsRef.current;
      const matched: MatchedAlertItem[] = [];
      for (const job of currentJobs) {
        if (matchesLocalJob(job, categories)) {
          matched.push({
            id: job.id,
            title: job.title,
            subtitle: `${job.department} · ${job.sector} · ${job.city}`,
            kind: 'local',
            sector: job.sector,
          });
        }
      }
      if (categories.length === 0 || categories.includes('overseas')) {
        for (const oJob of currentOverseas) {
          matched.push({
            id: oJob.id,
            title: `${oJob.title} (${oJob.country})`,
            subtitle: `${oJob.country} · ${oJob.portalName} · ${oJob.salaryDisplay}`,
            kind: 'overseas',
            sector: oJob.portalName === 'OEC Pakistan' ? 'Government' : 'Private',
          });
        }
      }
      return matched;
    },
    []
  );

  // Recompute unread matches whenever jobs or preferences change
  useEffect(() => {
    if (!loaded) return;
    if (!prefs.enabled) {
      setNewMatches([]);
      return;
    }

    const allMatched = computeMatches(prefs.categories);

    // First-time launch: seed 3 featured unseen alerts (mix of Govt, Private & Overseas)
    if (prefs.lastSeenIds.length === 0 && allMatched.length > 0) {
      const featuredLocal = allMatched.filter((m) => m.kind === 'local').slice(0, 2);
      const featuredOverseas = allMatched.filter((m) => m.kind === 'overseas').slice(0, 1);
      const featured = [...featuredLocal, ...featuredOverseas];
      const featuredIds = new Set(featured.map((f) => f.id));
      const seenRest = allMatched.filter((m) => !featuredIds.has(m.id)).map((m) => m.id);

      const seeded: JobAlertPreferences = {
        ...prefsRef.current,
        lastSeenIds: seenRest,
        updatedAt: new Date().toISOString(),
      };
      lastNotifiedSigRef.current = featured.map((f) => f.id).join(',');
      savePreferencesToStorage(seeded);
      setPrefs(seeded);
      setNewMatches(featured);
      setBannerDismissed(false);
      return;
    }

    const seenSet = new Set(prefs.lastSeenIds);
    const unseen = allMatched.filter((item) => !seenSet.has(item.id));

    if (unseen.length > 0) {
      setNewMatches(unseen);
      setBannerDismissed(false);

      const sig = unseen.map((u) => u.id).join(',');
      if (sig && sig !== lastNotifiedSigRef.current) {
        lastNotifiedSigRef.current = sig;
        const preview = unseen
          .slice(0, 2)
          .map((m) => m.title)
          .join(' • ');
        dispatchBrowserNotification(
          `New Jobs Available! (${unseen.length})`,
          `${preview}${unseen.length > 2 ? ` +${unseen.length - 2} more` : ''}`
        );
      }
    } else {
      setNewMatches([]);
    }
  }, [
    loaded,
    jobs,
    overseasJobs,
    prefs.enabled,
    prefs.categories,
    prefs.lastSeenIds,
    computeMatches,
  ]);

  const notifyArrival = useCallback(async (arrived: MatchedAlertItem[]) => {
    if (arrived.length === 0) return;
    const top = arrived[0];
    setToastAlert({
      title:
        arrived.length === 1
          ? 'New Job Alert!'
          : `${arrived.length} New Global & Pakistan Jobs!`,
      subtitle: `${top.title} · ${top.subtitle}`,
      count: arrived.length,
      kind: top.kind,
    });

    if (prefsRef.current.soundEnabled) {
      playNotificationChime();
    }

    await dispatchBrowserNotification(
      `New Jobs Available! (${arrived.length})`,
      `${top.title} — ${top.subtitle}`
    );
  }, []);

  // Sync latest jobs from server feed and optional AI live discovery
  const syncLatestJobs = useCallback(
    async (options: { triggerLiveAi?: boolean; silent?: boolean } = {}) => {
      if (isSyncingRef.current) return;
      isSyncingRef.current = true;
      setIsSyncing(true);

      const currentJobs = jobsRef.current;
      const currentOverseas = overseasJobsRef.current;
      const existingIds = new Set([
        ...currentJobs.map((j) => j.id),
        ...currentOverseas.map((o) => o.id),
      ]);
      const discoveredJobs: JobListing[] = [];
      const discoveredOverseas: OverseasJobListing[] = [];

      try {
        // 1. Check /api/jobs/latest if Express server is available
        try {
          const res = await fetch('/api/jobs/latest');
          const cType = res.headers.get('content-type') || '';
          if (res.ok && cType.includes('application/json')) {
            const feed = (await res.json()) as {
              jobs?: JobListing[];
              overseasJobs?: OverseasJobListing[];
            };
            for (const j of feed.jobs || []) {
              if (j?.id && !existingIds.has(j.id)) {
                existingIds.add(j.id);
                discoveredJobs.push(j);
              }
            }
            for (const o of feed.overseasJobs || []) {
              if (o?.id && !existingIds.has(o.id)) {
                existingIds.add(o.id);
                discoveredOverseas.push(o);
              }
            }
          }
        } catch {
          // Static hosting without Express backend
        }

        // 2. Live AI pulse check (when triggered by Live Auto-Sync or manual Sync button)
        if (options.triggerLiveAi) {
          const pulseQuery =
            LIVE_PULSE_QUERIES[pulseIdxRef.current % LIVE_PULSE_QUERIES.length];
          pulseIdxRef.current += 1;

          try {
            const aiResult = await runSmartJobFinder(
              { query: pulseQuery },
              currentJobs,
              currentOverseas
            );
            const existingTitles = new Set(currentJobs.map((j) => j.title.toLowerCase()));
            for (const aiJob of aiResult.jobs) {
              if (
                aiJob.isAiResult &&
                !existingIds.has(aiJob.id) &&
                !existingTitles.has(aiJob.title.toLowerCase())
              ) {
                existingIds.add(aiJob.id);
                existingTitles.add(aiJob.title.toLowerCase());
                discoveredJobs.push(aiJob);
              }
            }
          } catch {
            // Keep quiet if live AI pulse is unavailable
          }
        }

        if ((discoveredJobs.length > 0 || discoveredOverseas.length > 0) && onNewDiscoveredJobs) {
          onNewDiscoveredJobs(discoveredJobs, discoveredOverseas);
          const arrived: MatchedAlertItem[] = [
            ...discoveredJobs.map((j) => ({
              id: j.id,
              title: j.title,
              subtitle: `${j.department} · ${j.sector} · ${j.city}`,
              kind: 'local' as const,
              sector: j.sector,
            })),
            ...discoveredOverseas.map((o) => ({
              id: o.id,
              title: `${o.title} (${o.country})`,
              subtitle: `${o.country} · ${o.portalName}`,
              kind: 'overseas' as const,
            })),
          ];
          await notifyArrival(arrived);
        } else if (!options.silent) {
          const allCurrent = computeMatches(prefsRef.current.categories);
          const sample = allCurrent.slice(0, 3);
          if (sample.length > 0) {
            setNewMatches(sample);
            setBannerDismissed(false);
            await notifyArrival(sample);
          }
        }

        setPrefs((prev) => {
          const nextPrefs: JobAlertPreferences = {
            ...prev,
            lastSyncedAt: new Date().toISOString(),
          };
          savePreferencesToStorage(nextPrefs);
          return nextPrefs;
        });
      } finally {
        isSyncingRef.current = false;
        setIsSyncing(false);
      }
    },
    [onNewDiscoveredJobs, notifyArrival, computeMatches]
  );

  // Automatic startup sync + periodic Live Auto-Sync every 3 minutes
  useEffect(() => {
    if (!loaded || !prefs.enabled) return;

    if (!startupSyncedRef.current) {
      startupSyncedRef.current = true;
      syncLatestJobs({ triggerLiveAi: false, silent: true }).catch(() => {});
    }

    if (!prefs.liveAutoSync) return;

    const intervalId = window.setInterval(() => {
      syncLatestJobs({ triggerLiveAi: true, silent: true }).catch(() => {});
    }, AUTO_SYNC_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [loaded, prefs.enabled, prefs.liveAutoSync, syncLatestJobs]);

  const requestPermission = async (): Promise<NotificationPermission | 'unsupported'> => {
    try {
      if (
        typeof window === 'undefined' ||
        typeof Notification === 'undefined' ||
        typeof Notification.requestPermission !== 'function'
      ) {
        setPermission('unsupported');
        return 'unsupported';
      }
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    } catch {
      const fallback = getBrowserNotificationPermission();
      setPermission(fallback);
      return fallback;
    }
  };

  const savePreferences = (
    enabled: boolean,
    categories: AlertCategoryId[],
    liveAutoSync: boolean = prefs.liveAutoSync,
    soundEnabled: boolean = prefs.soundEnabled
  ) => {
    const next: JobAlertPreferences = {
      ...prefs,
      enabled,
      liveAutoSync,
      soundEnabled,
      categories,
      updatedAt: new Date().toISOString(),
    };
    savePreferencesToStorage(next);
    setPrefs(next);
    if (!enabled) {
      setNewMatches([]);
      setToastAlert(null);
    }
  };

  const markAllRead = () => {
    setBannerDismissed(true);
    setToastAlert(null);
    const allIds = Array.from(
      new Set([
        ...prefs.lastSeenIds,
        ...newMatches.map((m) => m.id),
        ...jobs.map((j) => j.id),
        ...overseasJobs.map((o) => o.id),
      ])
    );
    const next: JobAlertPreferences = {
      ...prefs,
      lastSeenIds: allIds,
      updatedAt: new Date().toISOString(),
    };
    savePreferencesToStorage(next);
    setPrefs(next);
    setNewMatches([]);
  };

  const dismissBanner = () => {
    markAllRead();
  };

  const dismissToast = () => {
    setToastAlert(null);
  };

  const sendTestAlert = async () => {
    const allMatched = computeMatches(prefs.categories);
    const sample = allMatched.slice(0, 3);
    if (sample.length > 0) {
      setNewMatches(sample);
      setBannerDismissed(false);
      await notifyArrival(sample);
    }
  };

  const activeMatches = bannerDismissed ? [] : newMatches;

  return {
    prefs,
    permission,
    newMatches: activeMatches,
    toastAlert,
    isSyncing,
    requestPermission,
    savePreferences,
    markAllRead,
    dismissBanner,
    dismissToast,
    sendTestAlert,
    syncLatestJobs,
  };
}
