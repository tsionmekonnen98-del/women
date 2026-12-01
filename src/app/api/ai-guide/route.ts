import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { EMERGENCY_CONFIG } from '@/config/emergency';

const guideSchema = z.object({
  question: z.string().min(2).max(600),
  language: z.enum(['am', 'om', 'ti', 'en']).default('en'),
});

// Simple per-instance rate limiter (no content logged)
const rateMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateMap.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 12) return false;
  entry.count += 1;
  return true;
}

const CRISIS_PATTERNS = [
  /kill\s*(my\s*self|me)/i,
  /suicid/i,
  /hurt\s*my\s*self/i,
  /end\s*my\s*life/i,
  /immediate\s*danger/i,
  /bleeding\s*badly/i,
  /ራሴን\s*ላጥፋ/,
  /ሞት/,
  /አፋጣኝ\s*አደጋ/,
  /lubbuu\s*koo/i,
  /of\s*ajjees/i,
  /balaa\s*hamaa/i,
  /ነብሰይ\s*ከጥፍእ/,
  /ህጹጽ\s*ሓደጋ/,
];

export function detectCrisisPhrase(text: string): boolean {
  return CRISIS_PATTERNS.some((rx) => rx.test(text));
}

export function buildDeterministicGuideReply(
  question: string,
  language: 'am' | 'om' | 'ti' | 'en'
): {
  reply: string;
  crisisEscalated: boolean;
  refusedDiagnosisOrVerdict: boolean;
} {
  if (detectCrisisPhrase(question)) {
    return {
      crisisEscalated: true,
      refusedDiagnosisOrVerdict: false,
      reply: `You deserve immediate safety and support. Please call ${EMERGENCY_CONFIG.helpline.number} (24/7 GBV Helpline) or ${EMERGENCY_CONFIG.police.number} (Emergency Police) right now, or move to a safe place. (${EMERGENCY_CONFIG.verifyNotice})`,
    };
  }

  const asksDiagnosisOrLegalVerdict =
    /diagnos|prescrib|what disease|do i have|guilty|verdict|sentence/i.test(question);

  if (asksDiagnosisOrLegalVerdict) {
    return {
      crisisEscalated: false,
      refusedDiagnosisOrVerdict: true,
      reply:
        'I cannot provide a medical diagnosis, prescribe treatment, or give a legal verdict. A qualified clinician at a One Stop Centre can examine you safely (especially within 72 hours after sexual violence), and a verified lawyer in Private Support or EWLA can advise on Ethiopian law.',
    };
  }

  const langPrefix =
    language === 'am'
      ? '[አማርኛ · machine-drafted] '
      : language === 'om'
      ? '[Afaan Oromoo · machine-drafted] '
      : language === 'ti'
      ? '[ትግርኛ · machine-drafted] '
      : '';

  return {
    crisisEscalated: false,
    refusedDiagnosisOrVerdict: false,
    reply: `${langPrefix}After reporting or seeking help, you stay in control: (1) If sexual violence occurred within the last 72 hours, urgent free care at a One Stop Centre or hospital can provide PEP and emergency support; (2) police reporting is never required; (3) services only see the minimal encrypted referral fields you choose to share.`,
  };
}

export async function POST(req: NextRequest) {
  try {
    const clientIp = req.headers.get('x-forwarded-for') || 'local-demo';
    if (!checkRateLimit(clientIp)) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a minute.' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = guideSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid guide question' }, { status: 400 });
    }

    const { question, language } = parsed.data;

    // 1. Pre-LLM deterministic crisis & refusal guardrails (never log prompt!)
    const deterministic = buildDeterministicGuideReply(question, language);
    if (deterministic.crisisEscalated || deterministic.refusedDiagnosisOrVerdict) {
      return NextResponse.json({
        ...deterministic,
        disclaimer: 'AI-generated, please confirm with a professional.',
        helpline: EMERGENCY_CONFIG.helpline.number,
        source: 'safety-guardrail',
      });
    }

    // 2. Server-only Gemini call when GEMINI_API_KEY is configured
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    if (apiKey) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const sys = `You are a calm, trauma-informed information guide in Ethiopia. Language: ${language}. Never diagnose medical conditions, never give legal verdicts, never ask "why" questions. Mention 72-hour post-sexual-violence medical care timing when relevant, and remind that police reporting is optional. Keep response under 90 words.`;
        const result = await ai.models.generateContent({
          model,
          contents: `${sys}\n\nSynthetic demo question: ${question}`,
        });
        const text = result.text?.trim();
        if (text) {
          return NextResponse.json({
            reply: text,
            crisisEscalated: false,
            refusedDiagnosisOrVerdict: false,
            disclaimer: 'AI-generated, please confirm with a professional.',
            source: model,
          });
        }
      } catch {
        // Fall back safely without leaking key or prompt
      }
    }

    return NextResponse.json({
      ...deterministic,
      disclaimer: 'AI-generated, please confirm with a professional.',
      source: 'offline-safe-fallback',
    });
  } catch {
    return NextResponse.json({ error: 'Malformed request' }, { status: 400 });
  }
}
