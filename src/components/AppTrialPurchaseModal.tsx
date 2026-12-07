import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Gift,
  Lock,
  MessageCircle,
  Smartphone,
  X,
} from 'lucide-react';
import { getLaunchableUrl } from '../services/ecosystemStore';
import {
  PAYMENT_ACCOUNT_DISPLAY,
  PAYMENT_WHATSAPP_NUMBER,
} from '../services/subscriptionStore';
import type { EcosystemAppItem } from '../types/jobs';

interface AppTrialPurchaseModalProps {
  app: EcosystemAppItem | null;
  onClose: () => void;
}

export const AppTrialPurchaseModal: React.FC<AppTrialPurchaseModalProps> = ({
  app,
  onClose,
}) => {
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [copiedAccount, setCopiedAccount] = useState(false);

  if (!app) return null;

  const isStrictlyPaid = app.tier === 'paid';
  const isTrialOffer = app.tier === 'trial';
  const launchUrl = getLaunchableUrl(app.url);

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText('03214383976');
      setCopiedAccount(true);
      window.setTimeout(() => setCopiedAccount(false), 2000);
    } catch {
      setCopiedAccount(false);
    }
  };

  const buildWhatsAppHref = () => {
    const nameStr = fullName.trim() || 'User';
    const mobStr = mobileNumber.trim() || 'Not provided';
    const tidStr = transactionId.trim();

    if (isStrictlyPaid) {
      const lines = [
        `Assalam-o-Alaikum! I want to BUY ${app.name} (${app.badge}).`,
        `Name: ${nameStr}`,
        `Mobile: ${mobStr}`,
        `Payment Account: ${PAYMENT_ACCOUNT_DISPLAY} (JazzCash/EasyPaisa)`,
        tidStr ? `Transaction ID (TID): ${tidStr}` : 'Sending Rs. 300 payment screenshot.',
      ];
      return `https://wa.me/${PAYMENT_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    }

    if (isTrialOffer) {
      const lines = [
        `Assalam-o-Alaikum! I want to CLAIM my 1-Month Free Trial for ${app.name}.`,
        `Name: ${nameStr}`,
        `Mobile: ${mobStr}`,
        app.priceLabel ? `Plan after trial: ${app.priceLabel}` : '',
        tidStr ? `Optional TID: ${tidStr}` : '',
      ].filter(Boolean);
      return `https://wa.me/${PAYMENT_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    }

    const lines = [
      `Assalam-o-Alaikum! Please share the direct link for ${app.name} (100% Free App).`,
      `Name: ${nameStr}`,
    ];
    return `https://wa.me/${PAYMENT_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${app.name} Access`}
    >
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              {isStrictlyPaid ? (
                <>
                  <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Strictly Paid App · No Free Trial</span>
                </>
              ) : isTrialOffer ? (
                <>
                  <Gift className="w-3.5 h-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span className="text-emerald-400">1-Month Free Trial Offer</span>
                </>
              ) : (
                <span className="text-emerald-400">100% Free Forever App</span>
              )}
            </div>
            <h2 className="text-lg font-bold text-white truncate mt-0.5">{app.name}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          <p className="text-sm text-slate-600 leading-relaxed">{app.description}</p>

          {/* Payment Box */}
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xs font-semibold text-emerald-950">
                  JazzCash / EasyPaisa Account
                </div>
                <div className="text-base font-extrabold font-mono tabular-nums text-slate-900">
                  {PAYMENT_ACCOUNT_DISPLAY}
                </div>
                <div className="text-[11px] text-emerald-800">
                  {isStrictlyPaid
                    ? 'Send Rs. 300/month — No Free Trial on Jatt AI Shop'
                    : isTrialOffer
                    ? `1-Month Free Trial via WhatsApp${app.priceLabel ? ` (${app.priceLabel} after trial)` : ''}`
                    : 'Free access — direct link available via WhatsApp'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyAccount}
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-100 text-xs font-semibold text-emerald-900 cursor-pointer shrink-0 whitespace-nowrap"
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

          {/* Contact / Receipt Form */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Muhammad Usman"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-700"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:border-emerald-700"
                />
              </div>
              {(isStrictlyPaid || isTrialOffer) && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isStrictlyPaid ? 'Transaction ID (TID)' : 'TID (Optional for Trial)'}
                  </label>
                  <input
                    type="text"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="e.g. 9283746152"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:border-emerald-700"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <a
              href={buildWhatsAppHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[46px] px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {isStrictlyPaid
                  ? 'Buy Pro on WhatsApp'
                  : isTrialOffer
                  ? 'Claim Trial on WhatsApp'
                  : 'Request Link on WhatsApp'}
              </span>
            </a>

            {launchUrl && (
              <a
                href={launchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>{isStrictlyPaid ? 'Open Paid App' : 'Open App'}</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
