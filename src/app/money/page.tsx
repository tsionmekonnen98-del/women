'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Landmark,
  Wallet,
  ShieldCheck,
  MapPin,
  HeartHandshake,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  DEMO_ENAT_BRANCHES,
  ENAT_BANK_DISCLOSURE,
} from '@/lib/enat-bank-data';
import { AudioPlayerButton } from '@/components/AudioPlayerButton';

export default function MoneyAndIndependencePage() {
  const [safeFundRequested, setSafeFundRequested] = useState<string | null>(null);

  const handleSimulatedSafeFund = (need: 'lawyer' | 'counsellor') => {
    const code = `EF-${Math.random().toString(36).slice(2, 6).toUpperCase()}-SIM`;
    setSafeFundRequested(
      `SIMULATED voucher ${code} prepared for ${need}. Paid directly to the professional so nothing appears on your personal bank statement. (Proposed Enat Bank Safe Fund — services to be confirmed.)`
    );
  };

  const infoCards = [
    {
      id: 'money-abuse',
      audioKey: 'money_abuse',
      icon: AlertCircle,
      title: '1. Control of money is also abuse',
      body: 'Taking your wages, hiding money, stopping you from working, or forcing debt is economic abuse. You deserve your own safe money and choices.',
    },
    {
      id: 'own-account',
      audioKey: 'money_account',
      icon: Wallet,
      title: '2. Your own money, your own account',
      body: 'Ask Enat Bank about women’s savings options and mobile wallets (product names to be confirmed with Enat Bank). A mobile wallet may need only your mobile number and ID—confirm directly with the bank.',
    },
    {
      id: 'bank-safely',
      audioKey: 'money_safe',
      icon: ShieldCheck,
      title: '3. Bank safely',
      body: 'Prefer visiting a branch in person if your phone is checked. Ask bank staff how paper statements and SMS alerts are handled, and never share your PIN.',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-plum-200 bg-white p-4 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-plum-800">
            <Landmark className="h-5 w-5" aria-hidden="true" />
            <h1 className="text-lg font-bold">Money & Independence</h1>
          </div>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
            Proposed Partner
          </span>
        </div>
        <p
          data-testid="enat-disclosure"
          className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-xs font-medium text-amber-950"
        >
          {ENAT_BANK_DISCLOSURE}
        </p>
        <Link
          href="/get-help"
          className="touch-target flex items-center justify-center rounded-xl bg-tealcalm-600 px-3 py-2.5 text-xs font-bold text-white"
        >
          Always Free First: See Free Public & NGO Services
        </Link>
      </div>

      {/* Cards 1–3 with icon + audio */}
      {infoCards.map((card) => {
        const Icon = card.icon;
        return (
          <section
            key={card.id}
            className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-plum-800">
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <h2 className="text-sm font-bold text-warm-900">{card.title}</h2>
              </div>
              <AudioPlayerButton
                audioKey={card.audioKey}
                text={`${card.title}. ${card.body}`}
                compact
              />
            </div>
            <p className="text-xs leading-relaxed text-warm-700">{card.body}</p>
          </section>
        );
      })}

      {/* Card 4: Enat Bank branches (DEMO DATA) */}
      <section className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-2.5 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-tealcalm-700">
            <MapPin className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-sm font-bold text-warm-900">
              4. Enat Bank Branches (Proposed)
            </h2>
          </div>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
            DEMO DATA
          </span>
        </div>
        <ul className="space-y-2">
          {DEMO_ENAT_BRANCHES.map((b) => (
            <li key={b.id} className="rounded-xl bg-warm-50 p-2.5">
              <div className="font-bold text-warm-900">{b.name}</div>
              <div className="text-warm-700">
                {b.region} · {b.area}
              </div>
              <div className="text-[11px] text-plum-800">{b.note}</div>
            </li>
          ))}
        </ul>
      </section>

      {/* Card 5: Proposed Enat Bank Safe Fund (SIMULATED voucher) */}
      <section className="rounded-2xl border border-plum-200 bg-plum-50/70 p-4 shadow-sm space-y-2.5 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-plum-900">
            <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-sm font-bold">
              5. Proposed Enat Bank Safe Fund
            </h2>
          </div>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
            SIMULATED
          </span>
        </div>
        <p className="text-plum-900">
          Need support from a private lawyer or counsellor without leaving a transaction on your bank account? A Safe Fund voucher pays the professional directly (zero survivor fee).
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            data-testid="safe-fund-lawyer"
            onClick={() => handleSimulatedSafeFund('lawyer')}
            className="touch-target rounded-xl bg-plum-700 px-3 py-2.5 font-bold text-white"
          >
            Request Lawyer Voucher
          </button>
          <button
            type="button"
            onClick={() => handleSimulatedSafeFund('counsellor')}
            className="touch-target rounded-xl border border-plum-300 bg-white px-3 py-2.5 font-bold text-plum-900"
          >
            Request Counsellor Voucher
          </button>
        </div>
        {safeFundRequested && (
          <p className="flex items-start gap-1.5 rounded-xl bg-white p-2.5 font-medium text-tealcalm-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{safeFundRequested}</span>
          </p>
        )}
      </section>
    </div>
  );
}
