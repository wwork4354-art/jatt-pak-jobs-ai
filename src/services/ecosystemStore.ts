import type { EcosystemAppItem, EcosystemBadgeTone } from '../types/jobs';

const ECOSYSTEM_LINKS_KEY = 'jpj_ecosystem_apps_v1';

export const DEFAULT_ECOSYSTEM_APPS: EcosystemAppItem[] = [
  {
    id: 'jatt-edu-ai',
    name: 'Jatt Free Educational Complex AI',
    badge: 'FREE',
    badgeTone: 'free',
    url: 'https://vercel.app',
    description: 'Free AI Education & Courses for Everyone',
  },
  {
    id: 'jatt-vibereels',
    name: 'Jatt VibeReels',
    badge: 'FREE',
    badgeTone: 'free',
    url: '',
    description: 'Short Videos, MOVIX & Entertainment App',
  },
  {
    id: 'jatt-ai-shop',
    name: 'Jatt AI Shop',
    badge: 'PRO Rs. 300/mo',
    badgeTone: 'pro',
    url: 'https://vercel.app',
    description: 'AI Shop Posters & Video Ads in Urdu & English',
  },
  {
    id: 'jatt-cinegen-ai',
    name: 'Jatt CineGen AI',
    badge: 'AI STUDIO',
    badgeTone: 'studio',
    url: 'https://vercel.app',
    description: 'AI Video, Image & Media Generator',
  },
  {
    id: 'jatt-shree-screen',
    name: 'Jatt Shree Screen',
    badge: 'NEW',
    badgeTone: 'new',
    url: '',
    description: 'Movies, Dramas & Live Screen Hub',
  },
];

export function sanitizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function inferBadgeTone(badge: string): EcosystemBadgeTone {
  const b = badge.toLowerCase();
  if (b.includes('pro') || b.includes('rs') || b.includes('paid')) return 'pro';
  if (b.includes('studio') || b.includes('ai')) return 'studio';
  if (b.includes('new')) return 'new';
  return 'free';
}

export function loadEcosystemApps(): EcosystemAppItem[] {
  try {
    const raw = window.localStorage.getItem(ECOSYSTEM_LINKS_KEY);
    if (!raw) return DEFAULT_ECOSYSTEM_APPS;
    const saved = JSON.parse(raw) as Partial<EcosystemAppItem>[];
    if (!Array.isArray(saved) || saved.length === 0) return DEFAULT_ECOSYSTEM_APPS;

    const savedMap = new Map(saved.map((item) => [item.id, item]));
    return DEFAULT_ECOSYSTEM_APPS.map((def) => {
      const override = savedMap.get(def.id);
      if (!override) return def;
      const badge =
        typeof override.badge === 'string' && override.badge.trim()
          ? override.badge.trim()
          : def.badge;
      return {
        ...def,
        name:
          typeof override.name === 'string' && override.name.trim()
            ? override.name.trim()
            : def.name,
        badge,
        badgeTone: inferBadgeTone(badge),
        url: typeof override.url === 'string' ? sanitizeExternalUrl(override.url) : def.url,
        description:
          typeof override.description === 'string' && override.description.trim()
            ? override.description.trim()
            : def.description,
      };
    });
  } catch {
    return DEFAULT_ECOSYSTEM_APPS;
  }
}

export function saveEcosystemApps(apps: EcosystemAppItem[]): EcosystemAppItem[] {
  const sanitized = apps.map((app) => ({
    ...app,
    badge: app.badge.trim() || 'FREE',
    badgeTone: inferBadgeTone(app.badge),
    url: sanitizeExternalUrl(app.url),
    description: app.description.trim(),
  }));
  try {
    window.localStorage.setItem(ECOSYSTEM_LINKS_KEY, JSON.stringify(sanitized));
  } catch {
    // ignore storage errors
  }
  return sanitized;
}

export function resetEcosystemApps(): EcosystemAppItem[] {
  try {
    window.localStorage.removeItem(ECOSYSTEM_LINKS_KEY);
  } catch {
    // ignore storage errors
  }
  return DEFAULT_ECOSYSTEM_APPS;
}
