import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { EMERGENCY_CONFIG } from '@/config/emergency';
import {
  evaluateCheckinDeadlines,
  getCheckinsStore,
  getOutboxStore,
  type StoredCheckin,
} from '@/lib/checkins-store';

const createSchema = z.object({
  verifierHash: z.string().min(8),
  durationSeconds: z.number().int().min(10).max(604800).optional(),
  durationMinutes: z.number().min(0.2).max(10080).optional(),
  encryptedContact: z.string().nullable().default(null),
  iv: z.string().nullable().default(null),
  templateId: z.string().default('safe_return_1'),
});

const actionSchema = z.object({
  id: z.string().min(2),
  action: z.enum(['confirm_safe', 'duress_checkin', 'advance_escalation']),
});

export async function GET() {
  evaluateCheckinDeadlines();
  const now = Date.now();
  const active = getCheckinsStore().filter(
    (c) => new Date(c.expiresAt).getTime() > now
  );
  return NextResponse.json({
    checkins: active,
    outbox: getOutboxStore().slice(0, 20),
    simulated: true,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid check-in' }, { status: 400 });
    }
    const now = Date.now();
    const durationMs = parsed.data.durationSeconds
      ? parsed.data.durationSeconds * 1000
      : Math.round((parsed.data.durationMinutes ?? 30) * 60_000);

    const record: StoredCheckin = {
      id: randomUUID(),
      verifierHash: parsed.data.verifierHash,
      deadlineAt: new Date(now + durationMs).toISOString(),
      encryptedContact: parsed.data.encryptedContact,
      iv: parsed.data.iv,
      templateId: parsed.data.templateId,
      status: 'active',
      duressFlagged: false,
      expiresAt: new Date(now + Math.max(durationMs, 86400_000)).toISOString(),
      simulatedOutbox: [],
    };
    getCheckinsStore().unshift(record);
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
    const list = getCheckinsStore();
    const idx = list.findIndex((c) => c.id === parsed.data.id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Check-in not found' }, { status: 404 });
    }
    const cur = list[idx];
    const updated = { ...cur };

    if (parsed.data.action === 'confirm_safe') {
      updated.status = 'confirmed_safe';
    } else if (parsed.data.action === 'duress_checkin') {
      const msg = `[SIMULATED DURESS ESCALATION] Silent alert queued for ${EMERGENCY_CONFIG.helpline.number} & trusted contact.`;
      updated.status = 'duress_silent';
      updated.duressFlagged = true;
      updated.simulatedOutbox = [...cur.simulatedOutbox, msg];
      getOutboxStore().unshift({
        id: randomUUID(),
        checkinId: cur.id,
        kind: 'duress_silent',
        message: msg,
        createdAt: new Date().toISOString(),
        simulated: true,
      });
    } else if (parsed.data.action === 'advance_escalation') {
      if (cur.status === 'active') {
        updated.status = 'escalated_reminder';
        updated.simulatedOutbox = [
          ...cur.simulatedOutbox,
          '[SIMULATED STAGE 1] Discreet neutral reminder: "Calculator check".',
        ];
      } else if (cur.status === 'escalated_reminder') {
        const msg = '[SIMULATED STAGE 2] Pre-agreed check-in message queued to trusted contact.';
        updated.status = 'escalated_contact';
        updated.simulatedOutbox = [...cur.simulatedOutbox, msg];
        getOutboxStore().unshift({
          id: randomUUID(),
          checkinId: cur.id,
          kind: 'missed_timer',
          message: msg,
          createdAt: new Date().toISOString(),
          simulated: true,
        });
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
      userDisplayMessage:
        parsed.data.action === 'duress_checkin'
          ? 'Check-in recorded. Stay well.'
          : undefined,
    });
  } catch {
    return NextResponse.json({ error: 'Malformed check-in action' }, { status: 400 });
  }
}
