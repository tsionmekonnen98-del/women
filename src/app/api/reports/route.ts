import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  findReportByVerifier,
  insertEncryptedReport,
  withdrawConsentAndDelete,
} from '@/lib/demo-backend';

const createReportSchema = z
  .object({
    verifierHash: z.string().min(16).max(128),
    ciphertext: z.string().min(8),
    iv: z.string().min(8),
    salt: z.string().min(8),
    incidentCode: z.enum([
      'physical',
      'sexual',
      'emotional',
      'economic',
      'online',
      'other',
    ]),
    setting: z
      .enum(['home', 'workplace', 'school', 'online', 'public', 'unspecified'])
      .default('unspecified'),
    relationshipCategory: z
      .enum(['partner', 'family', 'colleague', 'stranger', 'unknown'])
      .default('unknown'),
    timeBand: z
      .enum(['morning', 'afternoon', 'evening', 'night', 'unknown'])
      .default('unknown'),
    region: z.string().min(2).max(64),
    isMinor: z.boolean().default(false),
    retentionDays: z.number().int().min(7).max(365).default(90),
  })
  .strict(); // Rejects any unknown/perpetrator-identifying fields

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Invalid or disallowed report payload',
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const saved = insertEncryptedReport(parsed.data);
    return NextResponse.json(
      {
        id: saved.id,
        status: saved.status,
        expiresAt: saved.expiresAt,
        storedPlaintextNarrative: false,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Malformed request' }, { status: 400 });
  }
}

export async function GET(req: NextRequest) {
  const verifierHash = req.nextUrl.searchParams.get('verifierHash');
  if (!verifierHash || verifierHash.length < 16) {
    return NextResponse.json({ error: 'verifierHash required' }, { status: 400 });
  }
  const found = findReportByVerifier(verifierHash);
  if (!found) {
    return NextResponse.json({ error: 'Not found or expired' }, { status: 404 });
  }
  return NextResponse.json({ report: found });
}

export async function DELETE(req: NextRequest) {
  const verifierHash = req.nextUrl.searchParams.get('verifierHash');
  if (!verifierHash || verifierHash.length < 16) {
    return NextResponse.json({ error: 'verifierHash required' }, { status: 400 });
  }
  const result = withdrawConsentAndDelete(verifierHash);
  return NextResponse.json({ withdrawn: true, ...result });
}
