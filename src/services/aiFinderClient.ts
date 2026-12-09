import type {
  AiJobSearchResponse,
  Department,
  EducationLevel,
  GroundingSource,
  JobListing,
  OverseasJobListing,
  Province,
  Sector,
} from '../types/jobs';

export interface ClientJobSearchParams {
  query: string;
  education?: string;
  province?: string;
  department?: string;
}

const GROQ_MODELS = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'] as const;

const OPENROUTER_MODELS = [
  'openrouter/free',
  'meta-llama/llama-3.2-3b-instruct:free',
  'mistralai/mistral-7b-instruct:free',
] as const;

const DEFAULT_OFFICIAL_SOURCES: GroundingSource[] = [
  { title: 'FPSC Official Portal', uri: 'https://www.fpsc.gov.pk' },
  { title: 'PPSC Official Portal', uri: 'https://www.ppsc.gop.pk' },
  { title: 'NTS Pakistan', uri: 'https://www.nts.org.pk' },
  { title: 'OEC Overseas Portal', uri: 'https://oec.gov.pk' },
];

const STOP_WORDS = new Set([
  'in',
  'for',
  'of',
  'the',
  'and',
  'or',
  'to',
  'a',
  'an',
  'job',
  'jobs',
  'latest',
  'new',
  'pakistan',
  'pakistani',
  'vacancies',
  'vacancy',
  'openings',
  'opening',
  'apply',
  'online',
  'pass',
  '2025',
  '2026',
  '2027',
  'di',
  'da',
  'de',
  'ki',
  'ka',
  'ke',
  'nokri',
  'naukri',
  'nokrian',
  'naukrian',
  'bharti',
  'asami',
  'chahidi',
  'chahiye',
  'wali',
  'wala',
  'نوکری',
  'نوکریاں',
  'کی',
  'کے',
  'میں',
]);

class ProviderHttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function sanitizeKey(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/^["']|["']$/g, '').trim();
}

function getClientGroqKey(): string {
  const key = sanitizeKey(import.meta.env.VITE_GROQ_API_KEY);
  if (!key || key.startsWith('MY_') || key.length < 10) {
    return '';
  }
  return key;
}

function getClientOpenRouterKey(): string {
  const key = sanitizeKey(import.meta.env.VITE_OPENROUTER_API_KEY);
  if (!key || key.startsWith('MY_') || key.length < 10) {
    return '';
  }
  return key;
}

function sanitizeHttpUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function normalizeEducation(val: unknown): EducationLevel {
  const s = String(val || '').toLowerCase();
  if (s.includes('middle')) return 'Middle';
  if (s.includes('matric')) return 'Matric';
  if (s.includes('fa') || s.includes('fsc') || s.includes('inter')) return 'FA / FSc';
  if (s.includes('ba') || s.includes('bsc') || s.includes('bachelor')) return 'BA / BSc';
  if (s.includes('diploma') || s.includes('dae') || s.includes('tech')) return 'Diploma / Technical';
  return 'BS / Master';
}

function normalizeProvince(val: unknown): Province {
  const s = String(val || '').toLowerCase();
  if (s.includes('sindh') || s.includes('karachi') || s.includes('hyderabad')) return 'Sindh';
  if (s.includes('kpk') || s.includes('khyber') || s.includes('peshawar')) return 'KPK';
  if (s.includes('baloch') || s.includes('quetta')) return 'Balochistan';
  if (s.includes('islamabad') || s.includes('federal')) return 'Islamabad';
  return 'Punjab';
}

function normalizeDepartment(val: unknown): Department {
  const s = String(val || '').toLowerCase();
  if (s.includes('ppsc')) return 'PPSC';
  if (s.includes('fpsc')) return 'FPSC';
  if (s.includes('nts')) return 'NTS';
  if (s.includes('police')) return 'Police';
  if (s.includes('army') || s.includes('navy') || s.includes('paf')) return 'Army';
  if (s.includes('educat') || s.includes('teach') || s.includes('school')) return 'Education';
  if (s.includes('health') || s.includes('hospital') || s.includes('medical')) return 'Health';
  if (s.includes('bank') || s.includes('sbp') || s.includes('nbp') || s.includes('hbl')) return 'Banks';
  return 'Other';
}

function normalizeSector(val: unknown): Sector {
  const s = String(val || '').toLowerCase();
  return s.includes('private') ? 'Private' : 'Government';
}

function extractJsonBlock(text: string): Record<string, unknown> | null {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : text.trim();
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function buildSearchPrompt(params: ClientJobSearchParams): string {
  const today = new Date().toISOString().slice(0, 10);
  const filterHints = [
    params.education && params.education !== 'All' ? `Education: ${params.education}` : '',
    params.province && params.province !== 'All' ? `Province: ${params.province}` : '',
    params.department && params.department !== 'All' ? `Department: ${params.department}` : '',
  ]
    .filter(Boolean)
    .join(', ');

  return `You understand English, Urdu script (اردو), Roman Urdu, and Roman Punjabi (e.g. "Europe driver di nokri" = driver jobs in Europe, "sarkari nokri matric" = Pakistan Govt jobs for Matric pass, "Dubai security guard" = security guard jobs in Dubai/UAE, "Lahore computer operator" = computer operator jobs in Lahore).
Analyze intent, language, job role, sector (Government or Private), education, and location (Pakistan OR worldwide: Europe, UK, USA, Saudi Arabia, UAE, Qatar, Canada, etc.).

Query: "${params.query}"
${filterHints ? `Filters: ${filterHints}` : ''}
Today's date: ${today}.

Find up to 6 real, current Government or Private openings from official portals (ppsc.gop.pk, fpsc.gov.pk, nts.org.pk, jobs.punjab.gov.pk, oec.gov.pk, beoe.gov.pk, bayt.com, gulftalent.com, jobbank.gc.ca, gov.uk, linkedin.com).
Return ONLY a valid JSON object (no extra commentary before or after) with this exact structure:
{
  "summary": "Brief 1-2 sentence overview of what openings match this search.",
  "jobs": [
    {
      "title": "Exact job title and scale/country if relevant",
      "titleUrdu": "Short Urdu translation of title",
      "department": "One of: PPSC, FPSC, NTS, Police, Army, Education, Health, Banks, Other",
      "organization": "Official department, portal, or company name",
      "sector": "Government or Private",
      "education": "One of: Middle, Matric, FA / FSc, BA / BSc, BS / Master, Diploma / Technical",
      "province": "One of: Punjab, Sindh, KPK, Balochistan, Islamabad",
      "city": "City and Country (e.g. Lahore, Pakistan or Dubai, UAE or Berlin, Germany or Toronto, Canada)",
      "lastDate": "Closing date e.g. 2026-12-30 or Check Official Portal",
      "ageLimit": "Age range e.g. 18 - 35 Years",
      "vacancies": "Number of seats if known",
      "scaleOrSalary": "BPS scale or monthly/annual salary",
      "eligibility": "Clear 1-2 sentence eligibility criteria in English",
      "eligibilityUrdu": "Short Urdu translation of eligibility",
      "requiredDocuments": ["Passport / CNIC", "Domicile", "Educational / Experience Certificates"],
      "stepsEnglish": ["Step 1...", "Step 2...", "Step 3..."],
      "stepsRomanUrdu": ["Step 1 in simple Roman Urdu...", "Step 2..."],
      "applyUrl": "Official https:// application or portal URL"
    }
  ]
}`;
}

function buildOfficialSourcesFromParsed(parsed: Record<string, unknown>): GroundingSource[] {
  const sourcesMap = new Map<string, GroundingSource>();
  const rawJobs = Array.isArray(parsed.jobs) ? parsed.jobs : [];
  for (const item of rawJobs) {
    if (
      item &&
      typeof item === 'object' &&
      typeof (item as Record<string, unknown>).applyUrl === 'string'
    ) {
      const safe = sanitizeHttpUrl((item as Record<string, unknown>).applyUrl);
      if (safe && !sourcesMap.has(safe)) {
        sourcesMap.set(safe, { title: new URL(safe).hostname, uri: safe });
      }
    }
  }
  for (const fallback of DEFAULT_OFFICIAL_SOURCES) {
    if (sourcesMap.size >= 4) break;
    if (!sourcesMap.has(fallback.uri)) {
      sourcesMap.set(fallback.uri, fallback);
    }
  }
  return Array.from(sourcesMap.values()).slice(0, 6);
}

function normalizeJobsResponse(
  parsed: Record<string, unknown>,
  rawText: string,
  sources: GroundingSource[],
  query: string
): AiJobSearchResponse {
  const fallbackSourceUrl = sources[0]?.uri || 'https://www.fpsc.gov.pk';
  const rawJobs = Array.isArray(parsed.jobs) ? parsed.jobs : [];

  const jobs: JobListing[] = rawJobs
    .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
    .slice(0, 8)
    .map((item, idx) => {
      const candidateUrl = sanitizeHttpUrl(item.applyUrl);
      const toStrList = (v: unknown, fallback: string[]) =>
        Array.isArray(v)
          ? v.map((x) => String(x).trim()).filter(Boolean).slice(0, 10)
          : fallback;

      return {
        id: `ai-${Date.now().toString(36)}-${idx}`,
        title: String(item.title || 'Pakistani Job Opening').slice(0, 180),
        titleUrdu: typeof item.titleUrdu === 'string' ? item.titleUrdu.slice(0, 180) : undefined,
        department: normalizeDepartment(item.department),
        organization: String(item.organization || 'Pakistan Recruitment Portal').slice(0, 160),
        sector: normalizeSector(item.sector),
        education: normalizeEducation(item.education),
        province: normalizeProvince(item.province),
        city: String(item.city || 'Pakistan').slice(0, 120),
        lastDate: String(item.lastDate || 'Check Official Portal').slice(0, 40),
        ageLimit: String(item.ageLimit || '18 – 30 Years').slice(0, 100),
        vacancies: typeof item.vacancies === 'string' ? item.vacancies.slice(0, 60) : undefined,
        scaleOrSalary:
          typeof item.scaleOrSalary === 'string' ? item.scaleOrSalary.slice(0, 100) : undefined,
        eligibility: String(
          item.eligibility || 'Refer to official advertisement for complete eligibility criteria.'
        ).slice(0, 1000),
        eligibilityUrdu:
          typeof item.eligibilityUrdu === 'string'
            ? item.eligibilityUrdu.slice(0, 1000)
            : undefined,
        requiredDocuments: toStrList(item.requiredDocuments, [
          'Original CNIC',
          'Domicile Certificate',
          'Educational Certificates',
          'Passport Photographs',
        ]),
        stepsEnglish: toStrList(item.stepsEnglish, [
          'Visit the official portal link below and review the full advertisement.',
          'Complete the online application form and deposit any required bank challan.',
        ]),
        stepsRomanUrdu: toStrList(item.stepsRomanUrdu, [
          'Neeche diye gaye official link par ja kar mukammal ishtihar parhain.',
          'Online form fill karein aur agar challan zaroori ho to bank/Easypaisa se jama karwayein.',
        ]),
        applyUrl: candidateUrl || fallbackSourceUrl,
        createdAt: new Date().toISOString(),
        isAiResult: true,
        sourceTitle: sources[0]?.title,
      };
    });

  const summary =
    typeof parsed.summary === 'string' && parsed.summary.trim()
      ? parsed.summary.trim()
      : rawText.slice(0, 320).trim() || `Found ${jobs.length} job matches for "${query}".`;

  return {
    summary,
    jobs,
    sources,
  };
}

async function callGroqModel(
  groqKey: string,
  model: (typeof GROQ_MODELS)[number],
  params: ClientJobSearchParams
): Promise<AiJobSearchResponse> {
  const prompt = buildSearchPrompt(params);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 16000);

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqKey}`,
      },
      body: JSON.stringify({
        model,
        response_format: { type: 'json_object' },
        temperature: 0.3,
        messages: [
          {
            role: 'system',
            content:
              'You are a Pakistani career and recruitment assistant. Provide accurate, practical Pakistani Government, Private, and Overseas job guidance using only official Pakistani and international recruitment portals (ppsc.gop.pk, fpsc.gov.pk, nts.org.pk, joinpakarmy.gov.pk, punjabpolice.gov.pk, oec.gov.pk, beoe.gov.pk, bayt.com, gulftalent.com, linkedin.com). Output ONLY valid JSON matching the requested schema.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
      signal: controller.signal,
    });

    const rawBody = await res.text();
    let data: {
      choices?: { message?: { content?: string } }[];
      error?: { message?: string };
    } | null = null;

    try {
      data = JSON.parse(rawBody);
    } catch {
      data = null;
    }

    if (!res.ok) {
      const apiMsg =
        data?.error?.message || rawBody.slice(0, 160) || res.statusText || 'Request failed';
      throw new ProviderHttpError(res.status, `HTTP ${res.status} (${model}): ${apiMsg}`);
    }

    const rawText = data?.choices?.[0]?.message?.content ?? '';
    const parsed = extractJsonBlock(rawText);
    if (!parsed) {
      throw new Error(`Groq (${model}) returned invalid JSON output.`);
    }

    return normalizeJobsResponse(
      parsed,
      rawText,
      buildOfficialSourcesFromParsed(parsed),
      params.query
    );
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(`Groq (${model}) request timed out.`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function searchWithClientGroq(params: ClientJobSearchParams): Promise<AiJobSearchResponse> {
  const groqKey = getClientGroqKey();
  if (!groqKey) {
    throw new Error('VITE_GROQ_API_KEY is not configured.');
  }

  const errors: string[] = [];
  for (const model of GROQ_MODELS) {
    try {
      return await callGroqModel(groqKey, model, params);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err || 'Unknown Groq error');
      errors.push(msg);
      if (err instanceof ProviderHttpError && (err.status === 401 || err.status === 403)) {
        throw new Error(`Groq auth error — ${msg}`);
      }
    }
  }

  throw new Error(`Groq failed across models: ${errors.join(' | ')}`);
}

async function callOpenRouterModel(
  apiKey: string,
  model: (typeof OPENROUTER_MODELS)[number],
  params: ClientJobSearchParams
): Promise<AiJobSearchResponse> {
  const prompt = buildSearchPrompt(params);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18000);

  try {
    const referer =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://vercel.app';

    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': referer,
        'X-Title': 'Jatt Pak Jobs AI',
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        messages: [
          {
            role: 'system',
            content:
              'You are a Pakistani career and recruitment assistant. Provide accurate, practical Pakistani Government, Private, and Overseas job guidance using only official Pakistani and international recruitment portals (ppsc.gop.pk, fpsc.gov.pk, nts.org.pk, joinpakarmy.gov.pk, punjabpolice.gov.pk, oec.gov.pk, beoe.gov.pk, bayt.com, gulftalent.com, linkedin.com). Output ONLY valid JSON matching the requested schema.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
      signal: controller.signal,
    });

    const rawBody = await res.text();
    let data: {
      choices?: { message?: { content?: string } }[];
      error?: { message?: string; code?: number | string };
    } | null = null;

    try {
      data = JSON.parse(rawBody);
    } catch {
      data = null;
    }

    if (!res.ok) {
      const apiMsg =
        data?.error?.message || rawBody.slice(0, 160) || res.statusText || 'Request failed';
      throw new ProviderHttpError(res.status, `HTTP ${res.status} (${model}): ${apiMsg}`);
    }

    const rawText = data?.choices?.[0]?.message?.content ?? '';
    const parsed = extractJsonBlock(rawText);
    if (!parsed) {
      throw new Error(`OpenRouter (${model}) returned invalid JSON output.`);
    }

    return normalizeJobsResponse(
      parsed,
      rawText,
      buildOfficialSourcesFromParsed(parsed),
      params.query
    );
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(`OpenRouter (${model}) request timed out.`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function searchWithClientOpenRouter(
  params: ClientJobSearchParams
): Promise<AiJobSearchResponse> {
  const apiKey = getClientOpenRouterKey();
  if (!apiKey) {
    throw new Error('VITE_OPENROUTER_API_KEY is not configured.');
  }

  const errors: string[] = [];
  for (const model of OPENROUTER_MODELS) {
    try {
      return await callOpenRouterModel(apiKey, model, params);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err || 'Unknown OpenRouter error');
      errors.push(msg);
      if (err instanceof ProviderHttpError && (err.status === 401 || err.status === 403)) {
        throw new Error(`OpenRouter auth error — ${msg}`);
      }
    }
  }

  throw new Error(`OpenRouter failed across models: ${errors.join(' | ')}`);
}

async function searchViaOptionalServer(
  params: ClientJobSearchParams
): Promise<AiJobSearchResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14000);
  try {
    const res = await fetch('/api/ai/find-jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: controller.signal,
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('Server AI endpoint not available.');
    }
    const payload = (await res.json()) as AiJobSearchResponse & { error?: string };
    if (!res.ok || !Array.isArray(payload?.jobs)) {
      throw new Error(payload?.error || `Server AI failed (HTTP ${res.status}).`);
    }
    return payload;
  } finally {
    clearTimeout(timer);
  }
}

export function mapOverseasToJobListing(item: OverseasJobListing): JobListing {
  return {
    id: `local-overseas-${item.id}`,
    title: `${item.title} (${item.country})`,
    titleUrdu: item.titleUrdu,
    department: 'Other',
    organization: `${item.portalName} · ${item.channelName}`,
    sector: item.portalName === 'OEC Pakistan' ? 'Government' : 'Private',
    education: normalizeEducation(item.educationRequired),
    province: 'Islamabad',
    city: `${item.city}, ${item.country}`,
    lastDate: item.lastDate,
    ageLimit: item.ageLimit,
    scaleOrSalary: item.salaryDisplay,
    eligibility: `${item.eligibility} Benefits: ${item.benefits}.`,
    eligibilityUrdu: item.eligibilityUrdu,
    requiredDocuments: item.checklist.map((c) => `${c.category}: ${c.detail}`),
    stepsEnglish: item.stepsEnglish,
    stepsRomanUrdu: item.stepsRomanUrdu,
    applyUrl: sanitizeHttpUrl(item.applyUrl) || 'https://oec.gov.pk',
    createdAt: new Date().toISOString(),
    isAiResult: false,
    sourceTitle: item.portalName,
  };
}

function tokenizeQuery(query: string): string[] {
  const rawTokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  const expanded = new Set<string>(rawTokens);
  for (const token of rawTokens) {
    if (token === 'inter' || token === 'intermediate') {
      expanded.add('fa');
      expanded.add('fsc');
    } else if (token === 'graduate' || token === 'bachelor') {
      expanded.add('ba');
      expanded.add('bsc');
    } else if (token === 'dae' || token === 'technical' || token === 'technician') {
      expanded.add('diploma');
    } else if (token === 'soldier' || token === 'sepoy' || token === 'fauj' || token === 'فوج') {
      expanded.add('army');
    } else if (token === 'constable' || token === 'asi' || token === 'پولیس') {
      expanded.add('police');
    } else if (token === 'bank' || token === 'mto') {
      expanded.add('banks');
    } else if (token === 'teacher' || token === 'educator' || token === 'lecturer' || token === 'استاد') {
      expanded.add('education');
    } else if (token === 'doctor' || token === 'nurse' || token === 'medical') {
      expanded.add('health');
    } else if (token === 'sarkari' || token === 'hakoomati' || token === 'سرکاری') {
      expanded.add('government');
    } else if (token === 'پرائیویٹ') {
      expanded.add('private');
    } else if (token === 'ڈرائیور' || token === 'truck' || token === 'gaddi') {
      expanded.add('driver');
    } else if (token === 'گارڈ' || token === 'watchman' || token === 'chowkidar') {
      expanded.add('security');
      expanded.add('guard');
    } else if (token === 'کمپیوٹر' || token === 'typing' || token === 'clerk') {
      expanded.add('computer');
      expanded.add('operator');
    } else if (token === 'لاہور') {
      expanded.add('lahore');
    } else if (token === 'کراچی') {
      expanded.add('karachi');
    } else if (token === 'میٹرک') {
      expanded.add('matric');
    } else if (token === 'یورپ' || token === 'germany' || token === 'poland' || token === 'italy') {
      expanded.add('europe');
    } else if (token === 'دبئی') {
      expanded.add('dubai');
      expanded.add('uae');
    } else if (token === 'سعودی') {
      expanded.add('saudi');
    } else if (token === 'canada' || token === 'usa' || token === 'america') {
      expanded.add('canada');
      expanded.add('usa');
    } else if (token === 'uae' || token === 'dubai' || token === 'saudi' || token === 'gulf' || token === 'abroad') {
      expanded.add('overseas');
      expanded.add('oec');
    }
  }
  return Array.from(expanded);
}

export function searchBuiltInJobs(
  params: ClientJobSearchParams,
  localJobs: JobListing[],
  overseasJobs: OverseasJobListing[] = []
): AiJobSearchResponse {
  const tokens = tokenizeQuery(params.query);
  const allCandidates: JobListing[] = [
    ...localJobs,
    ...overseasJobs.map(mapOverseasToJobListing),
  ];

  const scored = allCandidates.map((job) => {
    const titleHay = `${job.title} ${job.titleUrdu || ''}`.toLowerCase();
    const metaHay =
      `${job.organization} ${job.department} ${job.education} ${job.province} ${job.city} ${job.sector} ${job.scaleOrSalary || ''}`.toLowerCase();
    const bodyHay = `${job.eligibility} ${job.eligibilityUrdu || ''}`.toLowerCase();

    let score = 0;

    if (params.education && params.education !== 'All' && job.education === params.education) {
      score += 4;
    }
    if (params.province && params.province !== 'All' && job.province === params.province) {
      score += 3;
    }
    if (params.department && params.department !== 'All' && job.department === params.department) {
      score += 4;
    }

    for (const token of tokens) {
      if (titleHay.includes(token)) score += 7;
      else if (metaHay.includes(token)) score += 5;
      else if (bodyHay.includes(token)) score += 2;
    }

    return { job, score };
  });

  let matched = scored
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.job)
    .slice(0, 6);

  if (matched.length === 0) {
    matched = allCandidates.slice(0, 6);
  }

  const sourcesMap = new Map<string, GroundingSource>();
  for (const job of matched) {
    const safe = sanitizeHttpUrl(job.applyUrl);
    if (safe && !sourcesMap.has(safe)) {
      sourcesMap.set(safe, {
        title: job.sourceTitle || new URL(safe).hostname,
        uri: safe,
      });
    }
  }
  for (const fallback of DEFAULT_OFFICIAL_SOURCES) {
    if (sourcesMap.size >= 4) break;
    if (!sourcesMap.has(fallback.uri)) {
      sourcesMap.set(fallback.uri, fallback);
    }
  }

  return {
    summary: `Showing ${matched.length} verified matching ${matched.length === 1 ? 'opening' : 'openings'} from our Pakistan & Worldwide directory for "${params.query}".`,
    jobs: matched,
    sources: Array.from(sourcesMap.values()).slice(0, 6),
  };
}

export async function runSmartJobFinder(
  params: ClientJobSearchParams,
  localJobs: JobListing[],
  overseasJobs: OverseasJobListing[] = []
): Promise<AiJobSearchResponse> {
  // 1. Server API route FIRST when Express backend is present (Gemini + Google Search Grounding -> Groq -> OpenRouter)
  try {
    const serverRes = await searchViaOptionalServer(params);
    if (serverRes.jobs.length > 0) {
      return serverRes;
    }
  } catch {
    // Fall through to client-side APIs (e.g. Vercel static hosting or server Gemini quota reached)
  }

  // 2. Client-side Groq API (VITE_GROQ_API_KEY)
  if (getClientGroqKey()) {
    try {
      const groqRes = await searchWithClientGroq(params);
      if (groqRes.jobs.length > 0) {
        return groqRes;
      }
    } catch {
      // Fall through to OpenRouter
    }
  }

  // 3. Client-side OpenRouter API (VITE_OPENROUTER_API_KEY)
  if (getClientOpenRouterKey()) {
    try {
      const openRouterRes = await searchWithClientOpenRouter(params);
      if (openRouterRes.jobs.length > 0) {
        return openRouterRes;
      }
    } catch {
      // Fall through to built-in jobs directory
    }
  }

  // 4. Always succeed with matching jobs from the built-in Pakistan & Worldwide directory
  return searchBuiltInJobs(params, localJobs, overseasJobs);
}
