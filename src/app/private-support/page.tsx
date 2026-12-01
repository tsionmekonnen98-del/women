'use client';

import React from 'react';
import Link from 'next/link';
import { Scale } from 'lucide-react';

export default function PrivateSupportRoadmapPage() {
  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-plum-200 bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-plum-800">
            <Scale className="h-5 w-5" aria-hidden="true" />
            <h1 className="text-lg font-bold">Private Support Marketplace</h1>
          </div>
          <span className="rounded-full bg-plum-100 px-2.5 py-0.5 text-[10px] font-bold text-plum-800">
            Roadmap · Phase 1
          </span>
        </div>
        <p className="text-xs leading-relaxed text-warm-700">
          Scheduled for Phase 1: verified lawyers & counsellors with mandatory pro bono pledges (“Trusted” badge), free options always ranked first, zero survivor fee, and transparent SIMULATED vouchers/ledger.
        </p>
        <Link
          href="/get-help"
          className="touch-target inline-flex w-full items-center justify-center rounded-xl bg-tealcalm-600 px-4 py-2.5 text-xs font-semibold text-white"
        >
          Browse Free Public & NGO Services Now
        </Link>
      </section>
    </div>
  );
}
