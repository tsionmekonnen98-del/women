import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { EMERGENCY_CONFIG } from '@/config/emergency';

export interface StoredCheckin {
  id: string;
  verifierHash: string;
  deadlineAt: string;
  encryptedContact: string | null;
  iv: string | null;
  templateId: string;
  status:
    | 'active'
    | 'confirmed_safe'
    | 'escalated_reminder'
    | 'escalated_contact'
    | 'escalated_helpline'
    | 'duress_silent';
  duressFlagged: boolean;
  expiresAt: string;
  simulatedOutbox: string[];
}

const g = globalThis as unknown as { __checkinsDb?: StoredCheckin[] };

function getCheckins(): StoredCheckin[] {
  if (!g.__checkinsDb) g.__checkinsDb = [];
  return g.__checkinsDb;
}

const createSchema = z.object({
  verifierHash: z.string().min(8),
  durationMinutes: z.number().int().min(5).max(10080),
  encryptedContact: z.string().nullable().default(null),
  iv: z.string().nullable().default(null),
  templateId: z.string().default('safe_return_1'),
});

const actionSchema = z.object({
  id: z.string().min(2),
  action: z.enum(['confirm_safe', 'duress_checkin', 'advance_escalation']),
});

export async function GET() {
  const now = Date.now();
  const active = getCheckins().filter((c) => new Date(c.expiresAt).getTime() > now);
  return NextResponse.json({ checkins: active, simulated: true });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid check-in' }, { status: 400 });
    }
    const now = Date.now();
    const record: StoredCheckin = {
      id: randomUUID(),
      verifierHash: parsed.data.verifierHash,
      deadlineAt: new Date(now + parsed.data.durationMinutes * 60_000).toISOString(),
      encryptedContact: parsed.data.encryptedContact,
      iv: parsed.data.iv,
      templateId: parsed.data.templateId,
      status: 'active',
      duressFlagged: false,
      expiresAt: new Date(now + Math.max(parsed.data.durationMinutes * 60_000, 86400_000)).toISOString(),
      simulatedOutbox: [],
    };
    getCheckins().unshift(record);
    return NextResponse.json({ checkin: record, simulated: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Malformed check-in' }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = actionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
    const list = getCheckins();
    const idx = list.findIndex((c) => c.id === parsed.data.id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Check-in not found' }, { status: 404 });
    }
    const cur = list[idx];
    let updated = { ...cur };

    if (parsed.data.action === 'confirm_safe') {
      updated.status = 'confirmed_safe';
    } else if (parsed.data.action === 'duress_checkin') {
      // Section 6.10(b): silently flag escalation while showing normal "Check-in recorded" to UI
      updated.status = 'duress_silent';
      updated.duressFlagged = true;
      updated.simulatedOutbox = [
        ...cur.simulatedOutbox,
        `[SIMULATED DURESS ESCALATION] Silent alert queued for ${EMERGENCY_CONFIG.helpline.number} & trusted contact.`,
      ];
    } else if (parsed.data.action === 'advance_escalation') {
      if (cur.status === 'active') {
        updated.status = 'escalated_reminder';
        updated.simulatedOutbox = [
          ...cur.simulatedOutbox,
          '[SIMULATED STAGE 1] Discreet neutral reminder: "Daily Notes schedule check".',
        ];
      } else if (cur.status === 'escalated_reminder') {
        updated.status = 'escalated_contact';
        updated.simulatedOutbox = [
          ...cur.simulatedOutbox,
          '[SIMULATED STAGE 2] Pre-agreed check-in message queued to trusted contact.',
        ];
      } else {
        updated.status = 'escalated_helpline';
        updated.simulatedOutbox = [
          ...cur.simulatedOutbox,
          `[SIMULATED STAGE 3] Helpline escalation details surfaced (${EMERGENCY_CONFIG.helpline.number}).`,
        ];
      }
    }

    list[idx] = updated;
    return NextResponse.json({
      checkin: updated,
      // UI-safe message so duress never reveals itself to an observer
      userDisplayMessage:
        parsed.data.action === 'duress_checkin'
          ? 'Check-in recorded. Stay well.'
          : undefined,
    });
  } catch {
    return NextResponse.json({ error: 'Malformed check-in action' }, { status: 400 });
  }
}
