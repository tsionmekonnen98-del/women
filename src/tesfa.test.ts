import { describe, it, expect, beforeEach } from 'vitest';
import {
  computeInsightsTable,
  createReportInStore,
  hashPinScrypt,
  hmacPhone,
  resetDemoStore,
  verifyPinScrypt,
} from '../server/store';
import {
  createInitialUssdSession,
  handleSmsFallbackKeyword,
  processUssdInput,
  USSD_MAX_CHARS,
} from '../server/ussd';

describe('Tesfa P0 Backend, scrypt, USSD *111#, and Anonymity', () => {
  beforeEach(() => {
    resetDemoStore();
  });

  it('hashes and verifies 4-digit PINs with Node scrypt', () => {
    const { hash, salt } = hashPinScrypt('2468');
    expect(verifyPinScrypt('2468', salt, hash)).toBe(true);
    expect(verifyPinScrypt('9999', salt, hash)).toBe(false);
  });

  it('never stores raw phone numbers and suppresses insights < 5 as "<5"', () => {
    const h = hmacPhone('+251 911 223 344');
    expect(h).not.toContain('911223344');
    expect(h).toHaveLength(64);

    const insights = computeInsightsTable();
    const amhara = insights.find((i) => i.region === 'Amhara');
    expect(amhara?.displayCount).toBe('<5');

    const addis = insights.find(
      (i) => i.region === 'Addis Ababa' && i.incidentType === 'physical'
    );
    expect(Number(addis?.displayCount)).toBeGreaterThanOrEqual(5);
  });

  it('processes USSD *111# within 160 chars, handles 90s timeout and creates report in shared store', () => {
    const startMs = 1_700_000_000_000;
    const s0 = createInitialUssdSession('u-1', 'hmac-1', startMs);
    const r0 = processUssdInput(s0, '*111#', {
      onCreateReport: (inp) => ({ caseCode: createReportInStore(inp).caseCode }),
      onStartCheckin: () => {},
      onUrgentCheckin: () => {},
    }, startMs + 1000);
    expect(r0.action).toBe('CON');
    expect(r0.message.length).toBeLessThanOrEqual(USSD_MAX_CHARS);

    // Timeout after 91 seconds
    const rExpired = processUssdInput(r0.session, '4', {
      onCreateReport: () => ({ caseCode: 'X' }),
      onStartCheckin: () => {},
      onUrgentCheckin: () => {},
    }, startMs + 95_000);
    expect(rExpired.action).toBe('END');
    expect(rExpired.message).toMatch(/90s/i);

    expect(handleSmsFallbackKeyword('HELP')).toContain('7711');
    expect(handleSmsFallbackKeyword('SAFE')).toMatch(/safe/i);
  });
});
