import React, { useEffect, useState } from 'react';
import { Lock, LogOut, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  DEPARTMENTS,
  EDUCATION_LEVELS,
  PROVINCES,
  type AdminStatusResponse,
  type Department,
  type EducationLevel,
  type JobListing,
  type Province,
  type Sector,
} from '../types/jobs';

interface StealthAdminModalProps {
  open: boolean;
  onClose: () => void;
  token: string | null;
  onAuthenticated: (token: string) => void;
  onLogout: () => void;
  jobs: JobListing[];
  onJobsChanged: () => Promise<void>;
}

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
  requiredDocumentsText: 'Original CNIC\nDomicile Certificate\nEducational Certificates\n2 Passport Photos',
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

export const StealthAdminModal: React.FC<StealthAdminModalProps> = ({
  open,
  onClose,
  token,
  onAuthenticated,
  onLogout,
  jobs,
  onJobsChanged,
}) => {
  const [status, setStatus] = useState<AdminStatusResponse | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<JobFormState>(EMPTY_FORM);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAuthError(null);
    setPassword('');
    setConfirmPassword('');
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((d: AdminStatusResponse) => setStatus(d))
      .catch(() => setStatus({ configured: true, mode: 'env' }));
  }, [open]);

  if (!open) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Login failed.');
      }
      setPassword('');
      onAuthenticated(data.token);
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
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Setup failed.');
      }
      setPassword('');
      setConfirmPassword('');
      onAuthenticated(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    setSaveError(null);

    const payload = {
      title: form.title,
      titleUrdu: form.titleUrdu,
      department: form.department,
      organization: form.organization,
      sector: form.sector,
      education: form.education,
      province: form.province,
      city: form.city,
      lastDate: form.lastDate,
      ageLimit: form.ageLimit,
      vacancies: form.vacancies,
      scaleOrSalary: form.scaleOrSalary,
      eligibility: form.eligibility,
      eligibilityUrdu: form.eligibilityUrdu,
      requiredDocuments: form.requiredDocumentsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      stepsEnglish: form.stepsEnglishText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      stepsRomanUrdu: form.stepsRomanUrduText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      applyUrl: form.applyUrl,
    };

    try {
      const url = editingJobId ? `/api/jobs/${encodeURIComponent(editingJobId)}` : '/api/jobs';
      const method = editingJobId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.status === 401) {
        onLogout();
        throw new Error('Admin session expired. Please sign in again.');
      }
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to save job.');
      }
      await onJobsChanged();
      setShowForm(false);
      setEditingJobId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save job.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteJob = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/jobs/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (res.ok) {
        await onJobsChanged();
      }
    } catch {
      // ignore transient error
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Post Manager"
    >
      <div className="w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-emerald-700" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">Admin Post Manager</h2>
          </div>

          <div className="flex items-center gap-2">
            {token && (
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lock</span>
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {!token ? (
            status?.mode === 'unclaimed' ? (
              <form onSubmit={handleSetup} className="max-w-md mx-auto space-y-4 py-4">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900">
                    Set Initial Admin Password
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    No <code className="font-mono">ADMIN_PASSWORD</code> environment secret is set
                    yet. Claim a one-time owner password (min 8 characters) to manage job listings,
                    or configure <code className="font-mono">ADMIN_PASSWORD</code> in Settings.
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
                    Enter your admin password to add, edit, or delete job listings.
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
                    placeholder="Enter ADMIN_PASSWORD"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full min-h-[44px] rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  {authLoading ? 'Verifying...' : 'Unlock Admin Panel'}
                </button>
              </form>
            )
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
                  disabled={saving}
                  className="min-h-[42px] px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingJobId ? 'Update Job' : 'Publish Job'}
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
