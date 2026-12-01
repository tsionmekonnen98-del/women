'use client';

import React from 'react';
import { CalendarCheck, EyeOff } from 'lucide-react';
import { useSafeStore } from '@/lib/store';
import type { NeutralAppointment } from './HealthPathway';
import type { SafetyChecklistItem } from './SafetyPlanPanel';

/**
 * Section 13.7: Recovery Dashboard (P2)
 * Private, optional, HIDDEN by default, zero gamification/streaks/pressure.
 */
export function RecoveryDashboard({
  appointments,
  safetyItems,
}: {
  appointments: NeutralAppointment[];
  safetyItems: SafetyChecklistItem[];
}) {
  const enabled = useSafeStore((s) => s.recoveryDashboardEnabled);
  const setEnabled = useSafeStore((s) => s.setRecoveryDashboardEnabled);
  const sessionCases = useSafeStore((s) => s.sessionCases);

  if (!enabled) {
    return (
      <div className="rounded-2xl border border-dashed border-warm-300 bg-white p-3.5 text-xs flex items-center justify-between">
        <div>
          <p className="font-semibold text-warm-900">Recovery Dashboard (Hidden by default)</p>
          <p className="text-[11px] text-warm-700">
            Optional summary of appointments, referrals, and safety-plan steps.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEnabled(true)}
          className="touch-target shrink-0 rounded-xl border border-plum-300 bg-plum-50 px-3 py-1.5 font-semibold text-plum-900"
        >
          Show
        </button>
      </div>
    );
  }

  const completedSafety = safetyItems.filter((i) => i.checked).length;

  return (
    <section className="rounded-2xl border border-plum-200 bg-white p-4 shadow-sm space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-plum-800">
          <CalendarCheck className="h-4 w-4" aria-hidden="true" />
          <h2 className="text-sm font-bold">My Private Overview (Optional)</h2>
        </div>
        <button
          type="button"
          onClick={() => setEnabled(false)}
          className="inline-flex items-center gap-1 rounded-lg border border-warm-200 px-2.5 py-1 text-[11px] text-warm-700"
        >
          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          Hide
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-warm-50 p-2">
          <div className="text-base font-bold text-warm-900">{appointments.length}</div>
          <div className="text-[10px] text-warm-700">Upcoming Dates</div>
        </div>
        <div className="rounded-xl bg-warm-50 p-2">
          <div className="text-base font-bold text-warm-900">{sessionCases.length}</div>
          <div className="text-[10px] text-warm-700">Session Cases</div>
        </div>
        <div className="rounded-xl bg-warm-50 p-2">
          <div className="text-base font-bold text-warm-900">
            {completedSafety}/{safetyItems.length}
          </div>
          <div className="text-[10px] text-warm-700">Safety Steps</div>
        </div>
      </div>

      <p className="text-[11px] text-warm-700">
        No timelines, scores, or streaks—move entirely at your own pace.
      </p>
    </section>
  );
}
