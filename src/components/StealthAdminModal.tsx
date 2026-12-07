import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Link2,
  Lock,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  getLaunchableUrl,
  resetEcosystemApps,
  sanitizeEditableAppUrl,
  saveEcosystemApps,
} from '../services/ecosystemStore';
import {
  claimClientAdminPassword,
  deleteLocalJob,
  getClientAdminMode,
  saveLocalJob,
  verifyClientAdminPassword,
} from '../services/localJobsStore';
import {
  approvePaymentRequest,
  clearTestSubscription,
  deletePaymentRequest,
  generate30DayCode,
  getSubscriptionSnapshot,
  loadGeneratedCodes,
  loadPaymentRequests,
  rejectPaymentRequest,
  simulateExpiredSubscriptionForTest,
} from '../services/subscriptionStore';
import {
  DEPARTMENTS,
  EDUCATION_LEVELS,
  PROVINCES,
  type AdminAuthMode,
  type Department,
  type EcosystemAppItem,
  type EducationLevel,
  type GeneratedCodeRecord,
  type JobListing,
  type PaymentRequestRecord,
  type Province,
  type Sector,
} from '../types/jobs';

interface StealthAdminModalProps {
  open: boolean;
  onClose: () => void;
  isAuthenticated: boolean;
  onAuthenticated: () => void;
  onLogout: () => void;
  jobs: JobListing[];
  onJobsChanged: () => void;
  ecosystemApps: EcosystemAppItem[];
  onEcosystemChanged: (nextApps: EcosystemAppItem[]) => void;
  onSubscriptionChanged: () => void;
}

type AdminTab = 'jobs' | 'subscriptions' | 'ecosystem';

interface JobFormState {
  title: string;
  titleUrdu: string;
  department: Department;
  organization: string;
  sector: Sector;
  education: EducationLevel;
  province: Province;
  city: string;
  lastDate: string;
  ageLimit: string;
  vacancies: string;
  scaleOrSalary: string;
  eligibility: string;
  eligibilityUrdu: string;
  requiredDocumentsText: string;
  stepsEnglishText: string;
  stepsRomanUrduText: string;
  applyUrl: string;
}

const EMPTY_FORM: JobFormState = {
  title: '',
  titleUrdu: '',
  department: 'PPSC',
  organization: '',
  sector: 'Government',
  education: 'Matric',
  province: 'Punjab',
  city: '',
  lastDate: '2026-12-31',
  ageLimit: '18 – 30 Years',
  vacancies: '',
  scaleOrSalary: '',
  eligibility: '',
  eligibilityUrdu: '',
  requiredDocumentsText:
    'Original CNIC\nDomicile Certificate\nEducational Certificates\n2 Passport Photos',
  stepsEnglishText:
    'Visit the official department website and open the online application portal.\nFill in your personal and educational details and pay the challan fee if required.\nSubmit the form before the closing date and keep your receipt safe.',
  stepsRomanUrduText:
    'Official website kholain aur Apply Online par click karein.\nApni maloomat aur taleemi asnad darj karein aur bank/Easypaisa challan jama karwayein.\nForm submit kar ke slip save kar lein.',
  applyUrl: 'https://www.ppsc.gop.pk',
};

function jobToForm(job: JobListing): JobFormState {
  return {
    title: job.title,
    titleUrdu: job.titleUrdu || '',
    department: job.department,
    organization: job.organization,
    sector: job.sector,
    education: job.education,
    province: job.province,
    city: job.city,
    lastDate: job.lastDate,
    ageLimit: job.ageLimit,
    vacancies: job.vacancies || '',
    scaleOrSalary: job.scaleOrSalary || '',
    eligibility: job.eligibility,
    eligibilityUrdu: job.eligibilityUrdu || '',
    requiredDocumentsText: job.requiredDocuments.join('\n'),
    stepsEnglishText: job.stepsEnglish.join('\n'),
    stepsRomanUrduText: job.stepsRomanUrdu.join('\n'),
    applyUrl: job.applyUrl,
  };
}

function formatWhatsAppTarget(rawMobile?: string): string {
  const digits = (rawMobile || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('03') && digits.length >= 10) {
    return `92${digits.slice(1)}`;
  }
  if (digits.startsWith('92')) {
    return digits;
  }
  return digits;
}

export const StealthAdminModal: React.FC<StealthAdminModalProps> = ({
  open,
  onClose,
  isAuthenticated,
  onAuthenticated,
  onLogout,
  jobs,
  onJobsChanged,
  ecosystemApps,
  onEcosystemChanged,
  onSubscriptionChanged,
}) => {
  const [authMode, setAuthMode] = useState<AdminAuthMode>('unclaimed');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('subscriptions');

  // Jobs state
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<JobFormState>(EMPTY_FORM);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Subscriptions & Codes state
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequestRecord[]>([]);
  const [generatedCodes, setGeneratedCodes] = useState<GeneratedCodeRecord[]>([]);
  const [genName, setGenName] = useState('');
  const [genMobile, setGenMobile] = useState('');
  const [latestGenerated, setLatestGenerated] = useState<GeneratedCodeRecord | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [subNotice, setSubNotice] = useState<string | null>(null);

  // Ecosystem Link Manager state
  const [editableApps, setEditableApps] = useState<EcosystemAppItem[]>(ecosystemApps);
  const [appsSaveNotice, setAppsSaveNotice] = useState<string | null>(null);
  const [appsSaveError, setAppsSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setAuthError(null);
    setPassword('');
    setConfirmPassword('');
    setAuthMode(getClientAdminMode());
    setPaymentRequests(loadPaymentRequests());
    setGeneratedCodes(loadGeneratedCodes());
    setEditableApps(ecosystemApps);
    setAppsSaveNotice(null);
    setAppsSaveError(null);
    setSubNotice(null);
  }, [open, ecosystemApps]);

  if (!open) return null;

  const deviceSub = getSubscriptionSnapshot();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const ok = await verifyClientAdminPassword(password);
      if (!ok) {
        throw new Error('Incorrect admin password.');
      }
      setPassword('');
      onAuthenticated();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 8) {
      setAuthError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const outcome = await claimClientAdminPassword(password);
      if (!outcome.ok) {
        throw new Error(outcome.error);
      }
      setPassword('');
      setConfirmPassword('');
      setAuthMode('claimed');
      onAuthenticated();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveJob = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);

    try {
      const url = new URL(form.applyUrl.trim());
      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        throw new Error('Apply URL must start with http:// or https://');
      }
    } catch {
      setSaveError('Please enter a valid Apply URL (https://...).');
      return;
    }

    const toLines = (txt: string, fallback: string[]) => {
      const lines = txt
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      return lines.length > 0 ? lines : fallback;
    };

    saveLocalJob(
      {
        title: form.title.trim(),
        titleUrdu: form.titleUrdu.trim() || undefined,
        department: form.department,
        organization: form.organization.trim(),
        sector: form.sector,
        education: form.education,
        province: form.province,
        city: form.city.trim(),
        lastDate: form.lastDate.trim(),
        ageLimit: form.ageLimit.trim() || '18 – 30 Years',
        vacancies: form.vacancies.trim() || undefined,
        scaleOrSalary: form.scaleOrSalary.trim() || undefined,
        eligibility: form.eligibility.trim(),
        eligibilityUrdu: form.eligibilityUrdu.trim() || undefined,
        requiredDocuments: toLines(form.requiredDocumentsText, [
          'Original CNIC',
          'Domicile Certificate',
        ]),
        stepsEnglish: toLines(form.stepsEnglishText, [
          'Visit the official portal and complete the online application form.',
        ]),
        stepsRomanUrdu: toLines(form.stepsRomanUrduText, [
          'Official portal par ja kar online form fill karein.',
        ]),
        applyUrl: form.applyUrl.trim(),
      },
      editingJobId
    );

    onJobsChanged();
    setShowForm(false);
    setEditingJobId(null);
    setForm(EMPTY_FORM);
  };

  const handleDeleteJob = (id: string) => {
    deleteLocalJob(id);
    onJobsChanged();
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      setCopiedCode(null);
    }
  };

  const handleGenerateCode = (e: React.FormEvent) => {
    e.preventDefault();
    const created = generate30DayCode(genName, genMobile);
    setLatestGenerated(created);
    setGeneratedCodes(loadGeneratedCodes());
    setGenName('');
    setGenMobile('');
    setSubNotice(`30-Day Code generated: ${created.code}`);
  };

  const handleApproveRequest = (reqId: string) => {
    const res = approvePaymentRequest(reqId);
    setPaymentRequests(loadPaymentRequests());
    setGeneratedCodes(loadGeneratedCodes());
    onSubscriptionChanged();
    if (res.updatedRequest?.issuedCode) {
      setSubNotice(
        `Approved ${res.updatedRequest.fullName} for 30 days. Issued Code: ${res.updatedRequest.issuedCode}`
      );
    }
  };

  const handleRejectRequest = (reqId: string) => {
    rejectPaymentRequest(reqId);
    setPaymentRequests(loadPaymentRequests());
  };

  const handleDeleteRequest = (reqId: string) => {
    deletePaymentRequest(reqId);
    setPaymentRequests(loadPaymentRequests());
  };

  const handleSaveEcosystem = (e: React.FormEvent) => {
    e.preventDefault();
    setAppsSaveError(null);
    setAppsSaveNotice(null);

    for (const app of editableApps) {
      const trimmed = app.url.trim();
      if (trimmed && trimmed !== '#' && !getLaunchableUrl(trimmed)) {
        setAppsSaveError(
          `Invalid URL for "${app.name}". Enter "#" or a valid http:// / https:// link.`
        );
        return;
      }
    }

    const saved = saveEcosystemApps(
      editableApps.map((app) => ({ ...app, url: sanitizeEditableAppUrl(app.url) }))
    );
    setEditableApps(saved);
    onEcosystemChanged(saved);
    setAppsSaveNotice('All 6 Jatt AI Hub app links & badges have been saved.');
  };

  const handleResetEcosystem = () => {
    const defaults = resetEcosystemApps();
    setEditableApps(defaults);
    onEcosystemChanged(defaults);
    setAppsSaveError(null);
    setAppsSaveNotice('Restored default Jatt AI Ecosystem links and badges.');
  };

  const buildCodeWhatsAppHref = (code: string, name?: string, mobile?: string) => {
    const target = formatWhatsAppTarget(mobile);
    const greeting = name ? `Assalam-o-Alaikum ${name}!` : 'Assalam-o-Alaikum!';
    const msg = [
      greeting,
      'Your Jatt Pak Jobs AI 30-Day Monthly Membership (Rs. 500) is Approved!',
      `Activation Code: ${code}`,
      'Paste this code on the app screen and click "Activate 30-Day Membership". Valid for 30 Days (720 Hours).',
    ].join('\n');
    return target
      ? `https://wa.me/${target}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Control Center"
    >
      <div className="w-full max-w-4xl max-h-[92vh] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <Lock className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
              Admin Control Center · PUNJABI JATT
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAuthenticated && (
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lock Admin</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin Panel"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Bar when authenticated */}
        {isAuthenticated && (
          <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('subscriptions')}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'subscriptions'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                Subscriptions &amp; Codes (
                {paymentRequests.filter((r) => r.status === 'pending').length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('ecosystem')}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'ecosystem'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Edit App Links ({editableApps.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('jobs')}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'jobs'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Job Listings ({jobs.length})</span>
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {!isAuthenticated ? (
            authMode === 'unclaimed' ? (
              <form onSubmit={handleSetup} className="max-w-md mx-auto space-y-4 py-4">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900">
                    Set Initial Admin Password
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Claim an owner password (min 8 characters) to approve subscriptions, generate 30-day codes, edit app links, and manage job listings, or set{' '}
                    <code className="font-mono">VITE_ADMIN_PASSWORD</code> in your environment settings.
                  </p>
                </div>

                {authError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                    {authError}
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      New Admin Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-700"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full min-h-[44px] rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  {authLoading ? 'Claiming...' : 'Set Password & Unlock'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="max-w-sm mx-auto space-y-4 py-6">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900">Owner Sign In</h3>
                  <p className="text-xs text-slate-600">
                    Enter your Admin Password (<code className="font-mono">VITE_ADMIN_PASSWORD</code>) to bypass the paywall and open Admin tools.
                  </p>
                </div>

                {authError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                    {authError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Admin Password
                  </label>
                  <input
                    type="password"
                    required
                    autoFocus
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter Admin Password"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full min-h-[44px] rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  {authLoading ? 'Verifying...' : 'Unlock Admin Panel & Bypass Lock'}
                </button>
              </form>
            )
          ) : activeTab === 'subscriptions' ? (
            <div className="space-y-6">
              {/* Owner Bypass + Device Test Status */}
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="text-xs text-emerald-950 space-y-0.5">
                    <div className="font-bold">
                      Admin Bypass Active — Full App Unlocked for Owner Testing
                    </div>
                    <div className="text-emerald-800">
                      Current Device User Status:{' '}
                      <span className="font-mono font-bold uppercase">{deviceSub.status}</span>
                      {deviceSub.status === 'active' &&
                        ` (${deviceSub.remainingDays} days remaining)`}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      simulateExpiredSubscriptionForTest();
                      onSubscriptionChanged();
                      setSubNotice(
                        'Device subscription marked EXPIRED. Click "Lock Admin" to preview the red expiry banner.'
                      );
                    }}
                    className="px-3 py-1.5 rounded-lg border border-amber-300 bg-white hover:bg-amber-50 text-xs font-semibold text-amber-900 cursor-pointer whitespace-nowrap"
                  >
                    Simulate Expiry
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearTestSubscription();
                      onSubscriptionChanged();
                      setSubNotice(
                        'Device subscription cleared. Click "Lock Admin" to preview the new-user paywall.'
                      );
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
                  >
                    Reset Device Lock
                  </button>
                </div>
              </div>

              {subNotice && (
                <div className="p-3.5 rounded-lg bg-slate-900 text-white text-xs font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>{subNotice}</span>
                </div>
              )}

              {/* 30-Day Activation Code Generator (PUNJABI JATT) */}
              <div className="border border-slate-200 rounded-xl p-5 space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    30-Day Activation Code Generator (PUNJABI JATT)
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Generate a unique 30-day code to send to any Rs. 500 subscriber on WhatsApp. Works across all phones and browsers.
                  </p>
                </div>

                <form onSubmit={handleGenerateCode} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={genName}
                    onChange={(e) => setGenName(e.target.value)}
                    placeholder="Subscriber Name (Optional)"
                    className="min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <input
                    type="tel"
                    value={genMobile}
                    onChange={(e) => setGenMobile(e.target.value)}
                    placeholder="WhatsApp No. (03XX-XXXXXXX)"
                    className="min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                  <button
                    type="submit"
                    className="min-h-[42px] px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Generate 30-Day Code
                  </button>
                </form>

                {latestGenerated && (
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500">Latest Generated 30-Day Code</div>
                      <div className="text-lg font-extrabold font-mono tracking-wider text-slate-900">
                        {latestGenerated.code}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopyCode(latestGenerated.code)}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer"
                      >
                        {copiedCode === latestGenerated.code ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                      <a
                        href={buildCodeWhatsAppHref(
                          latestGenerated.code,
                          latestGenerated.forName,
                          latestGenerated.forMobile
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Send on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                )}

                {generatedCodes.length > 0 && (
                  <div className="pt-2 space-y-2">
                    <div className="text-xs font-semibold text-slate-700">
                      Recent Generated Codes ({generatedCodes.length})
                    </div>
                    <div className="max-h-40 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-200">
                      {generatedCodes.slice(0, 10).map((item) => (
                        <div
                          key={`${item.code}-${item.createdAt}`}
                          className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-mono font-bold text-slate-900">{item.code}</span>
                            {(item.forName || item.forMobile) && (
                              <span className="text-slate-500 ml-2">
                                · {[item.forName, item.forMobile].filter(Boolean).join(' · ')}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(item.code)}
                            className="text-emerald-700 hover:underline font-semibold cursor-pointer shrink-0"
                          >
                            {copiedCode === item.code ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Pending & Recent Payment Requests */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    Pending &amp; Recent Payment Requests ({paymentRequests.length})
                  </h3>
                  <span className="text-xs text-slate-500 font-mono">Rs. 500 / 30 Days</span>
                </div>

                {paymentRequests.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    No JazzCash / EasyPaisa payment requests submitted on this device yet.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {paymentRequests.map((req) => (
                      <div
                        key={req.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">{req.fullName}</span>
                            <span
                              className={`rounded px-2 py-0.5 text-[11px] font-bold uppercase ${
                                req.status === 'approved'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : req.status === 'rejected'
                                  ? 'bg-red-50 text-red-800 border border-red-200'
                                  : 'bg-amber-50 text-amber-900 border border-amber-200'
                              }`}
                            >
                              {req.status}
                            </span>
                          </div>
                          <div className="text-xs text-slate-600 font-mono">
                            Mobile: {req.mobileNumber} · TID: {req.transactionId}
                            {req.issuedCode ? ` · Code: ${req.issuedCode}` : ''}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {req.status === 'pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleApproveRequest(req.id)}
                                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                              >
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Approve (30 Days)</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRejectRequest(req.id)}
                                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {req.issuedCode && (
                            <a
                              href={buildCodeWhatsAppHref(
                                req.issuedCode,
                                req.fullName,
                                req.mobileNumber
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                            >
                              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>WhatsApp Code</span>
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteRequest(req.id)}
                            aria-label="Remove request"
                            className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === 'ecosystem' ? (
            <form onSubmit={handleSaveEcosystem} className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Edit App Links (All {editableApps.length} Jatt AI Apps)
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Paste or update launch URLs (e.g. for Jatt VibeReels, Jatt Shree Screen, and all other apps) and Free/Paid/Trial badges anytime without touching code.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetEcosystem}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer self-start shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Defaults</span>
                </button>
              </div>

              {appsSaveError && (
                <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                  {appsSaveError}
                </div>
              )}

              {appsSaveNotice && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>{appsSaveNotice}</span>
                </div>
              )}

              <div className="space-y-4">
                {editableApps.map((app, index) => (
                  <div
                    key={app.id}
                    className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {index + 1}. {app.name}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">{app.id}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Direct Launch URL (https://... or #)
                        </label>
                        <input
                          type="text"
                          value={app.url}
                          onChange={(e) => {
                            const next = [...editableApps];
                            next[index] = { ...app, url: e.target.value };
                            setEditableApps(next);
                          }}
                          placeholder="Paste app URL e.g. https://your-app.vercel.app or #"
                          className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Free / Paid Badge
                        </label>
                        <input
                          type="text"
                          value={app.badge}
                          onChange={(e) => {
                            const next = [...editableApps];
                            next[index] = { ...app, badge: e.target.value };
                            setEditableApps(next);
                          }}
                          placeholder="e.g. FREE or PRO Rs. 300/mo"
                          className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Short Description
                      </label>
                      <input
                        type="text"
                        value={app.description}
                        onChange={(e) => {
                          const next = [...editableApps];
                          next[index] = { ...app, description: e.target.value };
                          setEditableApps(next);
                        }}
                        className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="min-h-[44px] px-6 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                >
                  Save All {editableApps.length} App Links
                </button>
              </div>
            </form>
          ) : showForm ? (
            <form onSubmit={handleSaveJob} className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <h3 className="text-base font-bold text-slate-900">
                  {editingJobId ? 'Edit Job Listing' : 'Add New Job Listing'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingJobId(null);
                  }}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Back to List
                </button>
              </div>

              {saveError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                  {saveError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Urdu Title (Optional)
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={form.titleUrdu}
                    onChange={(e) => setForm({ ...form, titleUrdu: e.target.value })}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Organization / Dept Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    placeholder="e.g. Punjab Public Service Commission"
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department Category *
                  </label>
                  <select
                    value={form.department}
                    onChange={(e) =>
                      setForm({ ...form, department: e.target.value as Department })
                    }
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Education Level *
                  </label>
                  <select
                    value={form.education}
                    onChange={(e) =>
                      setForm({ ...form, education: e.target.value as EducationLevel })
                    }
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {EDUCATION_LEVELS.map((ed) => (
                      <option key={ed.id} value={ed.id}>
                        {ed.shortTag}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Province *
                  </label>
                  <select
                    value={form.province}
                    onChange={(e) => setForm({ ...form, province: e.target.value as Province })}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {PROVINCES.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="e.g. Lahore, Multan"
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Sector *
                  </label>
                  <select
                    value={form.sector}
                    onChange={(e) => setForm({ ...form, sector: e.target.value as Sector })}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="Government">Government</option>
                    <option value="Private">Private</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Last Date *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.lastDate}
                    onChange={(e) => setForm({ ...form, lastDate: e.target.value })}
                    placeholder="YYYY-MM-DD"
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Age Limit *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.ageLimit}
                    onChange={(e) => setForm({ ...form, ageLimit: e.target.value })}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pay Scale / Salary (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.scaleOrSalary}
                    onChange={(e) => setForm({ ...form, scaleOrSalary: e.target.value })}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Official Apply URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={form.applyUrl}
                    onChange={(e) => setForm({ ...form, applyUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Eligibility Criteria (English) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.eligibility}
                  onChange={(e) => setForm({ ...form, eligibility: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Required Documents (1 per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.requiredDocumentsText}
                    onChange={(e) => setForm({ ...form, requiredDocumentsText: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    English Apply Steps (1 per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.stepsEnglishText}
                    onChange={(e) => setForm({ ...form, stepsEnglishText: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Roman Urdu Apply Steps (1 per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.stepsRomanUrduText}
                    onChange={(e) => setForm({ ...form, stepsRomanUrduText: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingJobId(null);
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                >
                  {editingJobId ? 'Update Job' : 'Publish Job'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm text-slate-600">
                  Managing <span className="font-mono font-bold text-slate-900">{jobs.length}</span>{' '}
                  active job listings.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingJobId(null);
                    setForm(EMPTY_FORM);
                    setShowForm(true);
                  }}
                  className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Add New Job</span>
                </button>
              </div>

              <div className="border border-slate-200 rounded-xl divide-y divide-slate-200">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">{job.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {job.department} · {job.education} · {job.province} ·{' '}
                        <span className="font-mono tabular-nums">{job.lastDate}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingJobId(job.id);
                          setForm(jobToForm(job));
                          setShowForm(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteJob(job.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
