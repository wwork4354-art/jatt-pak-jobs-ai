import { INITIAL_OVERSEAS_JOBS, INITIAL_PAK_JOBS } from '../data/initialJobs';
import type { AdminAuthMode, JobListing, OverseasJobListing } from '../types/jobs';

const CUSTOM_JOBS_KEY = 'jpj_custom_jobs_v1';
const DELETED_JOB_IDS_KEY = 'jpj_deleted_job_ids_v1';
const ADMIN_CRED_KEY = 'jpj_admin_cred_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, val: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage failures
  }
}

export function loadAllPakJobs(): JobListing[] {
  const customJobs = readJson<JobListing[]>(CUSTOM_JOBS_KEY, []);
  const deletedIds = new Set(readJson<string[]>(DELETED_JOB_IDS_KEY, []));

  const mergedMap = new Map<string, JobListing>();
  for (const job of INITIAL_PAK_JOBS) {
    if (!deletedIds.has(job.id)) {
      mergedMap.set(job.id, job);
    }
  }
  for (const job of customJobs) {
    if (!deletedIds.has(job.id)) {
      mergedMap.set(job.id, job);
    }
  }

  return Array.from(mergedMap.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function loadAllOverseasJobs(): OverseasJobListing[] {
  return [...INITIAL_OVERSEAS_JOBS];
}

export function saveLocalJob(
  data: Omit<JobListing, 'id' | 'createdAt'>,
  existingId?: string | null
): JobListing {
  const customJobs = readJson<JobListing[]>(CUSTOM_JOBS_KEY, []);
  const deletedIds = readJson<string[]>(DELETED_JOB_IDS_KEY, []);

  if (existingId) {
    const existingFromInitial = INITIAL_PAK_JOBS.find((j) => j.id === existingId);
    const existingFromCustom = customJobs.find((j) => j.id === existingId);
    const updated: JobListing = {
      ...data,
      id: existingId,
      createdAt:
        existingFromCustom?.createdAt ||
        existingFromInitial?.createdAt ||
        new Date().toISOString(),
    };
    const nextCustom = [
      updated,
      ...customJobs.filter((j) => j.id !== existingId),
    ];
    writeJson(CUSTOM_JOBS_KEY, nextCustom);
    if (deletedIds.includes(existingId)) {
      writeJson(
        DELETED_JOB_IDS_KEY,
        deletedIds.filter((id) => id !== existingId)
      );
    }
    return updated;
  }

  const slug = data.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);

  const created: JobListing = {
    ...data,
    id: `${slug || 'job'}-${Date.now().toString(36)}`,
    createdAt: new Date().toISOString(),
    isAiResult: false,
  };

  writeJson(CUSTOM_JOBS_KEY, [created, ...customJobs]);
  return created;
}

export function deleteLocalJob(id: string): void {
  const customJobs = readJson<JobListing[]>(CUSTOM_JOBS_KEY, []);
  writeJson(
    CUSTOM_JOBS_KEY,
    customJobs.filter((j) => j.id !== id)
  );
  const deletedIds = readJson<string[]>(DELETED_JOB_IDS_KEY, []);
  if (!deletedIds.includes(id)) {
    writeJson(DELETED_JOB_IDS_KEY, [...deletedIds, id]);
  }
}

function getEnvAdminPassword(): string {
  const fromVite = import.meta.env.VITE_ADMIN_PASSWORD;
  if (typeof fromVite === 'string' && fromVite.trim()) {
    return fromVite.trim();
  }
  try {
    if (typeof process !== 'undefined' && process.env) {
      const fromProcess = process.env.ADMIN_PASSWORD || process.env.VITE_ADMIN_PASSWORD;
      if (typeof fromProcess === 'string' && fromProcess.trim()) {
        return fromProcess.trim();
      }
    }
  } catch {
    // ignore
  }
  return '';
}

interface StoredCred {
  salt: string;
  hash: string;
}

async function sha256Hex(value: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const bytes = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic digest if Web Crypto subtle is unavailable
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export function getClientAdminMode(): AdminAuthMode {
  if (getEnvAdminPassword()) return 'env';
  const stored = readJson<StoredCred | null>(ADMIN_CRED_KEY, null);
  return stored?.hash ? 'claimed' : 'unclaimed';
}

export async function claimClientAdminPassword(
  password: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (getClientAdminMode() !== 'unclaimed') {
    return { ok: false, error: 'Admin password is already configured.' };
  }
  if (password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters long.' };
  }
  const salt = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const hash = await sha256Hex(`${salt}:${password}`);
  writeJson(ADMIN_CRED_KEY, { salt, hash });
  return { ok: true };
}

export async function verifyClientAdminPassword(password: string): Promise<boolean> {
  const envPass = getEnvAdminPassword();
  if (envPass) {
    return password === envPass;
  }
  const stored = readJson<StoredCred | null>(ADMIN_CRED_KEY, null);
  if (!stored?.hash) return false;
  const candidate = await sha256Hex(`${stored.salt}:${password}`);
  return candidate === stored.hash;
}
