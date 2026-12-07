import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  MessageCircle,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import type { Language } from '../i18n/translations';
import {
  PAYMENT_ACCOUNT_DISPLAY,
  PAYMENT_WHATSAPP_NUMBER,
  SUBSCRIPTION_FEE_PKR,
  loadPaymentRequests,
  redeemActivationCode,
  submitPaymentRequest,
} from '../services/subscriptionStore';
import type { PaymentRequestRecord, SubscriptionStatus } from '../types/jobs';

interface SubscriptionPaywallProps {
  lang: Language;
  subscriptionStatus: SubscriptionStatus;
  onUnlocked: () => void;
  onOpenOurApps: () => void;
}

export const SubscriptionPaywall: React.FC<SubscriptionPaywallProps> = ({
  lang,
  subscriptionStatus,
  onUnlocked,
  onOpenOurApps,
}) => {
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [requestNotice, setRequestNotice] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [copiedAccount, setCopiedAccount] = useState(false);

  const [activationCode, setActivationCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [pendingRequests, setPendingRequests] = useState<PaymentRequestRecord[]>(() =>
    loadPaymentRequests().filter((r) => r.status === 'pending')
  );

  const isExpired = subscriptionStatus === 'expired';

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText('03214383976');
      setCopiedAccount(true);
      window.setTimeout(() => setCopiedAccount(false), 2000);
    } catch {
      setCopiedAccount(false);
    }
  };

  const buildWhatsAppUrl = () => {
    const nameText = fullName.trim() || 'Subscriber';
    const mobText = mobileNumber.trim() || 'Not entered';
    const tidText = transactionId.trim() || 'Attached Screenshot';
    const message = [
      'Assalam-o-Alaikum! I want to activate Jatt Pak Jobs AI (Monthly Membership Rs. 500 / 30 Days).',
      `Name: ${nameText}`,
      `Mobile: ${mobText}`,
      `Transaction ID (TID): ${tidText}`,
      `Sent to: ${PAYMENT_ACCOUNT_DISPLAY} (JazzCash/EasyPaisa)`,
    ].join('\n');
    return `https://wa.me/${PAYMENT_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRequestError(null);
    setRequestNotice(null);

    if (fullName.trim().length < 2) {
      setRequestError('Please enter your full name.');
      return;
    }
    if (mobileNumber.trim().length < 10) {
      setRequestError('Please enter a valid Pakistani mobile number (e.g. 03XX-XXXXXXX).');
      return;
    }
    if (transactionId.trim().length < 4) {
      setRequestError('Please enter your JazzCash or EasyPaisa Transaction ID (TID).');
      return;
    }

    const saved = submitPaymentRequest({
      fullName,
      mobileNumber,
      transactionId,
    });
    setPendingRequests(loadPaymentRequests().filter((r) => r.status === 'pending'));
    setRequestNotice(
      lang === 'ur'
        ? `آپ کی درخواست (${saved.transactionId}) موصول ہو گئی ہے۔ براہ کرم واٹس ایپ پر رسید بھیجیں تاکہ ایڈمن آپ کا 30 دن کا کوڈ بھیجے۔`
        : `Request submitted (TID: ${saved.transactionId}). Click "Send Receipt on WhatsApp" below so Admin can approve and send your 30-Day Activation Code.`
    );
  };

  const handleRedeemCode = (e: React.FormEvent) => {
    e.preventDefault();
    setCodeError(null);
    const result = redeemActivationCode(activationCode, fullName, mobileNumber);
    if (!result.ok) {
      setCodeError(result.error);
      return;
    }
    onUnlocked();
  };

  return (
    <section
      aria-label="Monthly Membership Paywall"
      className="space-y-6"
    >
      {/* Automatic 30-Day Expiry Alert Banner */}
      {isExpired && (
        <div
          role="alert"
          className="rounded-xl bg-red-600 text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
        >
          <div className="flex items-start sm:items-center gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <p className="text-sm font-bold leading-snug">
              Your 30-Day Package Has Expired! Send Fee Rs. 500 to 0321-4383976 (JazzCash/EasyPaisa) to Renew &amp; Continue.
            </p>
          </div>
          <span className="text-xs font-mono font-semibold uppercase tracking-wide whitespace-nowrap shrink-0 bg-red-700 px-2.5 py-1 rounded">
            720 Hours Completed
          </span>
        </div>
      )}

      {/* Main Membership Gate Card */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {/* Top Membership Summary Header */}
        <div className="bg-slate-900 text-white px-6 py-6 sm:px-8 sm:py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {isExpired
                  ? 'Membership Renewal Required · 30-Day Auto-Lock'
                  : 'Premium Job Portal Access · 30-Day Subscription'}
              </span>
            </div>
            <h1
              className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Jatt Pak Jobs AI — Monthly Membership (Rs. {SUBSCRIPTION_FEE_PKR}/Month)
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed" dir={lang === 'ur' ? 'rtl' : 'ltr'}>
              {lang === 'ur'
                ? 'پاکستان بھر کی تمام سرکاری، پرائیویٹ اور بیرون ملک نوکریوں کی تفصیلات، AI جاب فائنڈر اور آفیشل اپلائی لنکس ان لاک کرنے کے لیے 30 دن کی رکنیت حاصل کریں۔'
                : 'Unlock complete job details, step-by-step Urdu & English apply guides, official portal links, Overseas jobs, and the live Gemini + Groq AI Latest Jobs Finder for 30 full days.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-800 pt-4 lg:pt-0 lg:pl-6">
            <div>
              <div className="text-xs text-slate-400">30-Day Full Access Fee</div>
              <div className="text-3xl font-extrabold font-mono tabular-nums text-white">
                Rs. {SUBSCRIPTION_FEE_PKR}
                <span className="text-sm font-normal text-slate-400"> / 30 days</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenOurApps}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              Browse Free &amp; Official AI Apps →
            </button>
          </div>
        </div>

        {/* Two-column Payment + Activation Body */}
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {/* Left Column: Payment Instructions & Request Form */}
          <div className="p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900">
                1. Pay via JazzCash / EasyPaisa &amp; Request Approval
              </h2>
              <p className="text-xs text-slate-600">
                Send <strong className="font-mono">Rs. {SUBSCRIPTION_FEE_PKR}</strong> to the official account below, then submit your TID or WhatsApp receipt.
              </p>
            </div>

            {/* Account Number Bar */}
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-emerald-900">
                    JazzCash / EasyPaisa Account
                  </div>
                  <div className="text-lg font-extrabold font-mono tabular-nums text-slate-900">
                    {PAYMENT_ACCOUNT_DISPLAY}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyAccount}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-100 text-xs font-semibold text-emerald-900 cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedAccount ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Number</span>
                  </>
                )}
              </button>
            </div>

            {requestError && (
              <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800">
                {requestError}
              </div>
            )}

            {requestNotice && (
              <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{requestNotice}</span>
              </div>
            )}

            <form onSubmit={handleRequestSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Muhammad Usman"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-mono text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Transaction ID (TID) *
                  </label>
                  <input
                    type="text"
                    required
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="e.g. 9283746152"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-mono text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer transition-colors whitespace-nowrap"
                >
                  Request Activation
                </button>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Send Receipt on WhatsApp</span>
                </a>
              </div>
            </form>

            {pendingRequests.length > 0 && (
              <div className="pt-2 border-t border-slate-200 text-xs text-slate-600">
                Pending verification on this device:{' '}
                <span className="font-mono font-semibold text-slate-900">
                  {pendingRequests[0].fullName} · TID {pendingRequests[0].transactionId}
                </span>
              </div>
            )}
          </div>

          {/* Right Column: Redeem 30-Day Activation Code + What's Locked */}
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6 bg-slate-50/70">
            <div className="space-y-5">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>2. Have a 30-Day Activation Code?</span>
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Paste the unique code sent by Admin on WhatsApp to unlock all job details and AI Search immediately for 30 days (720 hours).
                </p>
              </div>

              {codeError && (
                <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800">
                  {codeError}
                </div>
              )}

              <form onSubmit={handleRedeemCode} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    30-Day Activation Code
                  </label>
                  <input
                    type="text"
                    required
                    value={activationCode}
                    onChange={(e) => setActivationCode(e.target.value.toUpperCase())}
                    placeholder="JATT-30D-XXXX-XXXX"
                    className="w-full min-h-[46px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono tracking-wider uppercase text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Activate 30-Day Membership</span>
                </button>
              </form>
            </div>

            <div className="pt-5 border-t border-slate-200 space-y-2.5">
              <div className="text-xs font-bold text-slate-800">
                Included With Your Rs. 500 Monthly Plan:
              </div>
              <ul className="space-y-1.5 text-xs text-slate-600">
                <li>· Full Pakistan Govt &amp; Private Jobs (Middle to BS/Master)</li>
                <li>· Live Gemini + Groq AI Latest Jobs Finder</li>
                <li>· Step-by-Step Urdu &amp; English Apply Guides &amp; Portal Links</li>
                <li>· Overseas / Gulf Jobs (Saudi Arabia, UAE, Qatar, UK, Europe)</li>
                <li>· Automatic Expiry Guard after 30 Days (720 Hours)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
