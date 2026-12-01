'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { GraduationCap, Building2, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function WhiteLabelDemoPage() {
  const [orgType, setOrgType] = useState<'university' | 'employer'>('university');
  const [category, setCategory] = useState('Campus harassment / safety');
  const [submittedCode, setSubmittedCode] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedCode(
      `WL-${orgType === 'university' ? 'CAMPUS' : 'WORK'}-${Math.floor(1000 + Math.random() * 9000)}`
    );
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-plum-200 bg-white p-4 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-plum-800">
            {orgType === 'university' ? (
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Building2 className="h-5 w-5" aria-hidden="true" />
            )}
            <h1 className="text-base font-bold">
              White-Label Campus & Workplace Channel
            </h1>
          </div>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
            DEMO DATA · ISOLATED
          </span>
        </div>
        <p className="text-xs text-warm-700">
          Fully separated from public survivor data. Institutions fund confidential reporting and receive only anonymised aggregate counts (min group size 5).
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <button
          type="button"
          onClick={() => setOrgType('university')}
          className={`touch-target rounded-xl border py-2.5 font-semibold ${
            orgType === 'university'
              ? 'border-plum-600 bg-plum-50 text-plum-900'
              : 'border-warm-200 bg-white'
          }`}
        >
          University Portal (DEMO)
        </button>
        <button
          type="button"
          onClick={() => setOrgType('employer')}
          className={`touch-target rounded-xl border py-2.5 font-semibold ${
            orgType === 'employer'
              ? 'border-plum-600 bg-plum-50 text-plum-900'
              : 'border-warm-200 bg-white'
          }`}
        >
          Employer Portal (DEMO)
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-warm-200 bg-white p-4 space-y-3 text-xs"
      >
        <p className="flex items-center gap-1.5 font-bold text-tealcalm-700">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          {orgType === 'university'
            ? 'Addis Campus Safe Desk (Isolated Tenant)'
            : 'Ethiopia Workplace Respect Desk (Isolated Tenant)'}
        </p>

        <select
          aria-label="Channel category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="touch-target w-full rounded-xl border border-warm-300 bg-white px-3 py-2"
        >
          <option>Campus harassment / safety</option>
          <option>Workplace coercion / misconduct</option>
          <option>Request independent external counsellor</option>
        </select>

        <button
          type="submit"
          className="touch-target w-full rounded-xl bg-plum-700 px-4 py-2.5 font-bold text-white"
        >
          Generate Isolated Anonymous Intake Code (SIMULATED)
        </button>

        {submittedCode && (
          <p className="flex items-center gap-1.5 rounded-xl bg-tealcalm-50 p-3 font-mono font-bold text-tealcalm-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            SIMULATED Code: {submittedCode} (Zero HR/Admin access to raw identity)
          </p>
        )}
      </form>

      <Link
        href="/"
        className="touch-target inline-flex w-full items-center justify-center rounded-xl border border-warm-300 bg-white px-4 py-2.5 text-xs font-medium"
      >
        Back to Home
      </Link>
    </div>
  );
}
