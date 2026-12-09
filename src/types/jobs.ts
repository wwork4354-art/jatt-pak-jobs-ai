export type EducationLevel =
  | 'Middle'
  | 'Matric'
  | 'FA / FSc'
  | 'BA / BSc'
  | 'BS / Master'
  | 'Diploma / Technical';

export type Province =
  | 'Punjab'
  | 'Sindh'
  | 'KPK'
  | 'Balochistan'
  | 'Islamabad';

export type Department =
  | 'PPSC'
  | 'FPSC'
  | 'NTS'
  | 'Police'
  | 'Army'
  | 'Education'
  | 'Health'
  | 'Banks'
  | 'Other';

export type Sector = 'Government' | 'Private';

export interface JobListing {
  id: string;
  title: string;
  titleUrdu?: string;
  department: Department;
  organization: string;
  sector: Sector;
  education: EducationLevel;
  province: Province;
  city: string;
  lastDate: string;
  ageLimit: string;
  vacancies?: string;
  scaleOrSalary?: string;
  eligibility: string;
  eligibilityUrdu?: string;
  requiredDocuments: string[];
  stepsEnglish: string[];
  stepsRomanUrdu: string[];
  applyUrl: string;
  createdAt: string;
  isAiResult?: boolean;
  sourceTitle?: string;
}

export type OverseasCountry =
  | 'Saudi Arabia'
  | 'UAE (Dubai)'
  | 'Qatar'
  | 'Oman'
  | 'Bahrain'
  | 'UK'
  | 'Europe'
  | 'USA / Canada'
  | 'Remote International';

export type GlobalQuickFilter =
  | 'all_world'
  | 'pakistan_govt'
  | 'private_jobs'
  | 'europe_uk'
  | 'gulf'
  | 'matric_no_exp';

export type OverseasSkillCategory =
  | 'IT / Software & Data Engineering'
  | 'Skilled Trades'
  | 'Office / Admin'
  | 'General Labor';

export interface OverseasChecklistItem {
  category: 'Passport' | 'CV / Resume Format' | 'Attestation' | 'Interview';
  detail: string;
}

export interface OverseasJobListing {
  id: string;
  title: string;
  titleUrdu: string;
  country: OverseasCountry;
  city: string;
  skillCategory: OverseasSkillCategory;
  educationRequired: string;
  channelName: string;
  portalName: 'OEC Pakistan' | 'BE&OE' | 'Bayt' | 'GulfTalent' | 'LinkedIn';
  salaryDisplay: string;
  benefits: string;
  lastDate: string;
  ageLimit: string;
  eligibility: string;
  eligibilityUrdu: string;
  checklist: OverseasChecklistItem[];
  stepsEnglish: string[];
  stepsRomanUrdu: string[];
  scamTipEn: string;
  scamTipUr: string;
  applyUrl: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface AiJobSearchResponse {
  summary: string;
  jobs: JobListing[];
  sources: GroundingSource[];
}

export type AdminAuthMode = 'env' | 'claimed' | 'unclaimed';

export interface AdminStatusResponse {
  configured: boolean;
  mode: AdminAuthMode;
}

export type SubscriptionStatus = 'none' | 'active' | 'expired';

export interface SubscriptionRecord {
  activatedAt: number;
  expiresAt: number;
  subscriberName?: string;
  mobileNumber?: string;
  codeUsed?: string;
  method: 'code' | 'admin_approval';
}

export type PaymentRequestStatus = 'pending' | 'approved' | 'rejected';

export interface PaymentRequestRecord {
  id: string;
  fullName: string;
  mobileNumber: string;
  transactionId: string;
  submittedAt: string;
  status: PaymentRequestStatus;
  issuedCode?: string;
  approvedAt?: string;
}

export interface GeneratedCodeRecord {
  code: string;
  forName?: string;
  forMobile?: string;
  createdAt: string;
}

export type EcosystemBadgeTone = 'free' | 'paid' | 'trial';

export type EcosystemTier = 'free' | 'paid' | 'trial';

export interface EcosystemAppItem {
  id: string;
  name: string;
  tier: EcosystemTier;
  badge: string;
  badgeTone: EcosystemBadgeTone;
  priceLabel?: string;
  url: string;
  description: string;
}

export const EDUCATION_LEVELS: {
  id: EducationLevel;
  labelEn: string;
  labelUr: string;
  shortTag: string;
}[] = [
  { id: 'Middle', labelEn: 'Middle', labelUr: 'مڈل', shortTag: 'Middle (مڈل)' },
  { id: 'Matric', labelEn: 'Matric', labelUr: 'میٹرک', shortTag: 'Matric (میٹرک)' },
  { id: 'FA / FSc', labelEn: 'FA / FSc', labelUr: 'انٹرمیڈیٹ', shortTag: 'FA / FSc (انٹرمیڈیٹ)' },
  { id: 'BA / BSc', labelEn: 'BA / BSc', labelUr: 'بی اے', shortTag: 'BA / BSc (بی اے)' },
  { id: 'BS / Master', labelEn: 'BS / Master', labelUr: 'ماسٹرز', shortTag: 'BS / Master (ماسٹرز)' },
  {
    id: 'Diploma / Technical',
    labelEn: 'Diploma / Technical',
    labelUr: 'ڈپلومہ / ٹیکنیکل',
    shortTag: 'Diploma / Technical',
  },
];

export const PROVINCES: { id: Province; labelEn: string; labelUr: string }[] = [
  { id: 'Punjab', labelEn: 'Punjab', labelUr: 'پنجاب' },
  { id: 'Sindh', labelEn: 'Sindh', labelUr: 'سندھ' },
  { id: 'KPK', labelEn: 'KPK', labelUr: 'خیبر پختونخوا' },
  { id: 'Balochistan', labelEn: 'Balochistan', labelUr: 'بلوچستان' },
  { id: 'Islamabad', labelEn: 'Islamabad', labelUr: 'اسلام آباد' },
];

export const DEPARTMENTS: { id: Department; labelEn: string; labelUr: string }[] = [
  { id: 'PPSC', labelEn: 'PPSC', labelUr: 'پنجاب پبلک سروس کمیشن' },
  { id: 'FPSC', labelEn: 'FPSC', labelUr: 'فیڈرل پبلک سروس کمیشن' },
  { id: 'NTS', labelEn: 'NTS', labelUr: 'این ٹی ایس' },
  { id: 'Police', labelEn: 'Police', labelUr: 'پولیس' },
  { id: 'Army', labelEn: 'Army', labelUr: 'پاک آرمی' },
  { id: 'Education', labelEn: 'Education', labelUr: 'تعلیم' },
  { id: 'Health', labelEn: 'Health', labelUr: 'صحت' },
  { id: 'Banks', labelEn: 'Banks', labelUr: 'بینکس' },
  { id: 'Other', labelEn: 'Other / Tech', labelUr: 'دیگر / ٹیک' },
];

export const OVERSEAS_COUNTRIES: {
  id: OverseasCountry;
  labelEn: string;
  labelUr: string;
}[] = [
  { id: 'Saudi Arabia', labelEn: 'Saudi Arabia', labelUr: 'سعودی عرب' },
  { id: 'UAE (Dubai)', labelEn: 'UAE (Dubai)', labelUr: 'دبئی / یواے ای' },
  { id: 'Qatar', labelEn: 'Qatar', labelUr: 'قطر' },
  { id: 'Oman', labelEn: 'Oman', labelUr: 'عمان' },
  { id: 'Bahrain', labelEn: 'Bahrain', labelUr: 'بحرین' },
  { id: 'UK', labelEn: 'UK', labelUr: 'برطانیہ (UK)' },
  { id: 'Europe', labelEn: 'Europe', labelUr: 'یورپ' },
  { id: 'USA / Canada', labelEn: 'USA / Canada', labelUr: 'امریکہ / کینیڈا' },
  {
    id: 'Remote International',
    labelEn: 'Remote International Jobs',
    labelUr: 'ریموٹ انٹرنیشنل',
  },
];

export const OVERSEAS_SKILL_CATEGORIES: {
  id: OverseasSkillCategory;
  labelEn: string;
  subLabel: string;
  labelUr: string;
}[] = [
  {
    id: 'IT / Software & Data Engineering',
    labelEn: 'IT / Software & Data Engineering',
    subLabel: 'BS / Tech / Remote',
    labelUr: 'آئی ٹی / سافٹ ویئر اور ڈیٹا انجینئرنگ',
  },
  {
    id: 'Skilled Trades',
    labelEn: 'Skilled Trades',
    subLabel: 'Electrician, Driver, Technician',
    labelUr: 'ہنرمند افراد (الیکٹریشن، ڈرائیور، ٹیکنیشن)',
  },
  {
    id: 'Office / Admin',
    labelEn: 'Office / Admin',
    subLabel: 'Coordinator, Accounts, HR',
    labelUr: 'آفس / ایڈمن اور اکاؤنٹس',
  },
  {
    id: 'General Labor',
    labelEn: 'General Labor',
    subLabel: 'Matric / FA / BA',
    labelUr: 'جنرل لیبر / ہیلپر (میٹرک / ایف اے / بی اے)',
  },
];
