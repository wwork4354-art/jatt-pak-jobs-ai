import React from 'react';
import { ExternalLink } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';

const OFFICIAL_PORTALS = [
  { name: 'PPSC Official', role: 'Punjab Govt Jobs (BS-11 to 18)', url: 'https://www.ppsc.gop.pk' },
  { name: 'FPSC Official', role: 'Federal Govt & CSS Recruitment', url: 'https://www.fpsc.gov.pk' },
  { name: 'NTS Pakistan', role: 'WAPDA, Police & University Tests', url: 'https://www.nts.org.pk' },
  { name: 'Join Pak Army', role: 'Soldier, PMA & Technical Cadets', url: 'https://www.joinpakarmy.gov.pk' },
  { name: 'Punjab Police', role: 'Constable & Traffic Assistant', url: 'https://punjabpolice.gov.pk' },
  { name: 'STS / SIBA Sindh', role: 'Sindh Teaching & Govt Tests', url: 'https://apply.sts.net.pk' },
  { name: 'ETEA KPK', role: 'KPK Health, Police & Education', url: 'https://etea.edu.pk' },
  { name: 'NADRA Careers', role: 'Data Entry & Center Executives', url: 'https://careers.nadra.gov.pk' },
];

const CHECKLIST_TIPS = [
  {
    titleEn: 'Keep Original CNIC & Domicile Updated',
    descEn: 'Most provincial govt jobs reject expired CNICs or out-of-district domiciles.',
    descUr: 'درخواست دینے سے پہلے اپنا شناختی کارڈ اور ڈومیسائل لازمی چیک کریں۔',
  },
  {
    titleEn: 'Pay PSID / 1Link Challan Safely',
    descEn: 'Always verify the official department PSID number in JazzCash or Easypaisa before confirming.',
    descUr: 'چالان فیس ہمیشہ آفیشل PSID نمبر کی تصدیق کے بعد JazzCash یا بینک ایپ سے ادا کریں۔',
  },
  {
    titleEn: 'Prepare Attested Copies Early',
    descEn: 'Keep 2–3 sets of Matric, Inter, Degree, and photos attested by a BS-17 officer.',
    descUr: 'میٹرک، ایف اے/بی اے اسناد اور تصاویر کی گزیٹڈ آفیسر سے تصدیق شدہ کاپیاں تیار رکھیں۔',
  },
];

export const PortalsAndGuideSection: React.FC<{ lang: Language }> = ({ lang }) => {
  const t = TRANSLATIONS[lang];

  return (
    <div className="space-y-10 pt-4">
      <section id="official-portals" className="space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">{t.portalsTitle}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {OFFICIAL_PORTALS.map((portal) => (
            <a
              key={portal.name}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white border border-slate-200 hover:border-emerald-400 rounded-xl p-4 flex items-center justify-between gap-3 transition-colors group"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 group-hover:text-emerald-800 truncate">
                  {portal.name}
                </div>
                <div className="text-xs text-slate-500 truncate mt-0.5">{portal.role}</div>
              </div>
              <ExternalLink
                className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 shrink-0"
                aria-hidden="true"
              />
            </a>
          ))}
        </div>
      </section>

      <section
        id="apply-checklist"
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
      >
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">{t.guideTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CHECKLIST_TIPS.map((tip, idx) => (
            <div key={tip.titleEn} className="space-y-1.5">
              <div className="text-xs font-mono font-bold text-emerald-700">
                0{idx + 1}.
              </div>
              <h3 className="text-sm font-bold text-slate-900">{tip.titleEn}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{tip.descEn}</p>
              <p dir="rtl" className="text-xs sm:text-sm text-slate-700 leading-relaxed pt-1">
                {tip.descUr}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
