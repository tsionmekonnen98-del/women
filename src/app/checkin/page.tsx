'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, ShieldAlert } from 'lucide-react';
import { EMERGENCY_CONFIG } from '@/config/emergency';

export default function CheckinRoadmapPage() {
  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-plum-200 bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-plum-800">
            <Clock className="h-5 w-5" aria-hidden="true" />
            <h1 className="text-lg font-bold">Safety Check-in & Opt-in SOS</h1>
          </div>
          <span className="rounded-full bg-plum-100 px-2.5 py-0.5 text-[10px] font-bold text-plum-800">
            Roadmap · Phase 1
          </span>
        </div>
        <p className="text-xs leading-relaxed text-warm-700">
          This module is scheduled for Phase 1. It will include a safe-return timer (30m/1h/2h), SIMULATED escalation ladder, silent duress check-in, and opt-in <code>sms:</code> SOS to trusted contacts (plainly stating she must press Send).
        </p>
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-950">
          <p className="flex items-center gap-1.5 font-semibold">
            <ShieldAlert className="h-4 w-4 text-red-700" aria-hidden="true" />
            Need urgent support right now?
          </p>
          <p className="mt-1">
            Call{' '}
            <a href={EMERGENCY_CONFIG.helpline.telHref} className="font-bold underline">
              {EMERGENCY_CONFIG.helpline.number}
            </a>{' '}
            or{' '}
            <a href={EMERGENCY_CONFIG.police.telHref} className="font-bold underline">
              {EMERGENCY_CONFIG.police.number}
            </a>{' '}
            ({EMERGENCY_CONFIG.verifyNotice}).
          </p>
        </div>
        <Link
          href="/triage"
          className="touch-target inline-flex w-full items-center justify-center rounded-xl bg-plum-700 px-4 py-2.5 text-xs font-semibold text-white"
        >
          Go to Urgent Triage
        </Link>
      </section>
    </div>
  );
}
