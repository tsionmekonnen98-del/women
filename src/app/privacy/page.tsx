'use client';

import React from 'react';
import { ShieldCheck, EyeOff, Scale, Cpu, HeartHandshake } from 'lucide-react';

export default function PrivacyPromisePage() {
  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-plum-200 bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-plum-800">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          <h1 className="text-lg font-bold">Privacy Promise & Responsible Data</h1>
        </div>
        <p className="text-xs leading-relaxed text-warm-700">
          WomenSafe (“Daily Notes”) is built around safety, survivor control, and do-no-harm principles. All safety tools are free forever with zero ads, zero analytics, and zero data selling.
        </p>
      </section>

      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-2">
        <div className="flex items-center gap-2 text-amber-950">
          <EyeOff className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-sm font-bold">What This App Cannot Hide</h2>
        </div>
        <ul className="list-disc pl-5 text-xs leading-relaxed text-amber-950 space-y-1">
          <li>Browser history unless you open a Private / Incognito window.</li>
          <li>An installed PWA icon on your home screen if you choose to install it.</li>
          <li>Shared Google/iCloud device backups or shared accounts.</li>
          <li>Telecom operator logs for USSD sessions or SMS messages.</li>
        </ul>
      </section>

      {/* Section 13.8 Responsible Data */}
      <section className="rounded-2xl border border-warm-200 bg-white p-4 space-y-2">
        <div className="flex items-center gap-2 text-tealcalm-700">
          <Scale className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-sm font-bold">
            Responsible Data: Why We Do NOT Collect Perpetrator Identifiers
          </h2>
        </div>
        <p className="text-xs leading-relaxed text-warm-700">
          We never store names, photos, phone numbers, or cross-report profiles of alleged perpetrators. Doing so creates severe due-process risks, defamation/retaliation dangers if a phone or database is exposed, and breach liability.
        </p>
        <p className="text-xs leading-relaxed text-warm-700">
          Instead, partner insights use strictly anonymised regional and setting trends with a minimum group size of <strong>5</strong> (smaller cells suppressed) and zero free text. Investigative case management belongs in legally authorised justice-sector systems.
        </p>
      </section>

      <section className="rounded-2xl border border-warm-200 bg-white p-4 space-y-2">
        <div className="flex items-center gap-2 text-plum-700">
          <Cpu className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-sm font-bold">Responsible AI</h2>
        </div>
        <p className="text-xs leading-relaxed text-warm-700">
          The AI Guide runs server-side with zero content logging, uses synthetic demo prompts only, never diagnoses medical conditions or gives legal verdicts, labels every answer “AI-generated, please confirm with a professional”, and immediately routes crisis phrases in all 4 languages to <strong>7711</strong>.
        </p>
      </section>

      <section className="rounded-2xl border border-warm-200 bg-white p-4 space-y-2">
        <div className="flex items-center gap-2 text-tealcalm-700">
          <HeartHandshake className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-sm font-bold">Business Ethics Pledge</h2>
        </div>
        <p className="text-xs leading-relaxed text-warm-700">
          Free/public services always rank first. Survivors never pay a platform fee. Platform fees on optional Private Support paid sessions never apply to pro bono slots and never affect professional ranking.
        </p>
      </section>
    </div>
  );
}
