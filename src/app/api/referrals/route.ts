import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getDemoDb,
  insertReferralPacket,
  updateReferralStatus,
} from '@/lib/demo-backend';

const createReferralSchema = z.object({
  reportId: z.string().nullable().default(null),
  verifierHash: z.string().min(16),
  partnerId: z.string().min(2),
  partnerName: z.string().min(2),
  serviceType: z.enum([
    'medical',
    'psychosocial',
    'legal',
    'shelter',
    'child_protection',
  ]),
  encryptedPacket: z.string().min(8),
  wrappedKey: z.string().min(8),
  iv: z.string().min(8),
  demoSummary: z
    .object({
      serviceType: z.enum([
        'medical',
        'psychosocial',
        'legal',
        'shelter',
        'child_protection',
      ]),
      region: z.string(),
      language: z.string(),
      contactPreference: z.string(),
      urgency: z.string(),
    })
    .optional(),
});

const patchReferralSchema = z.object({
  id: z.string().min(2),
  status: z.enum(['pending', 'accepted', 'completed', 'closed']),
  actorId: z.string().min(2),
});

export async function GET(req: NextRequest) {
  const partnerRole = req.headers.get('x-demo-role');
  const verifierHash = req.nextUrl.searchParams.get('verifierHash');
  const db = getDemoDb();

  if (verifierHash) {
    const mine = db.referrals.filter((r) => r.verifierHash === verifierHash);
    return NextResponse.json({ referrals: mine });
  }

  if (partnerRole !== 'partner' && partnerRole !== 'admin') {
    return NextResponse.json(
      { error: 'Partner or Admin authentication required' },
      { status: 401 }
    );
  }

  return NextResponse.json({
    referrals: db.referrals,
    auditLogs: db.auditLogs.slice(0, 25),
    isDemoData: true,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createReferralSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid referral packet', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const created = insertReferralPacket(parsed.data);
    return NextResponse.json({ referral: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Malformed request' }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const partnerRole = req.headers.get('x-demo-role');
  if (partnerRole !== 'partner' && partnerRole !== 'admin') {
    return NextResponse.json(
      { error: 'Partner or Admin authentication required' },
      { status: 401 }
    );
  }
  try {
    const body = await req.json();
    const parsed = patchReferralSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid status update' }, { status: 400 });
    }
    const updated = updateReferralStatus(
      parsed.data.id,
      parsed.data.status,
      parsed.data.actorId
    );
    if (!updated) {
      return NextResponse.json({ error: 'Referral not found' }, { status: 404 });
    }
    return NextResponse.json({ referral: updated });
  } catch {
    return NextResponse.json({ error: 'Malformed request' }, { status: 400 });
  }
}
