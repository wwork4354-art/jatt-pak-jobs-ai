import React, { useState } from 'react';
import {
  Briefcase,
  ExternalLink,
  Film,
  Gift,
  GraduationCap,
  LayoutGrid,
  Lock,
  MessageCircle,
  ShoppingBag,
  Tv,
  Video,
} from 'lucide-react';
import type { Language } from '../i18n/translations';
import { getLaunchableUrl } from '../services/ecosystemStore';
import { PAYMENT_ACCOUNT_DISPLAY, PAYMENT_WHATSAPP_NUMBER } from '../services/subscriptionStore';
import type { EcosystemAppItem, EcosystemBadgeTone } from '../types/jobs';

interface JattAiEcosystemSectionProps {
  lang: Language;
  apps: EcosystemAppItem[];
  onSelectOffer: (app: EcosystemAppItem) => void;
  onOpenHubModal: () => void;
}

function getAppIcon(id: string) {
  switch (id) {
    case 'jatt-edu-ai':
      return GraduationCap;
    case 'jatt-vibereels':
      return Film;
    case 'jatt-ai-shop':
      return ShoppingBag;
    case 'jatt-pak-jobs-ai':
      return Briefcase;
    case 'jatt-cinegen-ai':
      return Video;
    case 'jatt-shree-screen':
    default:
      return Tv;
  }
}

function getBadgeClasses(tone: EcosystemBadgeTone): string {
  switch (tone) {
    case 'free':
      return 'bg-emerald-50 text-emerald-800 border border-emerald-200';
    case 'paid':
      return 'bg-amber-50 text-amber-950 border border-amber-300';
    case 'trial':
    default:
      return 'bg-sky-50 text-sky-900 border border-sky-200';
  }
}

export const JattAiEcosystemSection: React.FC<JattAiEcosystemSectionProps> = ({
  lang,
  apps,
  onSelectOffer,
  onOpenHubModal,
}) => {
  const [posterLoadFailed, setPosterLoadFailed] = useState(false);

  const freeApps = apps.filter((a) => a.tier === 'free');
  const paidApps = apps.filter((a) => a.tier === 'paid');
  const trialApps = apps.filter((a) => a.tier === 'trial');

  return (
    <section id="all-jatt-apps" className="space-y-8 scroll-mt-20">
      {/* Section Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1" dir={lang === 'ur' ? 'rtl' : 'ltr'}>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
            {lang === 'ur'
              ? 'All Jatt Apps — ہماری 6 آفیشل AI ایپس'
              : 'All Jatt Apps — Jatt AI Apps Hub'}
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl">
            {lang === 'ur'
              ? 'ہماری تمام 6 آفیشل ایپس: 100% مفت تعلیمی و انٹرٹینمنٹ ایپس، پرو بزنس ایپ اور 1 ماہ کے فری ٹرائل والی ایپس۔'
              : 'Access all 6 official Jatt AI platforms organized into 100% Free Forever apps, Strictly Paid business tools, and 1-Month Free Trial plans.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenHubModal}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:border-emerald-400 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <LayoutGrid className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
          <span>Quick Hub View ({apps.length})</span>
        </button>
      </div>

      {/* Tier 1: Totally Free Apps (100% Free Forever) */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2 border-b border-slate-200 pb-2">
          <h3 className="text-base font-bold text-slate-900">
            1. Totally Free Apps (100% Free Forever)
          </h3>
          <span className="text-xs font-medium text-emerald-700">No subscription required</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {freeApps.map((app) => {
            const IconComponent = getAppIcon(app.id);
            const launchUrl = getLaunchableUrl(app.url);

            return (
              <article
                key={app.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-emerald-300 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
                      <IconComponent className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span
                      className={`rounded-md px-2.5 py-1 text-[11px] font-bold tracking-wide whitespace-nowrap shrink-0 ${getBadgeClasses(
                        app.badgeTone
                      )}`}
                    >
                      {app.badge}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-slate-900 leading-snug">{app.name}</h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {app.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs font-mono text-slate-400 truncate">
                    {launchUrl ? launchUrl.replace(/^https?:\/\//, '') : 'URL editable in Admin'}
                  </span>
                  {launchUrl ? (
                    <a
                      href={launchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                    >
                      <span>Open Free App</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectOffer(app)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      <span>Open Free App</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Tier 2: Strictly Paid App (NO Free Trial) */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2 border-b border-slate-200 pb-2">
          <h3 className="text-base font-bold text-slate-900">
            2. Strictly Paid App (No Free Trial)
          </h3>
          <span className="text-xs font-medium text-amber-800">Pro Business Subscription</span>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {paidApps.map((app) => {
            const IconComponent = getAppIcon(app.id);
            const launchUrl = getLaunchableUrl(app.url);

            return (
              <article
                key={app.id}
                className="bg-white border border-amber-200 rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-11 h-11 rounded-lg bg-amber-50 text-amber-900 flex items-center justify-center shrink-0">
                    <IconComponent className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h4 className="text-base sm:text-lg font-bold text-slate-900">{app.name}</h4>
                      <span
                        className={`rounded-md px-2.5 py-1 text-[11px] font-bold tracking-wide whitespace-nowrap ${getBadgeClasses(
                          app.badgeTone
                        )}`}
                      >
                        {app.badge}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {app.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectOffer(app)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Buy Pro</span>
                  </button>
                  {launchUrl && (
                    <a
                      href={launchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
                    >
                      <span>Open Paid App</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Tier 3: Paid Apps with 1-Month Free Trial Offer */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2 border-b border-slate-200 pb-2">
          <h3 className="text-base font-bold text-slate-900">
            3. Paid Apps with 1-Month Free Trial Offer
          </h3>
          <span className="text-xs font-medium text-sky-800">Try 1 Month Free via WhatsApp</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {trialApps.map((app) => {
            const IconComponent = getAppIcon(app.id);
            const launchUrl = getLaunchableUrl(app.url);

            return (
              <article
                key={app.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-sky-300 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-lg bg-sky-50 text-sky-900 flex items-center justify-center shrink-0">
                      <IconComponent className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span
                      className={`rounded-md px-2.5 py-1 text-[11px] font-bold tracking-wide whitespace-nowrap shrink-0 ${getBadgeClasses(
                        app.badgeTone
                      )}`}
                    >
                      {app.badge}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-slate-900 leading-snug">{app.name}</h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {app.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectOffer(app)}
                    className="w-full inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <Gift className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Claim 1 Month Free Trial</span>
                  </button>

                  {launchUrl && (
                    <a
                      href={launchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold whitespace-nowrap transition-colors"
                    >
                      <span>Open App</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Jatt AI Tech & Web Studio Promotional Feature Card */}
      <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 bg-slate-950 flex items-center justify-center p-4 sm:p-6">
          {!posterLoadFailed ? (
            <img
              src="/assets/aistudio/image_fc4f9d89_2ace32dd.jpg"
              alt="Jatt AI Tech & Web Studio — Custom Android Apps, Business Websites, AI Posters and Video Ads starting Rs. 2,000"
              referrerPolicy="no-referrer"
              onError={() => setPosterLoadFailed(true)}
              className="w-full max-w-[280px] lg:max-w-full lg:h-[360px] object-contain rounded-xl"
            />
          ) : (
            <div className="w-full h-64 rounded-xl bg-slate-900 border border-slate-800 flex flex-col items-center justify-center p-6 text-center space-y-2">
              <div className="text-base font-bold text-white">Jatt AI Tech &amp; Web Studio</div>
              <div className="text-xs text-amber-400 font-semibold">
                Custom Android Apps · Business Websites · AI Ads
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-bold tracking-wide text-amber-400 uppercase">
              Jatt AI Tech &amp; Web Studio · AI Developer
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              Apni Dukaan Ki Website, App Aur AI Ads Banwayein!
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
              Custom Android Apps, Business Websites, AI Posters &amp; Video Ads with fast delivery across Allahabad &amp; Online All Pakistan.
            </p>
          </div>

          <div className="flex flex-wrap items-baseline gap-4 pt-1">
            <div>
              <span className="text-xs text-slate-400 block">Special Studio Package</span>
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-extrabold font-mono tabular-nums text-amber-400">
                  Starting Rs. 2,000
                </span>
                <span className="text-sm font-mono tabular-nums text-slate-500 line-through">
                  Rs. 5,000
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={`https://wa.me/${PAYMENT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
                'Assalam-o-Alaikum! I want to order a Website / Android App / AI Ad from Jatt AI Tech & Web Studio.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Order on WhatsApp ({PAYMENT_ACCOUNT_DISPLAY})</span>
            </a>
            <span className="text-xs text-slate-400">
              Allahabad &amp; Online All Pakistan
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
