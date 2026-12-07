import fs from 'fs';
import path from 'path';
import type { OverseasJobListing } from '../src/types/jobs.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const OVERSEAS_FILE = path.join(DATA_DIR, 'overseasJobs.json');

const SEED_OVERSEAS_JOBS: OverseasJobListing[] = [
  {
    id: 'oec-saudi-electrician-tech-2026',
    title: 'Industrial Electrician & HVAC Technician',
    titleUrdu: 'انڈسٹریل الیکٹریشن اور HVAC ٹیکنیشن',
    country: 'Saudi Arabia',
    city: 'Riyadh & Dammam',
    skillCategory: 'Skilled Trades',
    educationRequired: 'Matric + DAE / NAVTTC Certificate',
    channelName: 'OEC Pakistan (Govt-to-Govt)',
    portalName: 'OEC Pakistan',
    salaryDisplay: 'SAR 2,800 – 3,800 / Month',
    benefits: 'Free Accommodation, Medical & Return Ticket',
    lastDate: '2026-12-30',
    ageLimit: '22 – 42 Years',
    eligibility:
      'Matric with 2-year Electrical/HVAC diploma or NAVTTC Takamol skill certificate and minimum 3 years Gulf or industrial experience.',
    eligibilityUrdu:
      'میٹرک کے ساتھ الیکٹریکل/HVAC ڈپلومہ یا NAVTTC تکامل سرٹیفکیٹ اور کم از کم 3 سال کا تجربہ۔',
    checklist: [
      { category: 'Passport', detail: 'Machine-readable Pakistani Passport valid for at least 8 months' },
      { category: 'CV / Resume Format', detail: '2-page trade CV listing machines, voltage panels & Gulf experience' },
      { category: 'Attestation', detail: 'NAVTTC / TEVTA Diploma & Saudi Takamol skill test verification' },
      { category: 'Interview', detail: 'In-person trade test & delegation interview at OEC Islamabad/Lahore' },
    ],
    stepsEnglish: [
      'Create your jobseeker profile on the official Overseas Employment Corporation portal (oec.gov.pk).',
      'Select the active Saudi Arabia Technical & Electrician demand and pay the official OEC Rs. 1,000 challan via Bank Alfalah / 1Link.',
      'Upload your passport copy, trade certificates, and experience letters.',
      'Attend the OEC/Saudi delegation skill test and verify visa E-Number before Gamca medical.',
    ],
    stepsRomanUrdu: [
      'سب سے پہلے حکومتِ پاکستان کے آفیشل OEC پورٹل (oec.gov.pk) پر اپنا اکاؤنٹ بنائیں۔',
      'سعودی عرب الیکٹریشن/ٹیکنیشن کی آسامی منتخب کریں اور صرف آفیشل چالان (1,000 روپے) بینک میں جمع کروائیں۔',
      'اپنا پاسپورٹ، ڈپلومہ اور تجربے کے سرٹیفکیٹ اپ لوڈ کریں۔',
      'OEC کے ذریعے سعودی وفد کو ٹیسٹ/انٹرویو دیں اور ویزا E-Number آن لائن چیک کیے بغیر کسی ایجنٹ کو پیسے نہ دیں۔',
    ],
    scamTipEn:
      'OEC is a Government of Pakistan organization—never pay lakhs of rupees to unverified sub-agents for OEC demands. Verify any private agency demand at beoe.gov.pk using the Permission Number.',
    scamTipUr:
      'OEC سرکاری ادارہ ہے، کسی غیر متعلقہ ایجنٹ کو لاکھوں روپے ہرگز نہ دیں۔ اگر پرائیویٹ ایجنسی کے ذریعے جائیں تو beoe.gov.pk پر پرمیشن نمبر اور لائسنس لازمی چیک کریں۔',
    applyUrl: 'https://oec.gov.pk',
  },
  {
    id: 'dubai-uae-driver-logistics-2026',
    title: 'Heavy / Light Vehicle Driver & Warehouse Coordinator',
    titleUrdu: 'ہیوی / لائٹ ڈرائیور اور ویئر ہاؤس کوآرڈینیٹر',
    country: 'UAE (Dubai)',
    city: 'Dubai & Abu Dhabi',
    skillCategory: 'Skilled Trades',
    educationRequired: 'Matric / FA + Valid LTV/HTV or UAE License',
    channelName: 'BE&OE Verified Overseas Demand',
    portalName: 'BE&OE',
    salaryDisplay: 'AED 2,500 – 4,200 / Month',
    benefits: 'Company Accommodation, Transport & UAE Medical Card',
    lastDate: '2026-12-28',
    ageLimit: '23 – 40 Years',
    eligibility:
      'Matric or Intermediate pass with clean driving record, basic English road sign reading, and valid Pakistani HTV/LTV or GCC/UAE driving license.',
    eligibilityUrdu:
      'میٹرک یا ایف اے پاس، صاف ڈرائیونگ ریکارڈ اور درست پاکستانی LTV/HTV یا خلیجی/دبئی لائسنس۔',
    checklist: [
      { category: 'Passport', detail: 'Valid Pakistani Passport (6+ months) & CNIC copy' },
      { category: 'CV / Resume Format', detail: 'Clear 1-page PDF CV with license category, issue date & photo' },
      { category: 'Attestation', detail: 'Police Character Certificate & Driving License verification' },
      { category: 'Interview', detail: 'Video or Lahore/Rawalpindi trade center road-sign assessment' },
    ],
    stepsEnglish: [
      'Search active UAE driver permission numbers on the Bureau of Emigration portal (beoe.gov.pk).',
      'Confirm the Overseas Employment Promoter (OEP) license status is "Active" on beoe.gov.pk.',
      'Submit your CV, passport copy, and license scan to the verified OEP office or apply via GulfTalent.',
      'After selection, complete Protector of Emigrants endorsement before flying to Dubai.',
    ],
    stepsRomanUrdu: [
      'بیورو آف امیگریشن کی ویب سائٹ (beoe.gov.pk) پر جا کر دبئی ڈرائیور کی منظور شدہ ڈیمانڈ اور ایجنسی کا لائسنس چیک کریں۔',
      'صرف Active لائسنس والے آفس میں اپنی CV، پاسپورٹ اور ڈرائیونگ لائسنس کی کاپی جمع کروائیں۔',
      'انٹرویو پاس ہونے پر آن لائن دبئی ورک پرمٹ کی تصدیق کریں اور پروٹیکٹر آفس سے مہر لگوا کر روانہ ہوں۔',
    ],
    scamTipEn:
      'Never travel to UAE on a Visit Visa with a promise of "free conversion to work visa" from an unverified broker. Always verify your UAE offer letter via MOHRE and Protector stamp at beoe.gov.pk.',
    scamTipUr:
      'کسی ایجنٹ کے کہنے پر وزٹ ویزے پر کام کے لیے دبئی نہ جائیں۔ ہمیشہ اصل ورک آفر لیٹر اور پروٹیکٹر اسٹیمپ (beoe.gov.pk) کی تصدیق کریں۔',
    applyUrl: 'https://beoe.gov.pk',
  },
  {
    id: 'dubai-uae-admin-accounts-2026',
    title: 'Office Administrator & Accounts Coordinator',
    titleUrdu: 'آفس ایڈمنسٹریٹر اور اکاؤنٹس کوآرڈینیٹر',
    country: 'UAE (Dubai)',
    city: 'Dubai (Business Bay)',
    skillCategory: 'Office / Admin',
    educationRequired: 'BA / B.Com / BBA',
    channelName: 'Bayt Verified Employer',
    portalName: 'Bayt',
    salaryDisplay: 'AED 4,800 – 6,500 / Month',
    benefits: 'Employment Visa, Health Insurance & Annual Air Ticket',
    lastDate: '2026-12-29',
    ageLimit: '22 – 36 Years',
    eligibility:
      'Bachelor degree in Commerce / Business Admin with strong MS Excel, Tally/QuickBooks, and business email communication.',
    eligibilityUrdu:
      'بی اے / بی کام / بی بی اے ڈگری، ایم ایس ایکسل، اکاؤنٹنگ سافٹ ویئر اور انگریزی ای میل لکھنے کی مہارت۔',
    checklist: [
      { category: 'Passport', detail: 'Valid Passport (minimum 6 months validity)' },
      { category: 'CV / Resume Format', detail: 'ATS-friendly 2-page PDF CV highlighting Excel & ERP skills' },
      { category: 'Attestation', detail: 'HEC + MOFA Pakistan + UAE Embassy degree attestation' },
      { category: 'Interview', detail: '2-round Zoom video interview with Dubai HR & Finance Manager' },
    ],
    stepsEnglish: [
      'Create a 100% complete profile on Bayt.com and upload your ATS-formatted PDF resume.',
      'Filter for "Office Administrator / Accounts" in Dubai and apply directly to verified company postings.',
      'Keep your HEC and MOFA attested bachelor degree ready for UAE Ministry of Labour visa processing.',
    ],
    stepsRomanUrdu: [
      'Bayt.com پر اپنا پروفائل مکمل کریں اور صاف انگریزی فارمیٹ میں PDF CV اپ لوڈ کریں۔',
      'دبئی میں Office Admin / Accounts کی تصدیق شدہ کمپنیوں کی آسامیوں پر براہِ راست اپلائی کریں۔',
      'آفر لیٹر ملنے پر اپنی ڈگری HEC، دفتر خارجہ (MOFA) اور UAE ایمبیسی سے لازمی تصدیق کروائیں۔',
    ],
    scamTipEn:
      'Genuine corporate employers on Bayt and GulfTalent NEVER charge recruitment fees or ask for Western Union / JazzCash money for interview slots.',
    scamTipUr:
      'Bayt یا GulfTalent پر مستند کمپنیاں انٹرویو یا جاب آفر کے لیے کبھی پیسے نہیں مانگتیں۔ کسی بھی فیس کے مطالبے پر فوراً انکار کر دیں۔',
    applyUrl: 'https://www.bayt.com/en/uae/jobs/',
  },
  {
    id: 'qatar-hospitality-general-labor-2026',
    title: 'Facility Helper, Security & Warehouse Staff',
    titleUrdu: 'فیسلٹی ہیلپر، سیکیورٹی اور ویئر ہاؤس اسٹاف',
    country: 'Qatar',
    city: 'Doha & Lusail',
    skillCategory: 'General Labor',
    educationRequired: 'Matric / FA / BA',
    channelName: 'GulfTalent / BE&OE Approved',
    portalName: 'BE&OE',
    salaryDisplay: 'QAR 1,800 – 2,600 / Month',
    benefits: 'Free Housing, Meals / Allowance, Overtime & Visa',
    lastDate: '2026-12-31',
    ageLimit: '21 – 38 Years',
    eligibility:
      'Matric, FA, or BA pass with good physical fitness, basic English comprehension, and clean police clearance.',
    eligibilityUrdu:
      'میٹرک، ایف اے یا بی اے پاس، اچھی جسمانی صحت، بنیادی انگریزی کی سمجھ اور صاف پولیس کریکٹر سرٹیفکیٹ۔',
    checklist: [
      { category: 'Passport', detail: 'Pakistani Passport valid for 1 year + 4 white-bg photos' },
      { category: 'CV / Resume Format', detail: 'Simple 1-page biodata CV with height, weight & work history' },
      { category: 'Attestation', detail: 'Matric/FA certificate copy & District Police Clearance' },
      { category: 'Interview', detail: 'Physical & verbal screening via QVC (Qatar Visa Center) Pakistan' },
    ],
    stepsEnglish: [
      'Verify the Qatar demand Permission Number on beoe.gov.pk under "Foreign Jobs".',
      'Submit your CV and passport copy to the authorized OEP listed on the BE&OE portal.',
      'Once selected, complete biometrics and medical screening directly at Qatar Visa Center (QVC) in Islamabad, Lahore, or Karachi.',
    ],
    stepsRomanUrdu: [
      'beoe.gov.pk پر جا کر قطر کی ڈیمانڈ کا پرمیشن نمبر اور منظور شدہ ایجنسی کا نام چیک کریں۔',
      'منظور شدہ آفس میں اپنی CV اور پاسپورٹ کی کاپی جمع کروائیں۔',
      'سلیکشن کے بعد اسلام آباد، لاہور یا کراچی میں قطر ویزا سینٹر (QVC) پر بائیومیٹرک اور میڈیکل کروائیں۔',
    ],
    scamTipEn:
      'Qatar work visas for Pakistanis require biometric verification at official Qatar Visa Centers (QVC). Never pay anyone claiming they can bypass QVC biometrics.',
    scamTipUr:
      'قطر ورک ویزا کے لیے پاکستان میں QVC سینٹر پر فنگر پرنٹس اور میڈیکل لازمی ہے۔ کوئی بھی بغیر QVC کے ویزے کا دعویٰ کرے تو وہ فراڈ ہے۔',
    applyUrl: 'https://beoe.gov.pk/foreign-jobs',
  },
  {
    id: 'oman-technician-maintenance-2026',
    title: 'MEP Building Technician & Solar Installer',
    titleUrdu: 'MEP بلڈنگ ٹیکنیشن اور سولر انسٹالر',
    country: 'Oman',
    city: 'Muscat & Sohar',
    skillCategory: 'Skilled Trades',
    educationRequired: 'Matric + DAE / Technical Diploma',
    channelName: 'GulfTalent Verified Recruitment',
    portalName: 'GulfTalent',
    salaryDisplay: 'OMR 180 – 260 / Month',
    benefits: 'Shared Housing, Transport & Medical Insurance',
    lastDate: '2026-12-27',
    ageLimit: '22 – 40 Years',
    eligibility:
      'Matric with DAE or technical diploma in Plumbing, Electrical, or Solar PV installation and 2+ years site experience.',
    eligibilityUrdu:
      'میٹرک کے ساتھ الیکٹریکل، پلمبنگ یا سولر ٹیکنالوجی ڈپلومہ اور کم از کم 2 سال کا عملی تجربہ۔',
    checklist: [
      { category: 'Passport', detail: 'Valid Pakistani Passport (6+ months)' },
      { category: 'CV / Resume Format', detail: 'Technical resume detailing solar inverter / MEP maintenance skills' },
      { category: 'Attestation', detail: 'TEVTA / Board diploma attestation by MOFA Pakistan' },
      { category: 'Interview', detail: 'Online technical assessment with Muscat engineering lead' },
    ],
    stepsEnglish: [
      'Register on GulfTalent.com and filter Oman engineering/technician openings.',
      'Apply directly with your technical CV showing solar or MEP certifications.',
      'After receiving an official Oman employment visa, register your agreement with BE&OE Protector in Pakistan.',
    ],
    stepsRomanUrdu: [
      'GulfTalent.com پر اکاؤنٹ بنائیں اور عمان (Muscat/Sohar) میں ٹیکنیشن کی نوکریاں منتخب کریں۔',
      'اپنی ٹیکنیکل CV میں سولر یا الیکٹریکل تجربہ واضح لکھ کر اپلائی کریں۔',
      'ویزا آنے پر ROP عمان پورٹل سے تصدیق کریں اور پاکستان سے پروٹیکٹر لگوا کر جائیں۔',
    ],
    scamTipEn:
      'Verify any Omani employer registration and check that your visa category matches your trade before paying travel charges.',
    scamTipUr:
      'عمان ویزا پر جانے سے پہلے یہ ضرور چیک کریں کہ ویزا کی کیٹیگری آپ کے کام کے مطابق ہے اور کمپنی مستند ہے۔',
    applyUrl: 'https://www.gulftalent.com/oman/jobs',
  },
  {
    id: 'bahrain-office-sales-admin-2026',
    title: 'Customer Operations & Office Support Executive',
    titleUrdu: 'کسٹمر آپریشنز اور آفس سپورٹ ایگزیکٹو',
    country: 'Bahrain',
    city: 'Manama',
    skillCategory: 'Office / Admin',
    educationRequired: 'FA / BA / BBA',
    channelName: 'Bayt Gulf Careers',
    portalName: 'Bayt',
    salaryDisplay: 'BHD 300 – 450 / Month',
    benefits: 'LMRA Work Visa, Annual Leave & Medical',
    lastDate: '2026-12-29',
    ageLimit: '21 – 35 Years',
    eligibility:
      'Intermediate (FA) or Bachelor degree with clear spoken English, MS Office skills, and 1+ year customer/admin desk experience.',
    eligibilityUrdu:
      'ایف اے یا بی اے پاس، انگریزی بولنے اور ایم ایس آفس چلانے کی مہارت اور کم از کم 1 سال کا دفتری تجربہ۔',
    checklist: [
      { category: 'Passport', detail: 'Valid Passport (minimum 6 months remaining)' },
      { category: 'CV / Resume Format', detail: 'Clean 2-page PDF CV with contact email & WhatsApp' },
      { category: 'Attestation', detail: 'MOFA attested academic certificate & police clearance' },
      { category: 'Interview', detail: 'Online HR screening + spoken English evaluation' },
    ],
    stepsEnglish: [
      'Apply through Bayt.com Bahrain listings directly to verified Manama companies.',
      'Complete the online video interview and request your official Bahrain LMRA work permit number.',
      'Verify the Bahrain visa online on the LMRA portal before completing Protector formalities in Pakistan.',
    ],
    stepsRomanUrdu: [
      'Bayt.com پر بحرین کی مستند کمپنیوں میں براہِ راست آن لائن اپلائی کریں۔',
      'آن لائن انٹرویو پاس کرنے کے بعد کمپنی سے بحرین LMRA ویزا نمبر حاصل کریں۔',
      'LMRA ویب سائٹ پر اپنا ویزا چیک کرنے کے بعد پاکستان میں پروٹیکٹر کروائیں۔',
    ],
    scamTipEn:
      'Bahrain work visas are verifiable directly on the official Labour Market Regulatory Authority (LMRA) portal. Never accept paper-only screenshots.',
    scamTipUr:
      'بحرین کے تمام ورک ویزے LMRA کی آفیشل ویب سائٹ پر چیک ہو سکتے ہیں۔ صرف کاغذی پرچی یا تصویر پر یقین نہ کریں۔',
    applyUrl: 'https://www.bayt.com/en/bahrain/jobs/',
  },
  {
    id: 'uk-healthcare-it-skilled-worker-2026',
    title: 'Software Engineer / Data Analyst (UK Skilled Worker Visa)',
    titleUrdu: 'سافٹ ویئر انجینئر / ڈیٹا اینالسٹ (UK اسکلڈ ورکر ویزا)',
    country: 'UK',
    city: 'London, Manchester & Birmingham',
    skillCategory: 'IT / Software & Data Engineering',
    educationRequired: 'BS / Master in CS, SE, Data Science',
    channelName: 'LinkedIn UK Visa-Sponsored Employers',
    portalName: 'LinkedIn',
    salaryDisplay: 'GBP 42,000 – 62,000 / Year',
    benefits: 'Certificate of Sponsorship (CoS), NHS Access & Relocation Support',
    lastDate: '2026-12-31',
    ageLimit: '22 – 45 Years',
    eligibility:
      'BS or MS in Computer Science / Data Engineering, 2+ years production experience (React, Python, SQL, Cloud), and UKVI IELTS (4.0+ each band).',
    eligibilityUrdu:
      'کمپیوٹر سائنس یا ڈیٹا انجینئرنگ میں بی ایس/ماسٹرز ڈگری، 2 سال کا عملی تجربہ اور UKVI IELTS پاس۔',
    checklist: [
      { category: 'Passport', detail: 'Valid Pakistani Passport + UKVI IELTS / Ecctis English check' },
      { category: 'CV / Resume Format', detail: 'UK-format 2-page CV (no photo/CNIC) with GitHub & portfolio links' },
      { category: 'Attestation', detail: 'HEC Degree + Ecctis comparability & TB Test from IOM Pakistan' },
      { category: 'Interview', detail: '3-stage technical coding, system design & culture-fit interviews' },
    ],
    stepsEnglish: [
      'Use LinkedIn Jobs filtering Location: United Kingdom + keyword "Visa Sponsorship" or check the UK Home Office Licensed Sponsors list.',
      'Tailor your CV to UK format (no date of birth, marital status, or photo) and apply directly on company career pages.',
      'Once offered a role, receive your Certificate of Sponsorship (CoS) and apply for the UK Skilled Worker Visa via GOV.UK.',
    ],
    stepsRomanUrdu: [
      'LinkedIn Jobs پر United Kingdom اور "Visa Sponsorship" سرچ کر کے براہِ راست برطانوی کمپنیوں میں اپلائی کریں۔',
      'برطانوی فارمیٹ کی CV بنائیں (جس میں تصویر یا شناختی کارڈ نمبر نہ ہو) اور GitHub/پراجیکٹس شامل کریں۔',
      'جاب آفر اور CoS لیٹر ملنے کے بعد GOV.UK پورٹل پر خود ویزا اپلائی کریں۔',
    ],
    scamTipEn:
      'Only UK Home Office Licensed Sponsors can issue a real Certificate of Sponsorship (CoS). Never pay Pakistani "UK visa consultants" for guaranteed sponsorship letters.',
    scamTipUr:
      'برطانیہ کا اصلی CoS لیٹر صرف UK Home Office سے رجسٹرڈ کمپنی ہی جاری کر سکتی ہے۔ کسی ایجنٹ سے جعلی اسپانسرشپ لیٹر ہرگز نہ خریدیں۔',
    applyUrl: 'https://www.linkedin.com/jobs/search/?keywords=Software%20Engineer%20Visa%20Sponsorship&location=United%20Kingdom',
  },
  {
    id: 'europe-germany-oec-opportunity-2026',
    title: 'Electrical / Mechatronics Technician & IT Specialist (EU Blue Card / Chancenkarte)',
    titleUrdu: 'الیکٹریکل ٹیکنیشن اور آئی ٹی اسپیشلسٹ (جرمنی / یورپ)',
    country: 'Europe',
    city: 'Berlin, Munich & Frankfurt (Germany / EU)',
    skillCategory: 'IT / Software & Data Engineering',
    educationRequired: 'BS / DAE Recognized Degree',
    channelName: 'OEC Pakistan & LinkedIn EU Mobility',
    portalName: 'OEC Pakistan',
    salaryDisplay: 'EUR 3,800 – 5,400 / Month',
    benefits: 'EU Blue Card / Work Residence, 30 Days Paid Leave & Family Sponsorship',
    lastDate: '2026-12-30',
    ageLimit: '22 – 45 Years',
    eligibility:
      'Recognized University degree (listed H+ on Anabin) in CS, Engineering, or Technical field with 2+ years experience. English working proficiency (German A1/B1 is a bonus).',
    eligibilityUrdu:
      'HEC اور Anabin سے منظور شدہ یونیورسٹی ڈگری (آئی ٹی یا انجینئرنگ) اور کم از کم 2 سال کا تجربہ۔',
    checklist: [
      { category: 'Passport', detail: 'Pakistani Passport valid for 12+ months' },
      { category: 'CV / Resume Format', detail: 'Europass CV format with clear timeline & degree recognition' },
      { category: 'Attestation', detail: 'HEC + MOFA Attestation & Anabin / ZAB Degree Recognition' },
      { category: 'Interview', detail: 'Online employer technical interview + German Embassy Islamabad appointment' },
    ],
    stepsEnglish: [
      'Verify your Pakistani university degree is H+ on the German Anabin database or apply for ZAB recognition.',
      'Check active European/German tech & skilled calls on OEC Pakistan (oec.gov.pk) and LinkedIn EU.',
      'Obtain a signed German employment contract and book your Work / EU Blue Card visa appointment directly via the German Embassy.',
    ],
    stepsRomanUrdu: [
      'سب سے پہلے اپنی یونیورسٹی ڈگری Anabin یا ZAB سے منظور کروائیں اور HEC/MOFA سے تصدیق کروائیں۔',
      'OEC پاکستان (oec.gov.pk) اور LinkedIn پر یورپ/جرمنی کی براہِ راست کمپنیوں میں اپلائی کریں۔',
      'جاب کانٹریکٹ ملنے کے بعد خود جرمن ایمبیسی اسلام آباد یا قونصلیٹ کراچی سے ورک ویزا اپائنٹمنٹ لیں۔',
    ],
    scamTipEn:
      'German and European work visas do not require "agent connections"—embassy appointments and EU Blue Card rules are completely transparent and merit-based.',
    scamTipUr:
      'جرمنی اور یورپ کے ورک ویزے خالصتاً میرٹ اور اصل جاب کانٹریکٹ پر ملتے ہیں؛ کسی ایجنٹ کے ذریعے جعلی ورک پرمٹ نہ بنوائیں۔',
    applyUrl: 'https://oec.gov.pk',
  },
  {
    id: 'remote-intl-fullstack-data-2026',
    title: 'Remote Full-Stack Developer & Data Engineer (USD Paid)',
    titleUrdu: 'ریموٹ فل اسٹیک ڈویلپر اور ڈیٹا انجینئر (ڈالر تنخواہ)',
    country: 'Remote International',
    city: 'Work from Pakistan (Global Teams)',
    skillCategory: 'IT / Software & Data Engineering',
    educationRequired: 'BS / Self-Taught Portfolio',
    channelName: 'LinkedIn Global Remote Jobs',
    portalName: 'LinkedIn',
    salaryDisplay: 'USD 2,200 – 4,800 / Month',
    benefits: '100% Work from Home in Pakistan, USD Payout via Elevate / Payoneer / Wire',
    lastDate: '2026-12-31',
    ageLimit: '18 – 50 Years',
    eligibility:
      'Strong proficiency in TypeScript, React, Node.js, Python, or SQL/ETL pipelines, fluent written/spoken English, and reliable home internet.',
    eligibilityUrdu:
      'React، TypeScript، Python یا ڈیٹا انجینئرنگ میں مضبوط مہارت، اچھی انگریزی اور قابلِ اعتماد انٹرنیٹ کنکشن۔',
    checklist: [
      { category: 'Passport', detail: 'Valid CNIC / Passport for Deel / Remote.com contractor KYC & PSEB registration' },
      { category: 'CV / Resume Format', detail: '1-page US-style Resume + live GitHub / deployed case studies' },
      { category: 'Attestation', detail: 'No embassy attestation needed; verify bank IBAN / Payoneer / Elevate account' },
      { category: 'Interview', detail: 'Async coding test + live pair programming & English communication call' },
    ],
    stepsEnglish: [
      'Set LinkedIn Jobs filter to "Remote" and Location "Worldwide" or "EMEA".',
      'Apply with a clean 1-page resume focused on measurable engineering impact and live project links.',
      'Register as a Pakistani IT freelancer/exporter with PSEB (techdestination.com) to benefit from reduced IT export tax rates on incoming USD remittances.',
    ],
    stepsRomanUrdu: [
      'LinkedIn Jobs میں Remote اور Worldwide فلٹر لگا کر بین الاقوامی کمپنیوں میں اپلائی کریں۔',
      'ایک صفحے کی مختصر اور مضبوط Resume بنائیں جس میں آپ کے GitHub اور لائیو پراجیکٹس کے لنکس ہوں۔',
      'نوکری ملنے پر Deel یا Payoneer/بینک کے ذریعے ڈالر منگوائیں اور کم ٹیکس کے لیے PSEB میں فری لانس رجسٹریشن کروائیں۔',
    ],
    scamTipEn:
      'Never pay a "security deposit", "equipment shipping fee", or "software training fee" for a remote international job, and never accept Telegram-only crypto task offers.',
    scamTipUr:
      'کسی بھی آن لائن ریموٹ جاب کے لیے سیکیورٹی فیس، لیپ ٹاپ شپنگ فیس یا ٹریننگ فیس ہرگز ادا نہ کریں۔',
    applyUrl: 'https://www.linkedin.com/jobs/search/?f_WT=2&keywords=Remote%20Software%20Data%20Engineer',
  },
  {
    id: 'saudi-office-coordinator-2026',
    title: 'Document Controller & Site Admin Officer',
    titleUrdu: 'ڈاکومنٹ کنٹرولر اور سائٹ ایڈمن آفیسر',
    country: 'Saudi Arabia',
    city: 'Jeddah & NEOM Region',
    skillCategory: 'Office / Admin',
    educationRequired: 'FA / BA / B.Com',
    channelName: 'GulfTalent / OEC Verified',
    portalName: 'GulfTalent',
    salaryDisplay: 'SAR 4,000 – 5,800 / Month',
    benefits: 'Housing Allowance, Transport & Medical Insurance',
    lastDate: '2026-12-28',
    ageLimit: '23 – 38 Years',
    eligibility:
      'BA / B.Com / FA with 2+ years experience in construction document control, Aconex/MS Office, and strong English reporting.',
    eligibilityUrdu:
      'بی اے / بی کام یا ایف اے پاس، کنسٹرکشن یا آفس ڈاکومنٹ کنٹرول اور ایم ایس آفس کا 2 سالہ تجربہ۔',
    checklist: [
      { category: 'Passport', detail: 'Valid Pakistani Passport (8+ months)' },
      { category: 'CV / Resume Format', detail: '2-page PDF CV highlighting Aconex / MS Excel & project admin experience' },
      { category: 'Attestation', detail: 'HEC & MOFA attested degree + Saudi Culture attestation' },
      { category: 'Interview', detail: 'Video interview with Saudi project HR & admin director' },
    ],
    stepsEnglish: [
      'Apply on GulfTalent.com for Saudi Document Controller / Admin Coordinator postings.',
      'Ensure your BA/B.Com degree is attested by HEC, MOFA, and Saudi Cultural Attaché before visa stamping.',
      'Verify your Saudi work visa via Enjazit / Saudi Visa Platform and register with BE&OE Protector.',
    ],
    stepsRomanUrdu: [
      'GulfTalent.com پر سعودی عرب میں Document Controller / Admin کی آسامیوں پر اپلائی کریں۔',
      'سعودی ویزا لگنے سے پہلے اپنی ڈگری HEC، MOFA اور سعودی کلچر سے تصدیق کروائیں۔',
      'Enjazit پر ویزا تصدیق ہونے کے بعد پاکستان سے پروٹیکٹر لگوا کر سفر کریں۔',
    ],
    scamTipEn:
      'Always check Saudi visa details on visa.mofa.gov.sa and confirm the employer name matches your signed contract.',
    scamTipUr:
      'سعودی ویزے کی تصدیق ہمیشہ visa.mofa.gov.sa پر کریں اور دیکھیں کہ ویزے پر کمپنی کا نام آپ کے کانٹریکٹ کے مطابق ہے۔',
    applyUrl: 'https://www.gulftalent.com/saudi-arabia/jobs',
  },
];

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function getAllOverseasJobs(): OverseasJobListing[] {
  ensureDataDir();
  if (!fs.existsSync(OVERSEAS_FILE)) {
    fs.writeFileSync(OVERSEAS_FILE, JSON.stringify(SEED_OVERSEAS_JOBS, null, 2), 'utf-8');
    return [...SEED_OVERSEAS_JOBS];
  }
  try {
    const raw = fs.readFileSync(OVERSEAS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OverseasJobListing[]) : [...SEED_OVERSEAS_JOBS];
  } catch {
    return [...SEED_OVERSEAS_JOBS];
  }
}
