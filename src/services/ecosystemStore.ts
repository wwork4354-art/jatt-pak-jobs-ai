import type { EcosystemAppItem, EcosystemBadgeTone, EcosystemTier } from '../types/jobs';

const ECOSYSTEM_LINKS_V2_KEY = 'jpj_ecosystem_apps_v2';
const LEGACY_V1_KEY = 'jpj_ecosystem_apps_v1';

export const DEFAULT_ECOSYSTEM_APPS: EcosystemAppItem[] = [
  // 1. Totally Free Apps (100% Free Forever)
  {
    id: 'jatt-edu-ai',
    name: 'Jatt Free Educational Complex AI',
    tier: 'free',
    badge: '100% FREE',
    badgeTone: 'free',
    url: 'https://vercel.app',
    description: 'Free AI Education & Courses for Everyone',
  },
  {
    id: 'jatt-vibereels',
    name: 'Jatt VibeReels',
    tier: 'free',
    badge: '100% FREE',
    badgeTone: 'free',
    url: '#',
    description: 'Short Videos, MOVIX & Entertainment App',
  },

  // 2. Strictly Paid App (NO Free Trial)
  {
    id: 'jatt-ai-shop',
    name: 'Jatt AI Shop',
    tier: 'paid',
    badge: '100% PAID • Rs. 300/mo',
    badgeTone: 'paid',
    priceLabel: 'Rs. 300/mo',
    url: 'https://vercel.app',
    description: 'AI Shop Posters & Video Ads in Urdu & English (Strictly Paid — No Free Trial)',
  },

  // 3. Paid Apps with 1-Month Free Trial Offer
  {
    id: 'jatt-pak-jobs-ai',
    name: 'Jatt Pak Jobs AI',
    tier: 'trial',
    badge: '1 MONTH FREE TRIAL • Rs. 500/mo',
    badgeTone: 'trial',
    priceLabel: 'Rs. 500/mo',
    url: 'https://vercel.app',
    description: 'Pakistan Govt, Private & Overseas Jobs + Live Gemini & Groq AI Finder',
  },
  {
    id: 'jatt-cinegen-ai',
    name: 'Jatt CineGen AI',
    tier: 'trial',
    badge: '1 MONTH FREE TRIAL',
    badgeTone: 'trial',
    url: 'https://vercel.app',
    description: 'AI Video, Image & Media Generator',
  },
  {
    id: 'jatt-shree-screen',
    name: 'Jatt Shree Screen',
    tier: 'trial',
    badge: '1 MONTH FREE TRIAL',
    badgeTone: 'trial',
    url: '#',
    description: 'Movies, Dramas & Live Screen Hub',
  },
];

export function sanitizeEditableAppUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '#') return '#';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '#';
  } catch {
    return '#';
  }
}

export function getLaunchableUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '#') return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function inferBadgeTone(badge: string, tier: EcosystemTier): EcosystemBadgeTone {
  const b = badge.toLowerCase();
  if (tier === 'paid' || b.includes('100% paid')) return 'paid';
  if (tier === 'trial' || b.includes('trial')) return 'trial';
  if (tier === 'free' || b.includes('free')) return 'free';
  return tier;
}

export function loadEcosystemApps(): EcosystemAppItem[] {
  try {
    const rawV2 = window.localStorage.getItem(ECOSYSTEM_LINKS_V2_KEY);
    if (rawV2) {
      const saved = JSON.parse(rawV2) as Partial<EcosystemAppItem>[];
      if (Array.isArray(saved) && saved.length > 0) {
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
            badgeTone: inferBadgeTone(badge, def.tier),
            url:
              typeof override.url === 'string'
                ? sanitizeEditableAppUrl(override.url)
                : def.url,
            description:
              typeof override.description === 'string' && override.description.trim()
                ? override.description.trim()
                : def.description,
          };
        });
      }
    }

    // Carry over any custom URLs previously saved in v1 without overriding new v2 tier badges
    const rawV1 = window.localStorage.getItem(LEGACY_V1_KEY);
    if (rawV1) {
      const legacy = JSON.parse(rawV1) as Partial<EcosystemAppItem>[];
      if (Array.isArray(legacy)) {
        const v1Map = new Map(legacy.map((item) => [item.id, item]));
        return DEFAULT_ECOSYSTEM_APPS.map((def) => {
          const old = v1Map.get(def.id);
          if (!old || typeof old.url !== 'string') return def;
          const safe = sanitizeEditableAppUrl(old.url);
          if (safe !== '#' && safe !== 'https://vercel.app/') {
            return { ...def, url: safe };
          }
          return def;
        });
      }
    }

    return DEFAULT_ECOSYSTEM_APPS;
  } catch {
    return DEFAULT_ECOSYSTEM_APPS;
  }
}

export function saveEcosystemApps(apps: EcosystemAppItem[]): EcosystemAppItem[] {
  const sanitized = apps.map((app) => {
    const def = DEFAULT_ECOSYSTEM_APPS.find((d) => d.id === app.id);
    const tier = def?.tier ?? app.tier;
    const badge = app.badge.trim() || def?.badge || '100% FREE';
    return {
      ...app,
      tier,
      badge,
      badgeTone: inferBadgeTone(badge, tier),
      url: sanitizeEditableAppUrl(app.url),
      description: app.description.trim() || def?.description || '',
    };
  });
  try {
    window.localStorage.setItem(ECOSYSTEM_LINKS_V2_KEY, JSON.stringify(sanitized));
  } catch {
    // ignore storage errors
  }
  return sanitized;
}

export function resetEcosystemApps(): EcosystemAppItem[] {
  try {
    window.localStorage.removeItem(ECOSYSTEM_LINKS_V2_KEY);
  } catch {
    // ignore storage errors
  }
  return DEFAULT_ECOSYSTEM_APPS;
}
