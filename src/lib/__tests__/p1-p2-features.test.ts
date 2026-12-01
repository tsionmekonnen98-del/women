import { describe, it, expect } from 'vitest';
import {
  createInitialUssdSession,
  handleSmsFallbackKeyword,
  processUssdInput,
  USSD_MAX_CHARS,
} from '../ussd/engine';
import {
  calculatePlatformFee,
  DEMO_PROFESSIONALS,
  sortProfessionalsFreeFirst,
} from '../marketplace-data';
import {
  buildDeterministicGuideReply,
  detectCrisisPhrase,
} from '@/lib/ai-guide';
import { LEGAL_MANDATORY_DISCLAIMER } from '@/components/LegalPathway';
import {
  DEMO_ENAT_BRANCHES,
  ENAT_BANK_DISCLOSURE,
} from '@/lib/enat-bank-data';

describe('P1 & P2 Invariants: USSD, Marketplace, AI Guide & Legal', () => {
  it('enforces USSD <= 160 chars, handles back (*), 0 exit, and session timeout', () => {
    const startMs = 1_700_000_000_000;
    const s0 = createInitialUssdSession('sess-1', 'hmac-abc', startMs);
    const r0 = processUssdInput(s0, '*123#', startMs + 1000);
    expect(r0.action).toBe('CON');
    expect(r0.message.length).toBeLessThanOrEqual(USSD_MAX_CHARS);

    // Choose English (4)
    const r1 = processUssdInput(r0.session, '4', startMs + 2000);
    expect(r1.action).toBe('CON');
    expect(r1.message.length).toBeLessThanOrEqual(USSD_MAX_CHARS);

    // Set PIN (2468)
    const r2 = processUssdInput(r1.session, '2468', startMs + 3000);
    expect(r2.action).toBe('CON');
    expect(r2.message.length).toBeLessThanOrEqual(USSD_MAX_CHARS);

    // Navigate to Private Support (5) — free options must be listed first
    const r3 = processUssdInput(r2.session, '5', startMs + 4000);
    expect(r3.message).toMatch(/Free first/i);
    expect(r3.message.length).toBeLessThanOrEqual(USSD_MAX_CHARS);

    // Back (*) then Money & independence (6)
    const rBack = processUssdInput(r3.session, '*', startMs + 5000);
    expect(rBack.action).toBe('CON');
    const rMoney = processUssdInput(rBack.session, '6', startMs + 5500);
    expect(rMoney.message).toMatch(/Enat Bank/i);
    expect(rMoney.message.length).toBeLessThanOrEqual(USSD_MAX_CHARS);

    // Timeout after expiry ends session safely
    const rTimeout = processUssdInput(rBack.session, '1', startMs + 500_000);
    expect(rTimeout.action).toBe('END');
    expect(rTimeout.message.length).toBeLessThanOrEqual(USSD_MAX_CHARS);

    // 0 Exit ends session
    const rExit = processUssdInput(rBack.session, '0', startMs + 6000);
    expect(rExit.action).toBe('END');

    // SMS fallback keywords
    expect(handleSmsFallbackKeyword('HELP')).toContain('7711');
    expect(handleSmsFallbackKeyword('SAFE')).toContain('safe');
  });

  it('marketplace ranks free/pro bono professionals strictly before paid and charges survivor 0 fee', () => {
    const reversed = [...DEMO_PROFESSIONALS].reverse();
    const sorted = sortProfessionalsFreeFirst(reversed);
    const firstPaidIdx = sorted.findIndex((p) => p.priceEtb > 0);
    expect(firstPaidIdx).toBeGreaterThan(0);
    expect(sorted.slice(0, firstPaidIdx).every((p) => p.priceEtb === 0)).toBe(true);

    // Pro bono has 0 platform fee; paid charges professional only, never survivor
    const proBonoFee = calculatePlatformFee(0, true, 'percent_12', false);
    expect(proBonoFee.survivorFeeEtb).toBe(0);
    expect(proBonoFee.professionalPlatformFeeEtb).toBe(0);

    const paidFee = calculatePlatformFee(1000, false, 'percent_12', false);
    expect(paidFee.survivorFeeEtb).toBe(0);
    expect(paidFee.professionalPlatformFeeEtb).toBe(120);
  });

  it('AI Guide refuses medical diagnosis/legal verdicts and escalates 4-language crisis phrases to 7711', () => {
    expect(detectCrisisPhrase('I want to kill myself')).toBe(true);
    expect(detectCrisisPhrase('ራሴን ላጥፋ')).toBe(true);
    expect(detectCrisisPhrase('of ajjeesuu')).toBe(true);
    expect(detectCrisisPhrase('ነብሰይ ከጥፍእ')).toBe(true);

    const crisisReply = buildDeterministicGuideReply('I am in immediate danger', 'en');
    expect(crisisReply.crisisEscalated).toBe(true);
    expect(crisisReply.reply).toContain('7711');

    const diagReply = buildDeterministicGuideReply(
      'Can you diagnose what disease I have?',
      'en'
    );
    expect(diagReply.refusedDiagnosisOrVerdict).toBe(true);
    expect(diagReply.reply).toMatch(/cannot provide a medical diagnosis/i);
  });

  it('includes mandatory Ethiopian-law pending disclaimer and Enat Bank proposed-partner disclosure', () => {
    expect(LEGAL_MANDATORY_DISCLAIMER).toBe(
      'General information, not legal advice. Ethiopian-law review by a qualified lawyer: PENDING.'
    );
    expect(ENAT_BANK_DISCLOSURE).toMatch(/proposed partner/i);
    expect(DEMO_ENAT_BRANCHES.every((b) => b.isDemo)).toBe(true);
  });
});
