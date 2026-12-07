import fs from 'fs';
import path from 'path';
import type {
  Department,
  EducationLevel,
  JobListing,
  Province,
  Sector,
} from '../src/types/jobs.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const JOBS_FILE = path.join(DATA_DIR, 'jobs.json');

const SEED_JOBS: JobListing[] = [
  {
    id: 'ppsc-assistant-bs16-2026',
    title: 'Assistant (BS-16) – Punjab Services & General Administration',
    titleUrdu: 'اسسٹنٹ (BS-16) – پنجاب سروسز اینڈ جنرل ایڈمنسٹریشن',
    department: 'PPSC',
    organization: 'Punjab Public Service Commission (PPSC)',
    sector: 'Government',
    education: 'BA / BSc',
    province: 'Punjab',
    city: 'Lahore & All Punjab Districts',
    lastDate: '2026-12-28',
    ageLimit: '18 – 25 Years (+5 Years General Relaxation = 30 Years)',
    vacancies: '45 Posts',
    scaleOrSalary: 'BS-16 (PKR 68,000 – 95,000 approx.)',
    eligibility:
      'Graduate (BA / BSc / BS 14-year or equivalent) in at least 2nd Division from an HEC-recognized university. Proficiency in MS Office and computer typing.',
    eligibilityUrdu:
      'ایچ ای سی سے منظور شدہ یونیورسٹی سے کم از کم سیکنڈ ڈویژن میں بی اے / بی ایس سی ڈگری اور کمپیوٹر (MS Office) کا علم۔',
    requiredDocuments: [
      'Original CNIC (شناختی کارڈ)',
      'Punjab Domicile Certificate (ڈومیسائل)',
      'BA / BSc Transcript & Degree',
      'Matric & Intermediate Certificates',
      'Paid PPSC Online Challan Receipt (Rs. 600)',
      '2 Passport-size Photographs (Blue/White Background)',
    ],
    stepsEnglish: [
      'Visit the official PPSC portal (www.ppsc.gop.pk) and click on "Apply Online".',
      'Select the post "Assistant (BS-16)" and read the consolidated advertisement.',
      'Generate your PSID challan number and pay Rs. 600 via JazzCash, Easypaisa, HBL Konnect, or ATM.',
      'Return to the PPSC portal, enter your CNIC, PSID receipt details, personal info, and upload your photo and CNIC scan.',
      'Review every detail carefully before clicking Final Submit and save/print your application number.',
    ],
    stepsRomanUrdu: [
      'سب سے پہلے PPSC کی آفیشل ویب سائٹ (www.ppsc.gop.pk) کھولیں اور Apply Online پر کلک کریں۔',
      'لسٹ میں سے Assistant (BS-16) کی آسامی منتخب کریں اور اشتہار غور سے پڑھیں۔',
      'اپنا PSID چالان نمبر جنریٹ کریں اور 600 روپے فیس JazzCash، Easypaisa یا بینک ایپ سے ادا کریں۔',
      'فیس جمع کروانے کے بعد دوبارہ پورٹل پر آ کر اپنا شناختی کارڈ نمبر، تعلیمی ریکارڈ اور تصویر اپ لوڈ کریں۔',
      'فارم اچھی طرح چیک کر کے Submit کریں اور اپلیکیشن نمبر پرنٹ یا محفوظ کر لیں۔',
    ],
    applyUrl: 'https://www.ppsc.gop.pk',
    createdAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'fpsc-inspector-customs-2026',
    title: 'Inspector Customs / Intelligence Officer (BS-16)',
    titleUrdu: 'انسپکٹر کسٹمز / انٹیلیجنس آفیسر (BS-16)',
    department: 'FPSC',
    organization: 'Federal Public Service Commission (FPSC) – FBR',
    sector: 'Government',
    education: 'BS / Master',
    province: 'Islamabad',
    city: 'Islamabad / All Pakistan Merit',
    lastDate: '2026-12-24',
    ageLimit: '20 – 28 Years (+5 Years General Age Relaxation)',
    vacancies: '82 Posts',
    scaleOrSalary: 'BS-16 + Federal Allowances',
    eligibility:
      'Second Class or Grade "C" Bachelor’s (16 years BS/Master preferred) in Economics, Commerce, Statistics, Accounting, Computer Science, Law, or Physics.',
    eligibilityUrdu:
      'اکنامکس، کامرس، کمپیوٹر سائنس، لاء یا متعلقہ مضمون میں سیکنڈ کلاس بیچلر/ماسٹرز ڈگری۔',
    requiredDocuments: [
      'Valid CNIC',
      'Provincial / Islamabad Domicile',
      'BS / Master & Matric/Inter Certificates',
      'FPSC Challan Form Receipt (Rs. 300)',
      'Recent Passport Photographs',
    ],
    stepsEnglish: [
      'Download the FPSC Challan Form (Rs. 300) from www.fpsc.gov.pk and deposit it in National Bank of Pakistan (NBP) or Treasury.',
      'Open the FPSC Online Recruitment System (GR) on www.fpsc.gov.pk.',
      'Fill in your CNIC, Treasury Receipt number, bank branch code, and exam center city.',
      'Enter your complete educational history and click Submit Online Application.',
      'Print the generated Application Form and keep your original bank receipt safe for the MCQ test.',
    ],
    stepsRomanUrdu: [
      'FPSC کی ویب سائٹ (www.fpsc.gov.pk) سے 300 روپے کا چالان فارم ڈاؤن لوڈ کر کے NBP بینک میں جمع کروائیں۔',
      'ویب سائٹ پر Apply Online کھولیں اور Inspector Customs کیس نمبر منتخب کریں۔',
      'بینک کی رسید نمبر، تاریخ، برانچ کوڈ اور قریبی امتحانی مرکز کا شہر درج کریں۔',
      'اپنی تعلیمی اسناد کی مکمل تفصیل درج کر کے فارم سبمٹ کریں۔',
      'اپلیکیشن فارم ڈاؤن لوڈ کر کے پرنٹ رکھ لیں؛ ٹیسٹ والے دن اصل بینک رسید ساتھ لے جانا ضروری ہے۔',
    ],
    applyUrl: 'https://www.fpsc.gov.pk',
    createdAt: '2026-12-02T08:30:00.000Z',
  },
  {
    id: 'punjab-police-constable-2026',
    title: 'Police Constable & Lady Constable (BS-07)',
    titleUrdu: 'پنجاب پولیس کانسٹیبل اور لیڈی کانسٹیبل (BS-07)',
    department: 'Police',
    organization: 'Punjab Police Department',
    sector: 'Government',
    education: 'Matric',
    province: 'Punjab',
    city: 'Lahore, Rawalpindi, Multan, Faisalabad & All Districts',
    lastDate: '2026-12-30',
    ageLimit: '18 – 22 Years',
    vacancies: '1,800+ Posts',
    scaleOrSalary: 'BS-07 (PKR 48,000 – 58,000 approx.)',
    eligibility:
      'Matriculation with minimum 50% marks from a recognized Board. Height: 5 ft 7 in (Male), 5 ft 2 in (Female). Chest: 33" x 34.5" (Male).',
    eligibilityUrdu:
      'تسلیم شدہ بورڈ سے کم از کم 50 فیصد نمبروں کے ساتھ میٹرک پاس۔ مردوں کا قد 5 فٹ 7 انچ اور خواتین کا 5 فٹ 2 انچ۔',
    requiredDocuments: [
      'Original & Attested CNIC',
      'District Domicile of Punjab',
      'Matric Result Card / Sanad',
      'Character Certificate from School/Police',
      '4 Attested Passport Photographs',
      'Application Form Fee Receipt',
    ],
    stepsEnglish: [
      'Download the official application form from punjabpolice.gov.pk or collect it from your District Police Lines.',
      'Fill out the form in neat capital letters and attach attested photocopies of Matric Sanad, CNIC, and Domicile.',
      'Submit the completed form in person at your respective District Police Lines recruitment desk before the deadline.',
      'Collect your physical measurement & running test slip on the spot.',
    ],
    stepsRomanUrdu: [
      'پنجاب پولیس کی ویب سائٹ (punjabpolice.gov.pk) سے فارم ڈاؤن لوڈ کریں یا ضلعی پولیس لائنز سے حاصل کریں۔',
      'فارم کو صاف انگریزی حروف میں پُر کریں اور میٹرک سند، شناختی کارڈ اور ڈومیسائل کی تصدیق شدہ کاپیاں ساتھ لگائیں۔',
      'مقررہ تاریخ سے پہلے اپنے ضلع کی پولیس لائنز میں جا کر بھرتی کاؤنٹر پر فارم جمع کروائیں۔',
      'فارم جمع کرواتے ہی اپنی دوڑ اور قد چیسٹ ٹیسٹ کی رول نمبر سلپ وصول کریں۔',
    ],
    applyUrl: 'https://punjabpolice.gov.pk',
    createdAt: '2026-12-03T10:15:00.000Z',
  },
  {
    id: 'pak-army-soldier-sipahi-2026',
    title: 'Join Pak Army as Soldier / Clerk / Cook',
    titleUrdu: 'پاک آرمی میں بطور سپاہی / کلرک / کُک شمولیت',
    department: 'Army',
    organization: 'Pakistan Army – AS&RC',
    sector: 'Government',
    education: 'Matric',
    province: 'KPK',
    city: 'Peshawar, Abbottabad, Mardan & All Pakistan AS&RCs',
    lastDate: '2026-12-31',
    ageLimit: '17.5 – 23 Years',
    vacancies: 'Multiple Batches',
    scaleOrSalary: 'Army Pay Scale + Free Medical, Mess & Housing',
    eligibility:
      'Matric pass for Soldier/Clerk (Intermediate preferred for Clerk). Middle pass eligible for Driver/Sanitary/Cook trades. Minimum height 5 ft 6 in.',
    eligibilityUrdu:
      'سپاہی اور کلرک کے لیے میٹرک پاس (کلرک کے لیے ایف اے/ایف ایس سی کو ترجیح)۔ ڈرائیور اور کُک کے لیے مڈل پاس اہل ہیں۔',
    requiredDocuments: [
      'Original CNIC or NADRA B-Form',
      'Father CNIC Copy',
      'Original Educational Certificates (Matric / Middle)',
      'Domicile Certificate',
      '4 Passport-size Photos',
    ],
    stepsEnglish: [
      'Open joinpakarmy.gov.pk or visit your nearest Army Selection & Recruitment Center (AS&RC).',
      'Choose "Soldier Registration" and fill in your CNIC, date of birth, education, and nearest selection center.',
      'Print the online registration slip showing your test date and reporting time.',
      'Appear at the AS&RC with all original documents for physical, written, and initial medical screening.',
    ],
    stepsRomanUrdu: [
      'پاک آرمی کی آفیشل ویب سائٹ (joinpakarmy.gov.pk) کھولیں یا قریبی آرمی سلیکشن سینٹر (AS&RC) جائیں۔',
      'آن لائن رجسٹریشن فارم میں اپنا شناختی کارڈ یا ب فارم نمبر، تعلیم اور قریبی سینٹر منتخب کریں۔',
      'رجسٹریشن سلپ ڈاؤن لوڈ اور پرنٹ کریں جس پر آپ کے ٹیسٹ کی تاریخ درج ہو گی۔',
      'ٹیسٹ کے دن تمام اصل اسناد اور فوٹو کاپیاں لے کر مقررہ وقت پر سینٹر پہنچیں۔',
    ],
    applyUrl: 'https://www.joinpakarmy.gov.pk',
    createdAt: '2026-12-03T12:00:00.000Z',
  },
  {
    id: 'nts-wapda-junior-tech-2026',
    title: 'Junior Technician / Line Man (BPS-09) – DISCOs',
    titleUrdu: 'جونیئر ٹیکنیشن / لائن مین (BPS-09) – واپڈا / ڈیسکوز',
    department: 'NTS',
    organization: 'National Testing Service (NTS) – MEPCO / LESCO',
    sector: 'Government',
    education: 'Diploma / Technical',
    province: 'Punjab',
    city: 'Multan, Lahore, Gujranwala, Bahawalpur',
    lastDate: '2026-12-26',
    ageLimit: '18 – 30 Years',
    vacancies: '320 Posts',
    scaleOrSalary: 'BPS-09 (PKR 52,000 approx. + Free Electricity Units)',
    eligibility:
      'Matric with 3-Year Diploma of Associate Engineer (DAE) in Electrical or Mechanical Technology, or 2-year Electrician/Lineman Technical Certificate.',
    eligibilityUrdu:
      'میٹرک کے ساتھ الیکٹریکل/مکینیکل میں 3 سالہ DAE ڈپلومہ یا تسلیم شدہ ادارے سے الیکٹریشن/لائن مین سرٹیفکیٹ۔',
    requiredDocuments: [
      'CNIC Copy',
      'DAE / Technical Diploma & Matric Certificate',
      'Domicile Certificate',
      'Paid NTS 1Link Fee Receipt',
      '2 Passport Photographs',
    ],
    stepsEnglish: [
      'Visit www.nts.org.pk and locate the "WAPDA / Power Distribution Companies Recruitment" project.',
      'Create an account on the NTS Candidate Portal and complete your online profile.',
      'Pay the NTS test fee via 1Link / 1Bill on JazzCash, Easypaisa, or any banking app.',
      'Download the submitted application summary and await your NTS Roll Number Slip via SMS/portal.',
    ],
    stepsRomanUrdu: [
      'NTS کی ویب سائٹ (www.nts.org.pk) پر جائیں اور WAPDA / DISCOs پروجیکٹ منتخب کریں۔',
      'NTS کینڈیڈیٹ پورٹل پر اکاؤنٹ بنائیں اور اپنی تعلیمی و ذاتی معلومات درج کریں۔',
      '1Link / 1Bill کوڈ کے ذریعے JazzCash، Easypaisa یا بینک ایپ سے ٹیسٹ فیس ادا کریں۔',
      'فارم سبمٹ کر کے رسید محفوظ رکھیں، ٹیسٹ سے ایک ہفتہ قبل رول نمبر سلپ ویب سائٹ سے مل جائے گی۔',
    ],
    applyUrl: 'https://www.nts.org.pk',
    createdAt: '2026-12-04T07:45:00.000Z',
  },
  {
    id: 'sindh-education-pst-jest-2026',
    title: 'Primary & Junior Elementary School Teacher (BPS-14)',
    titleUrdu: 'پرائمری اور جونیئر ایلیمنٹری اسکول ٹیچر (BPS-14)',
    department: 'Education',
    organization: 'School Education & Literacy Department Sindh',
    sector: 'Government',
    education: 'FA / FSc',
    province: 'Sindh',
    city: 'Karachi, Hyderabad, Sukkur, Larkana',
    lastDate: '2026-12-29',
    ageLimit: '21 – 30 Years',
    vacancies: '1,250 Posts',
    scaleOrSalary: 'BPS-14 (PKR 62,000 approx.)',
    eligibility:
      'Intermediate (FA / FSc) or Graduation with at least 50% marks from a recognized board/university. Valid Sindh PRC & Domicile mandatory.',
    eligibilityUrdu:
      'انٹرمیڈیٹ (FA/FSc) یا بی اے کم از کم 50 فیصد نمبروں کے ساتھ۔ سندھ کا ڈومیسائل اور PRC لازمی ہے۔',
    requiredDocuments: [
      'CNIC & Sindh PRC + Domicile',
      'FA / FSc & Matric Marks Sheets',
      'Paid IBA / SIBA Testing Fee Challan',
      'Recent Photographs',
    ],
    stepsEnglish: [
      'Register on the official STS / SIBA Testing Services portal (apply.sts.net.pk).',
      'Upload scanned copies of your CNIC, Domicile, PRC, and Intermediate marksheet.',
      'Download the Rs. 1,500 bank challan and pay via ABL / MCB or online 1Bill.',
      'Submit your application online and download your application acknowledgment slip.',
    ],
    stepsRomanUrdu: [
      'سندھ ٹیسٹنگ سروس (STS / SIBA) کے آفیشل پورٹل (apply.sts.net.pk) پر رجسٹریشن کریں۔',
      'اپنا شناختی کارڈ، ڈومیسائل، PRC اور انٹرمیڈیٹ کی مارک شیٹ اسکین کر کے اپ لوڈ کریں۔',
      'بینک چالان ڈاؤن لوڈ کر کے ABL/MCB برانچ یا 1Bill سے فیس ادا کریں۔',
      'آن لائن درخواست سبمٹ کر کے تصدیقی سلپ ڈاؤن لوڈ کر لیں۔',
    ],
    applyUrl: 'https://apply.sts.net.pk',
    createdAt: '2026-12-04T09:15:00.000Z',
  },
  {
    id: 'health-lady-health-worker-2026',
    title: 'Health Technician / Dispenser & Vaccinator (BPS-09)',
    titleUrdu: 'ہیلتھ ٹیکنیشن / ڈسپنسر اور ویکسینیٹر (BPS-09)',
    department: 'Health',
    organization: 'Primary & Secondary Healthcare Department',
    sector: 'Government',
    education: 'FA / FSc',
    province: 'KPK',
    city: 'Peshawar, Swat, D.I. Khan, Kohat',
    lastDate: '2026-12-27',
    ageLimit: '18 – 30 Years',
    vacancies: '210 Posts',
    scaleOrSalary: 'BPS-09 + Health Risk Allowance',
    eligibility:
      'FSc (Pre-Medical) or Matric Science with 1-Year / 2-Year Medical Faculty Dispenser / Health Technician Diploma.',
    eligibilityUrdu:
      'ایف ایس سی (پری میڈیکل) یا میٹرک سائنس کے ساتھ میڈیکل فیکلٹی کا ڈسپنسر / ہیلتھ ٹیکنیشن ڈپلومہ۔',
    requiredDocuments: [
      'KPK Domicile & CNIC',
      'FSc / Matric Science Certificate',
      'Registered Medical Faculty Diploma',
      '2 Passport Photos & Fee Deposit Slip',
    ],
    stepsEnglish: [
      'Open the official ETEA KPK recruitment portal (etea.edu.pk).',
      'Select "Health Department Khyber Pakhtunkhwa – Paramedical Staff".',
      'Fill in your personal profile, educational credentials, and district preference.',
      'Pay the ETEA test fee via JazzCash / Easypaisa / UBL Omni and confirm submission.',
    ],
    stepsRomanUrdu: [
      'خیبر پختونخوا کے آفیشل ETEA پورٹل (etea.edu.pk) پر جائیں۔',
      'محکمہ صحت کے پیرازمیڈیکل اسٹاف کی آسامیوں کا انتخاب کریں۔',
      'اپنی ذاتی معلومات، میڈیکل ڈپلومہ کی تفصیل اور ضلع منتخب کریں۔',
      'JazzCash یا Easypaisa سے ٹیسٹ فیس ادا کر کے درخواست مکمل کریں۔',
    ],
    applyUrl: 'https://etea.edu.pk',
    createdAt: '2026-12-04T11:30:00.000Z',
  },
  {
    id: 'mcb-meezan-mto-officer-2026',
    title: 'Management Trainee Officer (MTO) & Branch Service Officer',
    titleUrdu: 'مینجمنٹ ٹرینی آفیسر (MTO) اور برانچ سروس آفیسر',
    department: 'Banks',
    organization: 'Meezan Bank / National Bank of Pakistan (NBP)',
    sector: 'Private',
    education: 'BA / BSc',
    province: 'Sindh',
    city: 'Karachi, Lahore, Islamabad, Quetta',
    lastDate: '2026-12-25',
    ageLimit: '21 – 28 Years',
    vacancies: '150+ Branches Nationwide',
    scaleOrSalary: 'PKR 75,000 – 110,000 / Month + Medical & Bonus',
    eligibility:
      'Minimum 14-year Bachelors (BA / BSc / B.Com) or 16-year BBA / BS Commerce / Economics with minimum 2.5 CGPA or 60% marks.',
    eligibilityUrdu:
      'بی اے / بی ایس سی / بی کام یا بی بی اے / بی ایس ڈگری کم از کم 60 فیصد نمبروں یا 2.5 CGPA کے ساتھ۔',
    requiredDocuments: [
      'Updated Resume / CV (PDF)',
      'CNIC Copy',
      'University Transcript / Degree',
      'Recent Digital Photograph',
    ],
    stepsEnglish: [
      'Visit the Meezan Bank Careers portal (meezanbank.com/careers) and pick your preferred city.',
      'Click "Apply Now" under Management Trainee / Branch Banking Officer.',
      'Upload your updated CV in PDF format and enter your CGPA and graduation year.',
      'Shortlisted candidates will receive an email invitation for the online aptitude test.',
    ],
    stepsRomanUrdu: [
      'میزان بینک کی کیریئر ویب سائٹ (meezanbank.com/careers) کھولیں اور اپنا شہر منتخب کریں۔',
      'Management Trainee یا Branch Officer کی آسامی پر Apply Now دبائیں۔',
      'اپنی تازہ ترین CV پی ڈی ایف فارمیٹ میں اپ لوڈ کریں اور یونیورسٹی نمبرز درج کریں۔',
      'شارٹ لسٹ ہونے والے امیدواروں کو ای میل کے ذریعے آن لائن ٹیسٹ کی تاریخ دی جائے گی۔',
    ],
    applyUrl: 'https://www.meezanbank.com/careers',
    createdAt: '2026-12-05T08:00:00.000Z',
  },
  {
    id: 'balochistan-naib-qasid-driver-2026',
    title: 'Driver, Naib Qasid & Chowkidar (BPS-01 to BPS-04)',
    titleUrdu: 'ڈرائیور، نائب قاصد اور چوکیدار (BPS-01 تا BPS-04)',
    department: 'Other',
    organization: 'Board of Revenue Balochistan',
    sector: 'Government',
    education: 'Middle',
    province: 'Balochistan',
    city: 'Quetta, Gwadar, Khuzdar, Turbat',
    lastDate: '2026-12-29',
    ageLimit: '18 – 35 Years',
    vacancies: '64 Posts',
    scaleOrSalary: 'BPS-01 to BPS-04 (PKR 37,000 – 44,000 approx.)',
    eligibility:
      'Middle Pass (8th Class) for Naib Qasid & Chowkidar. For Driver (BPS-04), Middle pass with valid LTV / HTV driving license is required.',
    eligibilityUrdu:
      'نائب قاصد اور چوکیدار کے لیے مڈل پاس۔ ڈرائیور کے لیے مڈل پاس کے ساتھ درست LTV/HTV ڈرائیونگ لائسنس لازمی ہے۔',
    requiredDocuments: [
      'Local / Domicile Certificate of Balochistan',
      'Original & Copy of CNIC',
      'Middle School Leaving Certificate',
      'Valid LTV/HTV Driving License (for Driver only)',
      '2 Passport Photographs',
    ],
    stepsEnglish: [
      'Write a simple application on plain paper addressed to the Secretary, Board of Revenue Balochistan, Quetta.',
      'Attach photocopies of your CNIC, Balochistan Domicile, Middle pass certificate, and driving license (if applying for Driver).',
      'Write the post name clearly on the top-right corner of the envelope.',
      'Send via Pakistan Post / TCS or drop at the office reception before the closing date.',
    ],
    stepsRomanUrdu: [
      'سادہ کاغذ پر سیکرٹری بورڈ آف ریونیو بلوچستان کوئٹہ کے نام سادہ درخواست لکھیں۔',
      'ساتھ اپنے شناختی کارڈ، بلوچستان ڈومیسائل، مڈل سرٹیفکیٹ اور ڈرائیونگ لائسنس (اگر ڈرائیور کے لیے ہو) کی کاپیاں لگائیں۔',
      'لفافے کے اوپر واضح الفاظ میں آسامی کا نام لکھیں۔',
      'آخری تاریخ سے پہلے پاکستان پوسٹ یا ٹی سی ایس کے ذریعے بھیجیں یا دفتر میں جمع کروائیں۔',
    ],
    applyUrl: 'https://www.balochistan.gov.pk',
    createdAt: '2026-12-05T10:20:00.000Z',
  },
  {
    id: 'nadra-junior-executive-2026',
    title: 'Junior Executive (Data Entry Operator) – NADRA',
    titleUrdu: 'جونیئر ایگزیکٹو (ڈیٹا انٹری آپریٹر) – نادرا',
    department: 'Other',
    organization: 'National Database & Registration Authority (NADRA)',
    sector: 'Government',
    education: 'FA / FSc',
    province: 'Islamabad',
    city: 'Islamabad, Rawalpindi, Lahore, Karachi',
    lastDate: '2026-12-23',
    ageLimit: '18 – 28 Years',
    vacancies: '95 Posts',
    scaleOrSalary: 'PKR 55,000 – 65,000 / Month',
    eligibility:
      'Intermediate (FA / FSc / ICS) with minimum 35 WPM English typing speed and basic knowledge of MS Windows & data entry.',
    eligibilityUrdu:
      'انٹرمیڈیٹ (FA/FSc/ICS) پاس اور کم از کم 35 الفاظ فی منٹ انگریزی ٹائپنگ اسپیڈ۔',
    requiredDocuments: [
      'Original CNIC',
      'Intermediate Certificate',
      'Domicile Certificate',
      'Updated CV',
    ],
    stepsEnglish: [
      'Go to careers.nadra.gov.pk and browse active Regional Head Office openings.',
      'Select "Junior Executive" for your domicile district and click Apply.',
      'Sign up, fill in your educational info, and upload your CV.',
      'Check the walk-in typing test schedule listed on the NADRA careers notice.',
    ],
    stepsRomanUrdu: [
      'نادرا کی ویب سائٹ (careers.nadra.gov.pk) کھولیں اور اپنے علاقے کی آسامی دیکھیں۔',
      'اپنے ضلع کے مطابق Junior Executive منتخب کر کے Apply پر کلک کریں۔',
      'اکاؤنٹ بنا کر اپنی تعلیمی معلومات اور CV اپ لوڈ کریں۔',
      'ویب سائٹ پر دیے گئے شیڈول کے مطابق ٹائپنگ ٹیسٹ اور انٹرویو میں اصل کاغذات لے کر شریک ہوں۔',
    ],
    applyUrl: 'https://careers.nadra.gov.pk',
    createdAt: '2026-12-05T14:00:00.000Z',
  },
  {
    id: 'punjab-educators-software-it-2026',
    title: 'Computer Science Lecturer & IT Officer (BS-17)',
    titleUrdu: 'کمپیوٹر سائنس لیکچرر اور آئی ٹی آفیسر (BS-17)',
    department: 'Education',
    organization: 'Higher Education Department / PITB',
    sector: 'Government',
    education: 'BS / Master',
    province: 'Punjab',
    city: 'Lahore, Gujrat, Sialkot, Sargodha',
    lastDate: '2026-12-30',
    ageLimit: '21 – 35 Years',
    vacancies: '110 Posts',
    scaleOrSalary: 'BS-17 (PKR 95,000 – 125,000 approx.)',
    eligibility:
      'BS (4-Year) in Computer Science, Software Engineering, or IT, or MSc Computer Science with minimum 2nd Division from an HEC-recognized university.',
    eligibilityUrdu:
      'بی ایس (4 سالہ) کمپیوٹر سائنس، سافٹ ویئر انجینئرنگ یا ایم ایس سی کمپیوٹر سائنس کم از کم سیکنڈ ڈویژن کے ساتھ۔',
    requiredDocuments: [
      'CNIC & Punjab Domicile',
      'BS / MSc Transcript & Degree',
      'Paid PPSC Challan (Rs. 600)',
      '2 Passport Photographs',
    ],
    stepsEnglish: [
      'Visit jobs.punjab.gov.pk or www.ppsc.gop.pk depending on the advertised department portal.',
      'Create or log into your applicant profile and verify your CNIC.',
      'Upload academic degrees, pay the application fee (if applicable), and submit.',
      'Track your test schedule and interview call letter directly on the portal.',
    ],
    stepsRomanUrdu: [
      'پنجاب جابز پورٹل (jobs.punjab.gov.pk) یا PPSC کی ویب سائٹ پر لاگ ان کریں۔',
      'اپنے شناختی کارڈ نمبر سے پروفائل مکمل کریں اور تعلیمی ڈگریاں اپ لوڈ کریں۔',
      'درخواست جمع کروائیں اور اگر فیس لاگو ہو تو آن لائن ادا کریں۔',
      'ٹیسٹ اور انٹرویو کا شیڈول پورٹل پر ہی موصول ہو گا۔',
    ],
    applyUrl: 'https://jobs.punjab.gov.pk',
    createdAt: '2026-12-06T06:00:00.000Z',
  },
  {
    id: 'ptcl-technician-apprentice-2026',
    title: 'Fiber Optic & Telecom Technician (Private / Semi-Govt)',
    titleUrdu: 'فائبر آپٹک اور ٹیلی کام ٹیکنیشن',
    department: 'Other',
    organization: 'PTCL / Nayatel Pakistan',
    sector: 'Private',
    education: 'Diploma / Technical',
    province: 'Islamabad',
    city: 'Islamabad, Rawalpindi, Peshawar, Lahore',
    lastDate: '2026-12-27',
    ageLimit: '18 – 28 Years',
    vacancies: '55 Posts',
    scaleOrSalary: 'PKR 48,000 – 65,000 + Overtime & Bike Fuel',
    eligibility:
      'DAE in Electronics / Telecom / Electrical or TEVTA Technical Certificate. Valid motorcycle driving license preferred.',
    eligibilityUrdu:
      'الیکٹرانکس/ٹیلی کام میں DAE ڈپلومہ یا ٹیوٹا سرٹیفکیٹ۔ موٹر سائیکل لائسنس کو ترجیح دی جائے گی۔',
    requiredDocuments: [
      'CNIC Copy',
      'DAE / TEVTA Certificate',
      'Motorcycle Driving License',
      'Updated Resume',
    ],
    stepsEnglish: [
      'Open nayatel.com/careers or ptcl.com.pk/careers and choose "Technical / Field Operations".',
      'Select "Fiber Optic Technician" and fill in your city and technical diploma details.',
      'Upload your CV and submit; HR schedules practical skill assessments weekly.',
    ],
    stepsRomanUrdu: [
      'نیاٹیل یا پی ٹی سی ایل کی کیریئر ویب سائٹ کھولیں اور Technical / Field Operations منتخب کریں۔',
      'اپنا شہر اور ٹیکنیکل ڈپلومہ کی تفصیلات درج کریں۔',
      'اپنی CV اپ لوڈ کر کے جمع کروائیں، منتخب امیدواروں کو پریکٹیکل ٹیسٹ کے لیے بلایا جائے گا۔',
    ],
    applyUrl: 'https://nayatel.com/careers',
    createdAt: '2026-12-06T08:00:00.000Z',
  },
];

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJobsFile(): JobListing[] {
  ensureDataDir();
  if (!fs.existsSync(JOBS_FILE)) {
    fs.writeFileSync(JOBS_FILE, JSON.stringify(SEED_JOBS, null, 2), 'utf-8');
    return [...SEED_JOBS];
  }
  try {
    const raw = fs.readFileSync(JOBS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as JobListing[];
    }
    fs.writeFileSync(JOBS_FILE, JSON.stringify(SEED_JOBS, null, 2), 'utf-8');
    return [...SEED_JOBS];
  } catch {
    return [...SEED_JOBS];
  }
}

function writeJobsFile(jobs: JobListing[]): void {
  ensureDataDir();
  const tmpFile = `${JOBS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(jobs, null, 2), 'utf-8');
  fs.renameSync(tmpFile, JOBS_FILE);
}

export function getAllJobs(): JobListing[] {
  return readJobsFile().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function mergeAutoDiscoveredJobs(incoming: JobListing[]): number {
  if (!Array.isArray(incoming) || incoming.length === 0) return 0;
  const existing = readJobsFile();
  const existingTitles = new Set(existing.map((j) => j.title.trim().toLowerCase()));
  let added = 0;

  for (const item of incoming) {
    const normTitle = item.title.trim().toLowerCase();
    if (!normTitle || existingTitles.has(normTitle)) continue;
    existingTitles.add(normTitle);
    existing.unshift({
      ...item,
      id: item.id || `auto-${Date.now().toString(36)}-${added}`,
      createdAt: item.createdAt || new Date().toISOString(),
      isAiResult: false,
    });
    added += 1;
    if (added >= 4) break;
  }

  if (added > 0) {
    writeJobsFile(existing);
  }
  return added;
}

const VALID_EDUCATIONS: EducationLevel[] = [
  'Middle',
  'Matric',
  'FA / FSc',
  'BA / BSc',
  'BS / Master',
  'Diploma / Technical',
];

const VALID_PROVINCES: Province[] = [
  'Punjab',
  'Sindh',
  'KPK',
  'Balochistan',
  'Islamabad',
];

const VALID_DEPARTMENTS: Department[] = [
  'PPSC',
  'FPSC',
  'NTS',
  'Police',
  'Army',
  'Education',
  'Health',
  'Banks',
  'Other',
];

const VALID_SECTORS: Sector[] = ['Government', 'Private'];

export function sanitizeHttpUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function cleanStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter((item) => item.length > 0)
    .slice(0, 20);
}

export function validateJobInput(
  input: Record<string, unknown>
): { ok: true; data: Omit<JobListing, 'id' | 'createdAt'> } | { ok: false; error: string } {
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const organization = typeof input.organization === 'string' ? input.organization.trim() : '';
  const city = typeof input.city === 'string' ? input.city.trim() : '';
  const lastDate = typeof input.lastDate === 'string' ? input.lastDate.trim() : '';
  const ageLimit = typeof input.ageLimit === 'string' ? input.ageLimit.trim() : '';
  const eligibility = typeof input.eligibility === 'string' ? input.eligibility.trim() : '';
  const rawUrl = typeof input.applyUrl === 'string' ? input.applyUrl.trim() : '';

  if (!title || title.length < 3) {
    return { ok: false, error: 'Job title is required (minimum 3 characters).' };
  }
  if (!organization) {
    return { ok: false, error: 'Organization / Department name is required.' };
  }
  if (!city) {
    return { ok: false, error: 'City / Location is required.' };
  }
  if (!lastDate) {
    return { ok: false, error: 'Last date to apply is required.' };
  }

  const education = VALID_EDUCATIONS.includes(input.education as EducationLevel)
    ? (input.education as EducationLevel)
    : null;
  if (!education) {
    return { ok: false, error: 'Invalid education level selected.' };
  }

  const province = VALID_PROVINCES.includes(input.province as Province)
    ? (input.province as Province)
    : null;
  if (!province) {
    return { ok: false, error: 'Invalid province selected.' };
  }

  const department = VALID_DEPARTMENTS.includes(input.department as Department)
    ? (input.department as Department)
    : 'Other';

  const sector = VALID_SECTORS.includes(input.sector as Sector)
    ? (input.sector as Sector)
    : 'Government';

  const safeUrl = sanitizeHttpUrl(rawUrl);
  if (!safeUrl) {
    return { ok: false, error: 'Apply URL must be a valid http:// or https:// link.' };
  }

  const requiredDocuments = cleanStringArray(input.requiredDocuments);
  const stepsEnglish = cleanStringArray(input.stepsEnglish);
  const stepsRomanUrdu = cleanStringArray(input.stepsRomanUrdu);

  return {
    ok: true,
    data: {
      title: title.slice(0, 180),
      titleUrdu:
        typeof input.titleUrdu === 'string' && input.titleUrdu.trim()
          ? input.titleUrdu.trim().slice(0, 180)
          : undefined,
      department,
      organization: organization.slice(0, 160),
      sector,
      education,
      province,
      city: city.slice(0, 120),
      lastDate: lastDate.slice(0, 40),
      ageLimit: (ageLimit || '18 – 30 Years').slice(0, 100),
      vacancies:
        typeof input.vacancies === 'string' && input.vacancies.trim()
          ? input.vacancies.trim().slice(0, 60)
          : undefined,
      scaleOrSalary:
        typeof input.scaleOrSalary === 'string' && input.scaleOrSalary.trim()
          ? input.scaleOrSalary.trim().slice(0, 100)
          : undefined,
      eligibility: (eligibility || 'See official advertisement for complete eligibility details.').slice(
        0,
        1200
      ),
      eligibilityUrdu:
        typeof input.eligibilityUrdu === 'string' && input.eligibilityUrdu.trim()
          ? input.eligibilityUrdu.trim().slice(0, 1200)
          : undefined,
      requiredDocuments:
        requiredDocuments.length > 0
          ? requiredDocuments
          : ['Original CNIC', 'Domicile Certificate', 'Educational Certificates', '2 Passport Photos'],
      stepsEnglish:
        stepsEnglish.length > 0
          ? stepsEnglish
          : ['Open the official application portal and fill out the form before the closing date.'],
      stepsRomanUrdu:
        stepsRomanUrdu.length > 0
          ? stepsRomanUrdu
          : ['آفیشل پورٹل کھولیں اور آخری تاریخ سے پہلے آن لائن درخواست جمع کروائیں۔'],
      applyUrl: safeUrl,
    },
  };
}

export function createJob(data: Omit<JobListing, 'id' | 'createdAt'>): JobListing {
  const jobs = readJobsFile();
  const slug = data.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  const job: JobListing = {
    ...data,
    id: `${slug || 'job'}-${Date.now().toString(36)}`,
    createdAt: new Date().toISOString(),
  };
  jobs.unshift(job);
  writeJobsFile(jobs);
  return job;
}

export function updateJob(
  id: string,
  data: Omit<JobListing, 'id' | 'createdAt'>
): JobListing | null {
  const jobs = readJobsFile();
  const idx = jobs.findIndex((j) => j.id === id);
  if (idx === -1) return null;
  const updated: JobListing = {
    ...data,
    id: jobs[idx].id,
    createdAt: jobs[idx].createdAt,
  };
  jobs[idx] = updated;
  writeJobsFile(jobs);
  return updated;
}

export function deleteJob(id: string): boolean {
  const jobs = readJobsFile();
  const filtered = jobs.filter((j) => j.id !== id);
  if (filtered.length === jobs.length) return false;
  writeJobsFile(filtered);
  return true;
}
