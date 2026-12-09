import { GoogleGenAI } from '@google/genai';
import type {
  AiJobSearchResponse,
  Department,
  EducationLevel,
  GroundingSource,
  JobListing,
  Province,
  Sector,
} from '../src/types/jobs.ts';
import { sanitizeHttpUrl } from './jobsStore.ts';

interface JobSearchParams {
  query: string;
  education?: string;
  province?: string;
  department?: string;
}

const DEFAULT_OFFICIAL_SOURCES: GroundingSource[] = [
  { title: 'FPSC Official Portal', uri: 'https://www.fpsc.gov.pk' },
  { title: 'PPSC Official Portal', uri: 'https://www.ppsc.gop.pk' },
  { title: 'NTS Pakistan', uri: 'https://www.nts.org.pk' },
  { title: 'OEC Overseas Portal', uri: 'https://oec.gov.pk' },
];

const OPENROUTER_MODELS = [
  'openrouter/free',
  'meta-llama/llama-3.2-3b-instruct:free',
  'mistralai/mistral-7b-instruct:free',
] as const;

const GROQ_MODELS = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'] as const;

class ProviderHttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function sanitizeEnvKey(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/^["']|["']$/g, '').trim();
}

function isPlaceholderKey(val: string): boolean {
  return !val || val.startsWith('MY_') || val.length < 10;
}

function getServerApiKey(
  primaryName: 'OPENROUTER_API_KEY' | 'GEMINI_API_KEY' | 'GROQ_API_KEY',
  legacyName?: string
): string {
  const direct = sanitizeEnvKey(process.env[primaryName]);
  if (!isPlaceholderKey(direct)) return direct;
  if (legacyName) {
    const legacy = sanitizeEnvKey(process.env[legacyName]);
    if (!isPlaceholderKey(legacy)) return legacy;
  }
  return '';
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = getServerApiKey('GEMINI_API_KEY', 'VITE_GEMINI_API_KEY');
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatProviderError(
  err: unknown,
  provider: 'OpenRouter' | 'Gemini' | 'Groq'
): string {
  const raw = (err instanceof Error ? err.message : String(err || '')).trim();
  if (!raw) return `${provider} request failed with an unknown error.`;
  if (raw.startsWith(provider) || raw.includes('Settings > Secrets')) {
    return raw.slice(0, 500);
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED') || raw.toLowerCase().includes('quota')) {
    return `${provider} quota/rate limit reached (429): ${raw.slice(0, 200)}`;
  }
  try {
    const parsed = JSON.parse(raw) as { error?: { message?: string } };
    if (parsed?.error?.message) {
      return `${provider}: ${parsed.error.message}`;
    }
  } catch {
    // not JSON
  }
  return `${provider}: ${raw.slice(0, 320)}`;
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

function buildSearchPrompt(params: JobSearchParams): string {
  const today = new Date().toISOString().slice(0, 10);
  const filterHints = [
    params.education && params.education !== 'All' ? `Education: ${params.education}` : '',
    params.province && params.province !== 'All' ? `Province: ${params.province}` : '',
    params.department && params.department !== 'All' ? `Department: ${params.department}` : '',
  ]
    .filter(Boolean)
    .join(', ');

  return `You understand English, Urdu script (اردو), Roman Urdu, and Roman Punjabi (for example: "Europe driver di nokri" = truck/delivery driver jobs in Europe, "sarkari nokri matric" = Government jobs in Pakistan for Matric pass, "Dubai security guard" = security guard jobs in Dubai/UAE, "Lahore computer operator" = computer/data entry jobs in Lahore).

Analyze the user's intent, language, job role, sector (Government or Private), education level, and target location (anywhere in Pakistan OR worldwide: Europe, UK, USA, Saudi Arabia, UAE, Qatar, Oman, Canada, Australia, or Remote International).

User Search Query: "${params.query}"
${filterHints ? `Active Filters: ${filterHints}` : ''}
Today's date: ${today}.

Find up to 6 real, active, up-to-date Government or Private job openings matching the user's request from official portals (ppsc.gop.pk, fpsc.gov.pk, nts.org.pk, jobs.punjab.gov.pk, oec.gov.pk, beoe.gov.pk, bayt.com, gulftalent.com, jobbank.gc.ca, gov.uk, usajobs.gov, linkedin.com, indeed.com, or official company career sites).
Return ONLY a valid JSON object (no extra commentary before or after) with this exact structure:
{
  "summary": "Brief 1-2 sentence overview (in English, plus short Urdu/Roman hint if query was Urdu/Punjabi) explaining the matched openings.",
  "jobs": [
    {
      "title": "Exact job title and scale/country if relevant",
      "titleUrdu": "Short Urdu translation of title",
      "department": "One of: PPSC, FPSC, NTS, Police, Army, Education, Health, Banks, Other",
      "organization": "Official department, ministry, or company name",
      "sector": "Government or Private",
      "education": "One of: Middle, Matric, FA / FSc, BA / BSc, BS / Master, Diploma / Technical",
      "province": "One of: Punjab, Sindh, KPK, Balochistan, Islamabad",
      "city": "City and Country (e.g. Lahore, Pakistan or Dubai, UAE or Berlin, Germany or London, UK or Toronto, Canada)",
      "lastDate": "Closing date e.g. 2026-12-30 or Ongoing / Check Official Portal",
      "ageLimit": "Age range e.g. 18 - 35 Years",
      "vacancies": "Number of seats if known",
      "scaleOrSalary": "Monthly/annual salary or BPS scale (e.g. EUR 2,200/mo, AED 2,800/mo, BS-14 Rs. 55,000)",
      "eligibility": "Clear 1-2 sentence eligibility criteria in English",
      "eligibilityUrdu": "Short Urdu translation of eligibility",
      "requiredDocuments": ["Passport / CNIC", "Domicile / Visa Docs", "Educational / Experience Certificates"],
      "stepsEnglish": ["Step 1...", "Step 2...", "Step 3..."],
      "stepsRomanUrdu": ["Step 1 in simple Roman Urdu...", "Step 2..."],
      "applyUrl": "Direct official https:// application or verified portal URL"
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
      const safe = sanitizeHttpUrl((item as Record<string, unknown>).applyUrl as string);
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
  parsed: Record<string, unknown> | null,
  rawText: string,
  sources: GroundingSource[],
  query: string
): AiJobSearchResponse {
  const fallbackSourceUrl = sources[0]?.uri || 'https://www.fpsc.gov.pk';
  const rawJobs = Array.isArray(parsed?.jobs) ? parsed.jobs : [];

  const jobs: JobListing[] = rawJobs
    .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
    .slice(0, 8)
    .map((item, idx) => {
      const candidateUrl = typeof item.applyUrl === 'string' ? sanitizeHttpUrl(item.applyUrl) : null;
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
    typeof parsed?.summary === 'string' && parsed.summary.trim()
      ? parsed.summary.trim()
      : rawText.slice(0, 320).trim() ||
        `Found ${jobs.length} job matches for "${query}".`;

  return {
    summary,
    jobs,
    sources,
  };
}

async function callOpenRouterModel(
  apiKey: string,
  model: (typeof OPENROUTER_MODELS)[number],
  params: JobSearchParams
): Promise<AiJobSearchResponse> {
  const prompt = buildSearchPrompt(params);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);

  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': process.env.APP_URL?.trim() || 'https://vercel.app',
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
      const apiMsg = data?.error?.message || rawBody.slice(0, 160) || res.statusText || 'Request failed';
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
      throw new Error(`OpenRouter (${model}) request timed out after 25s.`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function searchWithOpenRouter(params: JobSearchParams): Promise<AiJobSearchResponse> {
  const apiKey = getServerApiKey('OPENROUTER_API_KEY', 'VITE_OPENROUTER_API_KEY');
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not configured in Settings > Secrets.');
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

async function searchWithGemini(params: JobSearchParams): Promise<AiJobSearchResponse> {
  const ai = getGeminiClient();
  const prompt = buildSearchPrompt(params);

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      systemInstruction:
        'You are a multilingual career and recruitment assistant fluent in English, Urdu (اردو), Roman Urdu, and Roman Punjabi. Use Google Search to locate real, verified, current Government and Private job announcements across Pakistan and worldwide (Europe, UK, USA, Saudi Arabia, UAE, Qatar, Canada, etc.). Never invent fake URLs—use only official department URLs or verified source links returned by search. Output clean JSON.',
    },
  });

  const rawText = response.text ?? '';
  const parsed = extractJsonBlock(rawText);

  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const sourcesMap = new Map<string, GroundingSource>();
  for (const chunk of chunks) {
    const uri = chunk?.web?.uri;
    const title = chunk?.web?.title;
    if (uri) {
      const safe = sanitizeHttpUrl(uri);
      if (safe && !sourcesMap.has(safe)) {
        sourcesMap.set(safe, {
          title: (title && title.trim()) || new URL(safe).hostname,
          uri: safe,
        });
      }
    }
  }
  const sources = Array.from(sourcesMap.values()).slice(0, 8);

  if (!parsed && !rawText.trim()) {
    throw new Error('Gemini returned an empty response.');
  }

  return normalizeJobsResponse(parsed, rawText, sources, params.query);
}

async function callGroqModel(
  groqKey: string,
  model: (typeof GROQ_MODELS)[number],
  params: JobSearchParams
): Promise<AiJobSearchResponse> {
  const prompt = buildSearchPrompt(params);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);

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
      error?: { message?: string; type?: string; code?: string };
    } | null = null;

    try {
      data = JSON.parse(rawBody);
    } catch {
      data = null;
    }

    if (!res.ok) {
      const apiMsg = data?.error?.message || rawBody.slice(0, 160) || res.statusText || 'Request failed';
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
      throw new Error(`Groq (${model}) request timed out after 20s.`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function searchWithGroq(params: JobSearchParams): Promise<AiJobSearchResponse> {
  const groqKey = getServerApiKey('GROQ_API_KEY', 'VITE_GROQ_API_KEY');
  if (!groqKey) {
    throw new Error('GROQ_API_KEY is not configured in Settings > Secrets.');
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

export async function searchLatestPakistaniJobs(
  params: JobSearchParams
): Promise<AiJobSearchResponse> {
  try {
    return await searchWithGemini(params);
  } catch (geminiErr) {
    const geminiMsg = formatProviderError(geminiErr, 'Gemini');
    try {
      return await searchWithGroq(params);
    } catch (groqErr) {
      const groqMsg = formatProviderError(groqErr, 'Groq');
      try {
        return await searchWithOpenRouter(params);
      } catch (openRouterErr) {
        const openRouterMsg = formatProviderError(openRouterErr, 'OpenRouter');
        throw new Error(`${geminiMsg} | ${groqMsg} | ${openRouterMsg}`);
      }
    }
  }
}
