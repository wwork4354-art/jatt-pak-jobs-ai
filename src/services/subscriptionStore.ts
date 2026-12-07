import type {
  GeneratedCodeRecord,
  PaymentRequestRecord,
  SubscriptionRecord,
  SubscriptionStatus,
} from '../types/jobs';

export const SUBSCRIPTION_FEE_PKR = 500;
export const PAYMENT_ACCOUNT_DISPLAY = '0321-4383976';
export const PAYMENT_WHATSAPP_NUMBER = '923214383976';
export const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000; // 720 hours

const SUBSCRIPTION_KEY = 'jpj_subscription_v1';
const PAYMENT_REQUESTS_KEY = 'jpj_payment_requests_v1';
const GENERATED_CODES_KEY = 'jpj_generated_codes_v1';
const USED_CODES_KEY = 'jpj_used_codes_v1';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const SIGNATURE_SALT = 'PUNJABI-JATT-30D-PKR500';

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
    // ignore storage errors
  }
}

function fnv1aHash(input: string, seed: number): number {
  let h = seed >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function computeCodeSignature(nonce: string): string {
  const payload = `${SIGNATURE_SALT}:${nonce}`;
  const h1 = fnv1aHash(payload, 2166136261);
  const h2 = fnv1aHash(`${nonce}:${SIGNATURE_SALT}`, 3735928559);
  const c0 = CODE_ALPHABET[(h1 >>> 0) % CODE_ALPHABET.length];
  const c1 = CODE_ALPHABET[(h1 >>> 10) % CODE_ALPHABET.length];
  const c2 = CODE_ALPHABET[(h2 >>> 0) % CODE_ALPHABET.length];
  const c3 = CODE_ALPHABET[(h2 >>> 10) % CODE_ALPHABET.length];
  return `${c0}${c1}${c2}${c3}`;
}

function randomNonce4(): string {
  const bytes = new Uint8Array(4);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 4; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return out;
}

export function generate30DayCode(forName?: string, forMobile?: string): GeneratedCodeRecord {
  const nonce = randomNonce4();
  const sig = computeCodeSignature(nonce);
  const code = `JATT-30D-${nonce}-${sig}`;

  const record: GeneratedCodeRecord = {
    code,
    forName: forName?.trim() || undefined,
    forMobile: forMobile?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };

  const existing = readJson<GeneratedCodeRecord[]>(GENERATED_CODES_KEY, []);
  writeJson(GENERATED_CODES_KEY, [record, ...existing].slice(0, 50));
  return record;
}

export function loadGeneratedCodes(): GeneratedCodeRecord[] {
  return readJson<GeneratedCodeRecord[]>(GENERATED_CODES_KEY, []);
}

export function isValidActivationCodeFormat(rawCode: string): { valid: boolean; normalized: string } {
  const normalized = rawCode.trim().toUpperCase().replace(/\s+/g, '');
  const match = normalized.match(/^JATT-30D-([A-Z2-9]{4})-([A-Z2-9]{4})$/);
  if (!match) {
    return { valid: false, normalized };
  }
  const [, nonce, sig] = match;
  return {
    valid: computeCodeSignature(nonce) === sig,
    normalized,
  };
}

export function getSubscriptionSnapshot(now = Date.now()): {
  status: SubscriptionStatus;
  record: SubscriptionRecord | null;
  remainingMs: number;
  remainingDays: number;
} {
  const record = readJson<SubscriptionRecord | null>(SUBSCRIPTION_KEY, null);
  if (!record || typeof record.expiresAt !== 'number' || typeof record.activatedAt !== 'number') {
    return { status: 'none', record: null, remainingMs: 0, remainingDays: 0 };
  }

  const remainingMs = record.expiresAt - now;
  if (remainingMs <= 0) {
    return { status: 'expired', record, remainingMs: 0, remainingDays: 0 };
  }

  const remainingDays = Math.max(1, Math.ceil(remainingMs / (24 * 60 * 60 * 1000)));
  return { status: 'active', record, remainingMs, remainingDays };
}

export function redeemActivationCode(
  rawCode: string,
  subscriberName?: string,
  mobileNumber?: string
): { ok: true; record: SubscriptionRecord } | { ok: false; error: string } {
  const { valid, normalized } = isValidActivationCodeFormat(rawCode);
  if (!valid) {
    return {
      ok: false,
      error:
        'Invalid 30-Day Activation Code. Please check the code sent by Admin on WhatsApp (e.g. JATT-30D-XXXX-XXXX).',
    };
  }

  const usedCodes = readJson<string[]>(USED_CODES_KEY, []);
  const current = getSubscriptionSnapshot();
  if (usedCodes.includes(normalized) && current.record?.codeUsed === normalized && current.status === 'expired') {
    return {
      ok: false,
      error:
        'This 30-Day Activation Code has expired. Send Rs. 500 to 0321-4383976 to receive a new renewal code.',
    };
  }

  const now = Date.now();
  const record: SubscriptionRecord = {
    activatedAt: now,
    expiresAt: now + THIRTY_DAYS_MS,
    subscriberName: subscriberName?.trim() || undefined,
    mobileNumber: mobileNumber?.trim() || undefined,
    codeUsed: normalized,
    method: 'code',
  };

  writeJson(SUBSCRIPTION_KEY, record);
  if (!usedCodes.includes(normalized)) {
    writeJson(USED_CODES_KEY, [...usedCodes, normalized]);
  }
  return { ok: true, record };
}

export function loadPaymentRequests(): PaymentRequestRecord[] {
  return readJson<PaymentRequestRecord[]>(PAYMENT_REQUESTS_KEY, []);
}

export function submitPaymentRequest(input: {
  fullName: string;
  mobileNumber: string;
  transactionId: string;
}): PaymentRequestRecord {
  const requests = loadPaymentRequests();
  const record: PaymentRequestRecord = {
    id: `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    fullName: input.fullName.trim(),
    mobileNumber: input.mobileNumber.trim(),
    transactionId: input.transactionId.trim(),
    submittedAt: new Date().toISOString(),
    status: 'pending',
  };
  writeJson(PAYMENT_REQUESTS_KEY, [record, ...requests].slice(0, 100));
  return record;
}

export function approvePaymentRequest(requestId: string): {
  updatedRequest: PaymentRequestRecord | null;
  subscription: SubscriptionRecord | null;
} {
  const requests = loadPaymentRequests();
  const target = requests.find((r) => r.id === requestId);
  if (!target) {
    return { updatedRequest: null, subscription: null };
  }

  const generated = generate30DayCode(target.fullName, target.mobileNumber);
  const now = Date.now();
  const subscription: SubscriptionRecord = {
    activatedAt: now,
    expiresAt: now + THIRTY_DAYS_MS,
    subscriberName: target.fullName,
    mobileNumber: target.mobileNumber,
    codeUsed: generated.code,
    method: 'admin_approval',
  };

  const updatedRequest: PaymentRequestRecord = {
    ...target,
    status: 'approved',
    issuedCode: generated.code,
    approvedAt: new Date(now).toISOString(),
  };

  writeJson(
    PAYMENT_REQUESTS_KEY,
    requests.map((r) => (r.id === requestId ? updatedRequest : r))
  );
  writeJson(SUBSCRIPTION_KEY, subscription);

  const usedCodes = readJson<string[]>(USED_CODES_KEY, []);
  if (!usedCodes.includes(generated.code)) {
    writeJson(USED_CODES_KEY, [...usedCodes, generated.code]);
  }

  return { updatedRequest, subscription };
}

export function rejectPaymentRequest(requestId: string): void {
  const requests = loadPaymentRequests();
  writeJson(
    PAYMENT_REQUESTS_KEY,
    requests.map((r) => (r.id === requestId ? { ...r, status: 'rejected' } : r))
  );
}

export function deletePaymentRequest(requestId: string): void {
  const requests = loadPaymentRequests();
  writeJson(
    PAYMENT_REQUESTS_KEY,
    requests.filter((r) => r.id !== requestId)
  );
}

export function clearTestSubscription(): void {
  try {
    window.localStorage.removeItem(SUBSCRIPTION_KEY);
  } catch {
    // ignore
  }
}

export function simulateExpiredSubscriptionForTest(): void {
  const now = Date.now();
  const expired: SubscriptionRecord = {
    activatedAt: now - THIRTY_DAYS_MS - 60_000,
    expiresAt: now - 60_000,
    subscriberName: 'Test Renewal User',
    mobileNumber: '0300-0000000',
    method: 'admin_approval',
  };
  writeJson(SUBSCRIPTION_KEY, expired);
}
