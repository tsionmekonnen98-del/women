import { randomUUID } from 'node:crypto';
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

export interface OutboxMessage {
  id: string;
  checkinId: string;
  kind: 'missed_timer' | 'duress_silent';
  message: string;
  createdAt: string;
  simulated: true;
}

const g = globalThis as unknown as {
  __checkinsDb?: StoredCheckin[];
  __outboxDb?: OutboxMessage[];
};

export function getCheckinsStore(): StoredCheckin[] {
  if (!g.__checkinsDb) g.__checkinsDb = [];
  return g.__checkinsDb;
}

export function getOutboxStore(): OutboxMessage[] {
  if (!g.__outboxDb) g.__outboxDb = [];
  return g.__outboxDb;
}

/**
 * Evaluates expired active timers on demand (server checks deadlines every poll / 10s).
 */
export function evaluateCheckinDeadlines(): void {
  const now = Date.now();
  const checkins = getCheckinsStore();
  const outbox = getOutboxStore();

  for (let i = 0; i < checkins.length; i++) {
    const c = checkins[i];
    if (c.status === 'active' && new Date(c.deadlineAt).getTime() <= now) {
      const msg = `[SIMULATED ALERT] Missed safe-return check-in (timer ${c.id.slice(
        0,
        8
      )}). Pre-agreed message queued to trusted contact; helpline ${EMERGENCY_CONFIG.helpline.number} surfaced.`;
      checkins[i] = {
        ...c,
        status: 'escalated_contact',
        simulatedOutbox: [...c.simulatedOutbox, msg],
      };
      outbox.unshift({
        id: randomUUID(),
        checkinId: c.id,
        kind: 'missed_timer',
        message: msg,
        createdAt: new Date().toISOString(),
        simulated: true,
      });
    }
  }
}
