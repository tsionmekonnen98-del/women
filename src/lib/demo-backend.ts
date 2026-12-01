/**
 * Server-side Demo & Supabase Hybrid Store
 * =============================================================================
 * Enforces hard rules in-process even when running in local DEMO mode:
 * - Zero plaintext survivor narratives stored on server
 * - Zero perpetrator identifying fields
 * - Zero raw phone numbers (HMAC-SHA256 only)
 * - Minimum group size 5 enforced on pattern insights / gap map
 * - Free options always rank before paid
 * =============================================================================
 */

import { createHmac, randomUUID } from 'node:crypto';
import {
  DEMO_DIRECTORY_SERVICES,
  ETHIOPIA_REGIONS,
  type ServiceCategory,
} from './directory-data';

export interface StoredEncryptedReport {
  id: string;
  verifierHash: string;
  ciphertext: string;
  iv: string;
  salt: string;
  incidentCode: 'physical' | 'sexual' | 'emotional' | 'economic' | 'online' | 'other';
  setting: 'home' | 'workplace' | 'school' | 'online' | 'public' | 'unspecified';
  relationshipCategory: 'partner' | 'family' | 'colleague' | 'stranger' | 'unknown';
  timeBand: 'morning' | 'afternoon' | 'evening' | 'night' | 'unknown';
  region: string;
  isMinor: boolean;
  status: 'submitted' | 'in_review' | 'connected' | 'closed';
  retentionDays: number;
  expiresAt: string;
  createdAt: string;
}

export interface StoredReferralPacket {
  id: string;
  reportId: string | null;
  verifierHash: string;
  partnerId: string;
  partnerName: string;
  serviceType: ServiceCategory;
  encryptedPacket: string;
  wrappedKey: string;
  iv: string;
  /** Demo plaintext summary ONLY stored when user explicitly opts into unencrypted demo preview; otherwise '[ENCRYPTED]' */
  demoSummary?: {
    serviceType: ServiceCategory;
    region: string;
    language: string;
    contactPreference: string;
    urgency: string;
  };
  status: 'pending' | 'accepted' | 'completed' | 'closed';
  closedAt?: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorRole: 'partner' | 'professional' | 'admin' | 'system';
  actorId: string;
  action: string;
  targetTable: string;
  targetId: string;
  createdAt: string;
}

export interface ConsentRecord {
  id: string;
  verifierHash: string;
  scope: string;
  recipientName: string;
  grantedAt: string;
  revokedAt?: string;
  retentionDays: number;
}

export interface TrendBucket {
  region: string;
  incidentType: string;
  setting: string;
  relationshipCategory: string;
  timeBand: string;
  count: number;
}

// Synthetic baseline reports to demonstrate >= 5 group threshold vs suppressed < 5 cells
function createSeededTrendReports(): StoredEncryptedReport[] {
  const seeded: StoredEncryptedReport[] = [];
  const now = new Date().toISOString();
  const addBatch = (
    count: number,
    region: string,
    incidentCode: StoredEncryptedReport['incidentCode'],
    setting: StoredEncryptedReport['setting'],
    relationshipCategory: StoredEncryptedReport['relationshipCategory'],
    timeBand: StoredEncryptedReport['timeBand']
  ) => {
    for (let i = 0; i < count; i++) {
      seeded.push({
        id: `seed-${region}-${incidentCode}-${i}`,
        verifierHash: `seed-verifier-${region}-${incidentCode}-${i}`,
        ciphertext: 'U0VFREVEX0NFTF9FTkNSWVBURUQ=',
        iv: 'c2VlZGVkX2l2XzEy',
        salt: 'c2VlZGVkX3NhbHRfMTY=',
        incidentCode,
        setting,
        relationshipCategory,
        timeBand,
        region,
        isMinor: false,
        status: 'connected',
        retentionDays: 90,
        expiresAt: new Date(Date.now() + 90 * 86400_000).toISOString(),
        createdAt: now,
      });
    }
  };

  // Addis Ababa: 7 physical/home/partner/evening (>= 5 -> visible)
  addBatch(7, 'Addis Ababa', 'physical', 'home', 'partner', 'evening');
  // Addis Ababa: 6 emotional/workplace/colleague/afternoon (>= 5 -> visible)
  addBatch(6, 'Addis Ababa', 'emotional', 'workplace', 'colleague', 'afternoon');
  // Oromia: 5 sexual/public/stranger/night (>= 5 -> visible)
  addBatch(5, 'Oromia', 'sexual', 'public', 'stranger', 'night');
  // Amhara: 3 economic/home/family/morning (< 5 -> MUST BE SUPPRESSED)
  addBatch(3, 'Amhara', 'economic', 'home', 'family', 'morning');
  // Tigray: 2 online/online/unknown/night (< 5 -> MUST BE SUPPRESSED)
  addBatch(2, 'Tigray', 'online', 'online', 'unknown', 'night');

  return seeded;
}

interface GlobalDemoDb {
  reports: StoredEncryptedReport[];
  referrals: StoredReferralPacket[];
  auditLogs: AuditLogEntry[];
  consents: ConsentRecord[];
  partnerKeys: Record<string, { publicKeyJwk: JsonWebKey; privateKeyJwk: JsonWebKey }>;
}

const g = globalThis as unknown as { __womenSafeDemoDb?: GlobalDemoDb };

export function getDemoDb(): GlobalDemoDb {
  if (!g.__womenSafeDemoDb) {
    g.__womenSafeDemoDb = {
      reports: createSeededTrendReports(),
      referrals: [
        {
          id: 'ref-demo-1',
          reportId: null,
          verifierHash: 'demo-seeded-verifier',
          partnerId: 'partner-osc-gandhi',
          partnerName: 'Gandhi Memorial One Stop Centre (DEMO)',
          serviceType: 'medical',
          encryptedPacket: 'U0VFREVEX0hZQlJJRF9QQUNLRVRfREVNTw==',
          wrappedKey: 'U0VFREVEX1dSQVBQRURfS0VZ',
          iv: 'c2VlZGVkX2l2XzEy',
          demoSummary: {
            serviceType: 'medical',
            region: 'Addis Ababa',
            language: 'am',
            contactPreference: 'In-person walk-in',
            urgency: 'Within 72 hours',
          },
          status: 'pending',
          createdAt: new Date(Date.now() - 3600_000).toISOString(),
        },
        {
          id: 'ref-demo-2',
          reportId: null,
          verifierHash: 'demo-seeded-verifier-2',
          partnerId: 'partner-ewla-addis',
          partnerName: 'EWLA Free Legal Aid Clinic (DEMO)',
          serviceType: 'legal',
          encryptedPacket: 'U0VFREVEX0hZQlJJRF9QQUNLRVRfREVNTw==',
          wrappedKey: 'U0VFREVEX1dSQVBQRURfS0VZ',
          iv: 'c2VlZGVkX2l2XzEy',
          demoSummary: {
            serviceType: 'legal',
            region: 'Addis Ababa',
            language: 'om',
            contactPreference: 'Anonymous code callback',
            urgency: 'This week',
          },
          status: 'accepted',
          createdAt: new Date(Date.now() - 7200_000).toISOString(),
        },
      ],
      auditLogs: [
        {
          id: 'audit-seed-1',
          actorRole: 'partner',
          actorId: 'partner-ewla-addis',
          action: 'ACCEPTED_MINIMAL_PACKET',
          targetTable: 'referrals',
          targetId: 'ref-demo-2',
          createdAt: new Date(Date.now() - 3000_000).toISOString(),
        },
      ],
      consents: [],
      partnerKeys: {},
    };
  }
  return g.__womenSafeDemoDb;
}

export function hmacPhoneNumber(phoneNumber: string): string {
  const secret =
    process.env.USSD_HMAC_SECRET || 'demo-only-replace-with-32-byte-secret';
  return createHmac('sha256', secret)
    .update(phoneNumber.replace(/\s+/g, ''))
    .digest('hex');
}

export function insertEncryptedReport(
  input: Omit<StoredEncryptedReport, 'id' | 'status' | 'expiresAt' | 'createdAt'>
): StoredEncryptedReport {
  const db = getDemoDb();
  const retentionDays = Math.min(365, Math.max(7, input.retentionDays || 90));
  const record: StoredEncryptedReport = {
    ...input,
    id: randomUUID(),
    status: 'submitted',
    retentionDays,
    expiresAt: new Date(Date.now() + retentionDays * 86400_000).toISOString(),
    createdAt: new Date().toISOString(),
  };
  db.reports.unshift(record);
  return record;
}

export function findReportByVerifier(
  verifierHash: string
): Omit<StoredEncryptedReport, 'ciphertext' | 'iv' | 'salt'> | null {
  const db = getDemoDb();
  const found = db.reports.find((r) => r.verifierHash === verifierHash);
  if (!found) return null;
  if (new Date(found.expiresAt).getTime() < Date.now()) {
    return null;
  }
  const { ciphertext: _c, iv: _i, salt: _s, ...safeStatusView } = found;
  return safeStatusView;
}

export function insertReferralPacket(
  input: Omit<StoredReferralPacket, 'id' | 'status' | 'createdAt'>
): StoredReferralPacket {
  const db = getDemoDb();
  const partner = DEMO_DIRECTORY_SERVICES.find((p) => p.id === input.partnerId);
  const referral: StoredReferralPacket = {
    ...input,
    partnerName: partner?.name ?? input.partnerName,
    id: randomUUID(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  db.referrals.unshift(referral);
  db.consents.unshift({
    id: randomUUID(),
    verifierHash: input.verifierHash,
    scope: `referral:${input.serviceType}`,
    recipientName: referral.partnerName,
    grantedAt: referral.createdAt,
    retentionDays: 90,
  });
  return referral;
}

export function updateReferralStatus(
  referralId: string,
  status: StoredReferralPacket['status'],
  actorId: string
): StoredReferralPacket | null {
  const db = getDemoDb();
  const idx = db.referrals.findIndex((r) => r.id === referralId);
  if (idx === -1) return null;
  const item = db.referrals[idx];
  const updated: StoredReferralPacket = {
    ...item,
    status,
    closedAt: status === 'closed' ? new Date().toISOString() : item.closedAt,
    // Section 13.11: referral packets deleted when closed
    encryptedPacket: status === 'closed' ? '[PURGED_ON_CLOSE]' : item.encryptedPacket,
    wrappedKey: status === 'closed' ? '[PURGED]' : item.wrappedKey,
    demoSummary: status === 'closed' ? undefined : item.demoSummary,
  };
  db.referrals[idx] = updated;
  db.auditLogs.unshift({
    id: randomUUID(),
    actorRole: 'partner',
    actorId,
    action: `STATUS_${status.toUpperCase()}`,
    targetTable: 'referrals',
    targetId: referralId,
    createdAt: new Date().toISOString(),
  });
  return updated;
}

export function withdrawConsentAndDelete(verifierHash: string): {
  deletedReports: number;
  deletedReferrals: number;
  revokedConsents: number;
} {
  const db = getDemoDb();
  const beforeReports = db.reports.length;
  db.reports = db.reports.filter((r) => r.verifierHash !== verifierHash);
  const beforeRefs = db.referrals.length;
  db.referrals = db.referrals.filter((r) => r.verifierHash !== verifierHash);
  let revokedConsents = 0;
  db.consents = db.consents.map((c) => {
    if (c.verifierHash === verifierHash && !c.revokedAt) {
      revokedConsents++;
      return { ...c, revokedAt: new Date().toISOString() };
    }
    return c;
  });
  return {
    deletedReports: beforeReports - db.reports.length,
    deletedReferrals: beforeRefs - db.referrals.length,
    revokedConsents,
  };
}

/**
 * Section 13.8 & Section 6.13:
 * Minimum group size = 5. Small cells (< 5) are ALWAYS suppressed.
 * Zero free text, zero perpetrator identifiers.
 */
export function computeAnonymisedTrends(
  minGroupSize: number = 5
): { visible: TrendBucket[]; suppressedCellCount: number; regions: readonly string[] } {
  const db = getDemoDb();
  const map = new Map<string, TrendBucket>();
  for (const r of db.reports) {
    const key = [
      r.region,
      r.incidentCode,
      r.setting,
      r.relationshipCategory,
      r.timeBand,
    ].join('|');
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(key, {
        region: r.region,
        incidentType: r.incidentCode,
        setting: r.setting,
        relationshipCategory: r.relationshipCategory,
        timeBand: r.timeBand,
        count: 1,
      });
    }
  }

  const visible: TrendBucket[] = [];
  let suppressedCellCount = 0;
  for (const bucket of map.values()) {
    if (bucket.count >= minGroupSize) {
      visible.push(bucket);
    } else {
      suppressedCellCount += 1;
    }
  }
  visible.sort((a, b) => b.count - a.count);
  return { visible, suppressedCellCount, regions: ETHIOPIA_REGIONS };
}
