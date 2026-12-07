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

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment.');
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

export async function searchLatestPakistaniJobs(params: {
  query: string;
  education?: string;
  province?: string;
  department?: string;
}): Promise<AiJobSearchResponse> {
  const ai = getGeminiClient();
  const today = new Date().toISOString().slice(0, 10);

  const filterHints = [
    params.education && params.education !== 'All' ? `Education: ${params.education}` : '',
    params.province && params.province !== 'All' ? `Province: ${params.province}` : '',
    params.department && params.department !== 'All' ? `Department: ${params.department}` : '',
  ]
    .filter(Boolean)
    .join(', ');

  const prompt = `Search Google for real, current Pakistani Government and Private job openings matching:
Query: "${params.query}"
${filterHints ? `Filters: ${filterHints}` : ''}
Today's date: ${today}.

Find up to 6 real, active or recently announced Pakistani jobs from official portals (PPSC, FPSC, NTS, ETEA, SPSC, BPSC, Pak Army, Police, Banks, Dawn/Rozee/govt portals).
Return ONLY a valid JSON object (no extra commentary before or after) with this exact structure:
{
  "summary": "Brief 1-2 sentence overview of what live openings were found for this search in Pakistan.",
  "jobs": [
    {
      "title": "Exact job title and scale if any",
      "titleUrdu": "Short Urdu translation of title",
      "department": "One of: PPSC, FPSC, NTS, Police, Army, Education, Health, Banks, Other",
      "organization": "Official department or company name",
      "sector": "Government or Private",
      "education": "One of: Middle, Matric, FA / FSc, BA / BSc, BS / Master, Diploma / Technical",
      "province": "One of: Punjab, Sindh, KPK, Balochistan, Islamabad",
      "city": "City or All Pakistan",
      "lastDate": "Closing date e.g. 2026-12-30 or As per ad",
      "ageLimit": "Age range e.g. 18 - 30 Years",
      "vacancies": "Number of seats if mentioned",
      "scaleOrSalary": "BPS scale or monthly salary",
      "eligibility": "Clear 1-2 sentence eligibility criteria in English",
      "eligibilityUrdu": "Short Urdu translation of eligibility",
      "requiredDocuments": ["CNIC", "Domicile", "Educational Certificates"],
      "stepsEnglish": ["Step 1...", "Step 2...", "Step 3..."],
      "stepsRomanUrdu": ["Step 1 in simple Roman Urdu...", "Step 2..."],
      "applyUrl": "Official https:// application or portal URL from search results"
    }
  ]
}`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      systemInstruction:
        'You are a Pakistani career and recruitment research assistant. Use Google Search to locate real, verified Pakistani job announcements and official application portals. Never invent fake URLs—use only official department URLs or verified source links returned by search. Output clean JSON.',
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
        `Found ${jobs.length} live job matches across Pakistan for "${params.query}".`;

  return {
    summary,
    jobs,
    sources,
  };
}
