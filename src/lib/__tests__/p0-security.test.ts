import { describe, it, expect, beforeEach } from 'vitest';
import {
  deriveCaseKeys,
  encryptJson,
  decryptJson,
  generateDemoRsaKeyPair,
  hybridEncryptPacket,
  hybridDecryptPacket,
  hashPin,
  generateSaltB64,
} from '../crypto';
import {
  DEMO_DIRECTORY_SERVICES,
  sortDirectoryServicesFreeFirst,
} from '../directory-data';
import { useSafeStore } from '../store';
import {
  computeAnonymisedTrends,
  hmacPhoneNumber,
  insertEncryptedReport,
} from '../demo-backend';
import {
  evaluateCalculatorExpression,
  sha256Hex,
  validateCustomFormula,
} from '../calc-parser';
import {
  DEFAULT_SECRET_FORMULA_HASH,
} from '../store';

describe('P0 Security, Crypto, Ranking & Anonymity Invariants', () => {
  beforeEach(() => {
    useSafeStore.getState().wipeSensitiveMemory();
  });

  it('performs PBKDF2 (600k+) + HKDF + AES-256-GCM round-trip and detects tampering', async () => {
    const { verifierHash, aesKey, saltB64 } = await deriveCaseKeys(
      'WS-TEST-1234',
      'olive cedar bridge lantern'
    );
    expect(verifierHash).toHaveLength(64);

    // Deterministic verifier for same credentials + salt
    const derivedAgain = await deriveCaseKeys(
      'ws-test-1234',
      'OLIVE cedar bridge lantern',
      saltB64
    );
    expect(derivedAgain.verifierHash).toBe(verifierHash);

    const secret = { narrative: 'Private note', isMinor: false };
    const { ciphertext, iv } = await encryptJson(aesKey, secret);
    const decrypted = await decryptJson<typeof secret>(aesKey, ciphertext, iv);
    expect(decrypted).toEqual(secret);

    // Tamper detection: alter a character in ciphertext
    const tampered =
      (ciphertext[0] === 'A' ? 'B' : 'A') + ciphertext.slice(1);
    await expect(decryptJson(aesKey, tampered, iv)).rejects.toThrow();
  }, 15_000);

  it('performs two-layer hybrid RSA-OAEP + AES-GCM referral packet encryption', async () => {
    const kp = await generateDemoRsaKeyPair();
    const minimalPacket = {
      serviceType: 'medical',
      region: 'Addis Ababa',
      language: 'am',
      urgency: '72h',
    };
    const encrypted = await hybridEncryptPacket(kp.publicKeyJwk, minimalPacket);
    const decrypted = await hybridDecryptPacket<typeof minimalPacket>(
      kp.privateKeyJwk,
      encrypted
    );
    expect(decrypted).toEqual(minimalPacket);
  });

  it('always ranks free/public services strictly before paid services', () => {
    const reversed = [...DEMO_DIRECTORY_SERVICES].reverse();
    const sorted = sortDirectoryServicesFreeFirst(reversed);
    const firstPaidIndex = sorted.findIndex((s) => !s.isFree);
    expect(firstPaidIndex).toBeGreaterThan(0);
    const allBeforePaidAreFree = sorted
      .slice(0, firstPaidIndex)
      .every((s) => s.isFree);
    expect(allBeforePaidAreFree).toBe(true);
  });

  it('duress PIN clears survivor data and isolates decoy mode', async () => {
    const salt = generateSaltB64();
    const realHash = await hashPin('2468', salt);
    const duressHash = await hashPin('9999', salt);
    const store = useSafeStore.getState();

    store.setPins(realHash, salt, duressHash);
    store.setBiometricOptIn(true);
    store.setTrustedContact({ name: 'Selam', phone: '+251911000000' });
    store.addSessionCase({
      caseCode: 'WS-ABCD-1234',
      verifierHash: 'abc123',
      saltB64: salt,
      incidentCode: 'physical',
      region: 'Addis Ababa',
      isMinor: false,
      status: 'submitted',
      createdAt: new Date().toISOString(),
      retentionDays: 90,
      selectedServices: ['medical'],
    });

    expect(useSafeStore.getState().sessionCases).toHaveLength(1);
    useSafeStore.getState().enterDuressDecoy();

    const after = useSafeStore.getState();
    expect(after.mode).toBe('decoy');
    expect(after.sessionCases).toHaveLength(0);
    expect(after.trustedContact).toBeNull();
    expect(after.biometricOptIn).toBe(false);
    expect(after.decoyNotes.length).toBeGreaterThan(0);
  });

  it('never stores raw phone numbers and suppresses trend groups under 5', () => {
    const rawPhone = '+251911223344';
    const hashed = hmacPhoneNumber(rawPhone);
    expect(hashed).not.toContain('911223344');
    expect(hashed).toHaveLength(64);

    const saved = insertEncryptedReport({
      verifierHash: 'test-verifier-' + Date.now(),
      ciphertext: 'ZW5jcnlwdGVk',
      iv: 'aXYxMjM0NTY3ODkw',
      salt: 'c2FsdDEyMzQ=',
      incidentCode: 'physical',
      setting: 'home',
      relationshipCategory: 'partner',
      timeBand: 'evening',
      region: 'Gambella',
      isMinor: false,
      retentionDays: 90,
    });
    expect((saved as unknown as Record<string, unknown>).narrative).toBeUndefined();
    expect((saved as unknown as Record<string, unknown>).perpetratorName).toBeUndefined();

    const trends = computeAnonymisedTrends(5);
    expect(trends.visible.every((b) => b.count >= 5)).toBe(true);
    expect(trends.suppressedCellCount).toBeGreaterThanOrEqual(2);
    expect(trends.visible.some((b) => b.region === 'Gambella')).toBe(false);
  });

  it('evaluates calculator safely without eval and validates secret/duress formula hashes', async () => {
    expect(evaluateCalculatorExpression('12+8*2')).toBe('28');
    expect(evaluateCalculatorExpression('9/0')).toBe('Error');
    expect(evaluateCalculatorExpression('alert(1)')).toBe('Error');

    const secretHash = await sha256Hex('1+1=');
    const duressHash = await sha256Hex('2+2=');
    expect(secretHash).toBe(DEFAULT_SECRET_FORMULA_HASH);
    expect(duressHash).not.toBe(secretHash);

    expect(validateCustomFormula('1+1')).toMatch(/4 characters/i);
    expect(validateCustomFormula('1234=')).toMatch(/operator/i);
    expect(validateCustomFormula('47+9=')).toBeNull();
  });
});
