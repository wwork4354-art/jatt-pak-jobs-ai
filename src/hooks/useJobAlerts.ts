import { useCallback, useEffect, useState } from 'react';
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
    description: 'Police Constable, Army Soldier, Driver, Naib Qasid',
  },
  {
    id: 'fa_ba',
    labelEn: 'FA / FSc & BA / BSc Jobs',
    labelUr: 'انٹرمیڈیٹ اور بی اے نوکریاں',
    description: 'PPSC Assistant, Teaching PST, NADRA, Bank MTO',
  },
  {
    id: 'bs_master_tech',
    labelEn: 'BS / Master & Diploma / Tech',
    labelUr: 'ماسٹرز اور ٹیکنیکل ڈپلومہ',
    description: 'FPSC BS-16/17, IT Officer, WAPDA DAE Technician',
  },
  {
    id: 'punjab_govt',
    labelEn: 'Punjab Govt & PPSC',
    labelUr: 'پنجاب سرکاری و پی پی ایس سی',
    description: 'All Punjab Provincial & Police vacancies',
  },
  {
    id: 'federal_forces',
    labelEn: 'Federal Govt, FPSC, NTS & Army',
    labelUr: 'وفاقی، ایف پی ایس سی، این ٹی ایس و فوج',
    description: 'Federal departments, testing agencies & defence',
  },
  {
    id: 'overseas',
    labelEn: 'Overseas Jobs (Saudi, UAE, OEC)',
    labelUr: 'بیرون ملک نوکریاں (سعودی، دبئی، OEC)',
    description: 'Verified foreign jobs via OEC, BE&OE, Bayt & LinkedIn',
  },
];

export interface JobAlertPreferences {
  enabled: boolean;
  categories: AlertCategoryId[];
  lastSeenIds: string[];
  updatedAt: string;
}

export interface MatchedAlertItem {
  id: string;
  title: string;
  subtitle: string;
  kind: 'local' | 'overseas';
}

const STORAGE_KEY = 'jpj_job_alerts_v1';

const DEFAULT_PREFS: JobAlertPreferences = {
  enabled: false,
  categories: ['matric', 'punjab_govt', 'overseas'],
  lastSeenIds: [],
  updatedAt: '',
};

function loadPreferences(): JobAlertPreferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<JobAlertPreferences>;
    return {
      enabled: Boolean(parsed.enabled),
      categories: Array.isArray(parsed.categories)
        ? (parsed.categories as AlertCategoryId[])
        : DEFAULT_PREFS.categories,
      lastSeenIds: Array.isArray(parsed.lastSeenIds)
        ? parsed.lastSeenIds.filter((x): x is string => typeof x === 'string')
        : [],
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
    job.province === 'Punjab' &&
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
        // Fallback to standard Notification constructor below if service worker is unavailable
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

export function useJobAlerts(
  jobs: JobListing[],
  overseasJobs: OverseasJobListing[],
  loaded: boolean
) {
  const [prefs, setPrefs] = useState<JobAlertPreferences>(() => loadPreferences());
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    getBrowserNotificationPermission()
  );
  const [newMatches, setNewMatches] = useState<MatchedAlertItem[]>([]);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const computeMatches = useCallback(
    (categories: AlertCategoryId[]): MatchedAlertItem[] => {
      const matched: MatchedAlertItem[] = [];
      for (const job of jobs) {
        if (matchesLocalJob(job, categories)) {
          matched.push({
            id: job.id,
            title: job.title,
            subtitle: `${job.department} · ${job.education} · ${job.province}`,
            kind: 'local',
          });
        }
      }
      if (categories.length === 0 || categories.includes('overseas')) {
        for (const oJob of overseasJobs) {
          matched.push({
            id: oJob.id,
            title: oJob.title,
            subtitle: `${oJob.country} · ${oJob.portalName}`,
            kind: 'overseas',
          });
        }
      }
      return matched;
    },
    [jobs, overseasJobs]
  );

  // Automatically check for new jobs on every app open / refresh when alerts are enabled
  useEffect(() => {
    if (!loaded) return;
    if (!prefs.enabled) return;

    const allMatched = computeMatches(prefs.categories);
    const seenSet = new Set(prefs.lastSeenIds);
    const unseen = allMatched.filter((item) => !seenSet.has(item.id));

    if (unseen.length > 0) {
      setNewMatches(unseen);
      setBannerDismissed(false);

      const preview = unseen
        .slice(0, 2)
        .map((m) => m.title)
        .join(' • ');
      dispatchBrowserNotification(
        `New Jobs Available! (${unseen.length})`,
        `${preview}${unseen.length > 2 ? ` +${unseen.length - 2} more` : ''}`
      );
    }
  }, [loaded, prefs.enabled, prefs.categories, prefs.lastSeenIds, computeMatches]);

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

  const savePreferences = (enabled: boolean, categories: AlertCategoryId[]) => {
    const allMatched = computeMatches(categories);
    // Keep all current IDs seen so only new arrivals (or explicit checks) notify on future reloads,
    // except if user just turned alerts on for the first time with 0 previous seen IDs, highlight the latest 2!
    const existingIds = allMatched.map((m) => m.id);
    const initialSeen =
      prefs.lastSeenIds.length === 0 && enabled
        ? existingIds.slice(2)
        : Array.from(new Set([...prefs.lastSeenIds, ...existingIds]));

    const next: JobAlertPreferences = {
      enabled,
      categories,
      lastSeenIds: initialSeen,
      updatedAt: new Date().toISOString(),
    };
    savePreferencesToStorage(next);
    setPrefs(next);
    if (!enabled) {
      setNewMatches([]);
    }
  };

  const dismissBanner = () => {
    setBannerDismissed(true);
    const allIds = Array.from(
      new Set([...prefs.lastSeenIds, ...newMatches.map((m) => m.id)])
    );
    const next: JobAlertPreferences = {
      ...prefs,
      lastSeenIds: allIds,
      updatedAt: new Date().toISOString(),
    };
    savePreferencesToStorage(next);
    setPrefs(next);
  };

  const sendTestAlert = async () => {
    const allMatched = computeMatches(prefs.categories);
    const sample = allMatched.slice(0, 3);
    if (sample.length > 0) {
      setNewMatches(sample);
      setBannerDismissed(false);
      await dispatchBrowserNotification(
        'New Jobs Available! — Jatt Pak Jobs AI',
        sample[0].title
      );
    }
  };

  return {
    prefs,
    permission,
    newMatches: bannerDismissed ? [] : newMatches,
    requestPermission,
    savePreferences,
    dismissBanner,
    sendTestAlert,
  };
}
