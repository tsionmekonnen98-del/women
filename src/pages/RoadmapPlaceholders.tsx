import React from 'react';
import { useAppState } from '@/state/appState';

export function RoadmapPlaceholder({
  title,
  phase,
  summary,
}: {
  title: string;
  phase: 'Phase 1' | 'Phase 2' | 'Roadmap';
  summary: string;
}) {
  const { setScreen } = useAppState();
  return (
    <section className="rounded-3xl border border-plum/20 bg-white p-5 shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-bold text-plum">{title}</h1>
        <span className="rounded-full bg-sunrise px-2.5 py-0.5 text-[10px] font-bold text-plum">
          Roadmap · {phase}
        </span>
      </div>
      <p className="text-xs leading-relaxed text-plum/85">{summary}</p>
      <button
        type="button"
        onClick={() => setScreen('home')}
        className="touch-target w-full rounded-2xl bg-teal py-3 text-sm font-bold text-white"
      >
        Back to Home
      </button>
    </section>
  );
}

export function RoadmapSlidesPage() {
  const { setScreen } = useAppState();
  const slides = [
    'Calculator & Game Skins (using Disguise interface)',
    'Toll-free Voice Phone Line (IVR) for non-readers',
    'Native Android Wrapper for covert SMS where web APIs are restricted',
    'Ethio Telecom / Safaricom Ethiopia *111# USSD short-code partnership',
    'Confirmed Enat Bank Safe Fund & advisor callback (consent-based)',
    'Ethiopian Data Hosting (Proclamation No. 1321/2024 compliance)',
    'Native-speaker audio & Deaf community sign-language video production',
    'Ethiopian-law review & independent third-party penetration test',
  ];
  return (
    <section className="rounded-3xl border border-plum/20 bg-white p-5 shadow-sm space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold">Roadmap Slide (Future Work)</h1>
        <span className="rounded-full bg-sunrise px-2.5 py-0.5 text-[10px] font-bold">
          Roadmap
        </span>
      </div>
      <ul className="list-disc pl-5 space-y-1.5">
        {slides.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => setScreen('home')}
        className="touch-target w-full rounded-2xl bg-teal py-3 text-sm font-bold text-white"
      >
        Back to Home
      </button>
    </section>
  );
}
