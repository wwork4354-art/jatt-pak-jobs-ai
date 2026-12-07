import React, { useEffect, useState } from 'react';
import { Bell, CheckSquare, Square, X } from 'lucide-react';
import type { Language } from '../i18n/translations';
import {
  ALERT_CATEGORIES,
  type AlertCategoryId,
  type JobAlertPreferences,
} from '../hooks/useJobAlerts';

interface JobAlertsModalProps {
  open: boolean;
  lang: Language;
  prefs: JobAlertPreferences;
  permission: NotificationPermission | 'unsupported';
  onRequestPermission: () => Promise<NotificationPermission | 'unsupported'>;
  onSave: (enabled: boolean, categories: AlertCategoryId[]) => void;
  onTestAlert: () => Promise<void>;
  onClose: () => void;
}

export const JobAlertsModal: React.FC<JobAlertsModalProps> = ({
  open,
  lang,
  prefs,
  permission,
  onRequestPermission,
  onSave,
  onTestAlert,
  onClose,
}) => {
  const [enabled, setEnabled] = useState(prefs.enabled);
  const [selectedCategories, setSelectedCategories] = useState<AlertCategoryId[]>(
    prefs.categories
  );
  const [testSent, setTestSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    setEnabled(prefs.enabled);
    setSelectedCategories(prefs.categories);
    setTestSent(false);
  }, [open, prefs.enabled, prefs.categories]);

  if (!open) return null;

  const toggleCategory = (id: AlertCategoryId) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleEnableAndSave = async () => {
    if (enabled && permission === 'default') {
      await onRequestPermission();
    }
    onSave(enabled, selectedCategories);
    onClose();
  };

  const handleTest = async () => {
    if (permission === 'default') {
      await onRequestPermission();
    }
    onSave(true, selectedCategories);
    setEnabled(true);
    await onTestAlert();
    setTestSent(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-alerts-title"
    >
      <div
        className="w-full sm:max-w-lg max-h-[90vh] bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2 id="job-alerts-title" className="text-base font-bold text-slate-900">
                {lang === 'ur' ? 'جاب الرٹس کی ترتیبات' : 'Job Alerts & Notifications'}
              </h2>
              <p className="text-xs text-slate-500">
                {lang === 'ur'
                  ? 'نئی نوکریوں کا فوری نوٹیفکیشن حاصل کریں'
                  : 'Get notified whenever matching new jobs arrive'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Job Alerts"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
          {/* Browser Notification Permission Status */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-slate-900">Browser Push Notifications</div>
              <div className="text-xs text-slate-600">
                {permission === 'granted' && 'Enabled — Browser & mobile push alerts are active.'}
                {permission === 'denied' &&
                  'Blocked in browser settings — in-app alert banner will still appear.'}
                {permission === 'default' &&
                  'Allow browser notifications to receive mobile/desktop alerts.'}
                {permission === 'unsupported' &&
                  'In-app alert banner will notify you automatically on refresh.'}
              </div>
            </div>

            {permission === 'default' && (
              <button
                type="button"
                onClick={onRequestPermission}
                className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Allow Notifications
              </button>
            )}
          </div>

          {/* Master Alert Toggle */}
          <div className="flex items-center justify-between gap-4 border border-slate-200 rounded-xl p-4">
            <div>
              <div className="text-sm font-bold text-slate-900">
                {lang === 'ur' ? 'خودکار جاب الرٹس آن کریں' : 'Enable Automatic Job Alerts'}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Automatically checks for new jobs every time you open or refresh.
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              onClick={() => setEnabled((v) => !v)}
              className={`min-h-[36px] px-4 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                enabled
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
              }`}
            >
              {enabled ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Preferred Categories */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-slate-900">
              {lang === 'ur'
                ? 'پسندیدہ کیٹیگریز منتخب کریں:'
                : 'Select Your Preferred Alert Categories:'}
            </h3>

            <div className="space-y-2">
              {ALERT_CATEGORIES.map((cat) => {
                const active = selectedCategories.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {active ? (
                      <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-slate-900">
                        {lang === 'ur' ? cat.labelUr : cat.labelEn}
                      </div>
                      <div className="text-xs text-slate-500 truncate mt-0.5">
                        {cat.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {testSent && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900">
              Alert triggered — check the &quot;New Jobs Available!&quot; banner and browser
              notification.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={handleTest}
            className="w-full sm:w-auto min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
          >
            Test Alert Now
          </button>

          <button
            type="button"
            onClick={handleEnableAndSave}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
          >
            Save Alert Preferences
          </button>
        </div>
      </div>
    </div>
  );
};
