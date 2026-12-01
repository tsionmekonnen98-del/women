'use client';

import React from 'react';
import Link from 'next/link';
import {
  PhoneCall,
  Search,
  FileLock2,
  Clock,
  BriefcaseMedical,
  FolderSearch,
  ShieldAlert,
  Building2,
  Scale,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EMERGENCY_CONFIG } from '@/config/emergency';

export default function HomePage() {
  const { t } = useTranslation();

  const cards = [
    {
      href: '/triage',
      title: t('home.cards.helpNow'),
      desc: t('home.cards.helpNowDesc'),
      icon: PhoneCall,
      tone: 'border-red-200 bg-red-50/70 text-red-900',
      iconTone: 'text-red-700',
    },
    {
      href: '/get-help',
      title: t('home.cards.findHelp'),
      desc: t('home.cards.findHelpDesc'),
      icon: Search,
      tone: 'border-tealcalm-100 bg-tealcalm-50 text-warm-900',
      iconTone: 'text-tealcalm-700',
    },
    {
      href: '/report',
      title: t('home.cards.makeReport'),
      desc: t('home.cards.makeReportDesc'),
      icon: FileLock2,
      tone: 'border-plum-200 bg-plum-50 text-warm-900',
      iconTone: 'text-plum-700',
    },
    {
      href: '/checkin',
      title: t('home.cards.checkin'),
      desc: t('home.cards.checkinDesc'),
      icon: Clock,
      tone: 'border-warm-200 bg-white text-warm-900',
      iconTone: 'text-plum-600',
    },
    {
      href: '/private-support',
      title: t('home.cards.privateSupport'),
      desc: t('home.cards.privateSupportDesc'),
      icon: Scale,
      tone: 'border-plum-200 bg-white text-warm-900',
      iconTone: 'text-plum-700',
    },
    {
      href: '/my-plan',
      title: t('home.cards.myCase'),
      desc: t('home.cards.myCaseDesc'),
      icon: FolderSearch,
      tone: 'border-warm-200 bg-white text-warm-900',
      iconTone: 'text-tealcalm-700',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Immediate emergency strip */}
      <div className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-950">
        <div className="flex items-start gap-2">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <div className="space-y-1.5">
            <p className="font-semibold">Immediate danger? Free 24/7 Ethiopian helpline:</p>
            <div className="flex flex-wrap gap-2">
              <a
                href={EMERGENCY_CONFIG.helpline.telHref}
                className="touch-target inline-flex items-center gap-1 rounded-lg bg-red-700 px-3 py-1.5 font-bold text-white"
              >
                <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                Call {EMERGENCY_CONFIG.helpline.number}
              </a>
              <a
                href={EMERGENCY_CONFIG.police.telHref}
                className="touch-target inline-flex items-center gap-1 rounded-lg border border-red-300 bg-white px-3 py-1.5 font-semibold text-red-900"
              >
                Police {EMERGENCY_CONFIG.police.number}
              </a>
              <span className="self-center text-[10px] font-medium text-red-800">
                ({EMERGENCY_CONFIG.verifyNotice})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Trauma-informed reassurance */}
      <section className="space-y-1 px-0.5">
        <h1 className="text-xl font-bold text-warm-900">{t('home.greeting')}</h1>
        <p className="text-sm text-warm-700">{t('home.subtitle')}</p>
      </section>

      {/* Section 5A 6 Core Action Cards */}
      <section aria-label="Main actions" className="grid grid-cols-1 gap-2.5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className={`touch-target flex items-center gap-3.5 rounded-2xl border p-4 shadow-sm transition hover:shadow ${card.tone}`}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                <Icon className={`h-6 w-6 ${card.iconTone}`} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold leading-tight">{card.title}</h2>
                <p className="mt-0.5 text-xs text-warm-700">{card.desc}</p>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Footer links: Privacy Promise, Responsible Data, Partner Inbox, USSD & White-Label */}
      <section className="grid grid-cols-2 gap-2 pt-1 text-xs">
        <Link
          href="/privacy"
          className="touch-target flex items-center justify-center gap-1.5 rounded-xl border border-warm-200 bg-white px-3 py-2.5 font-medium text-warm-900 hover:bg-warm-100"
        >
          <BriefcaseMedical className="h-4 w-4 text-tealcalm-700" aria-hidden="true" />
          Privacy & Responsible Data
        </Link>
        <Link
          href="/partner"
          className="touch-target flex items-center justify-center gap-1.5 rounded-xl border border-warm-200 bg-white px-3 py-2.5 font-medium text-warm-900 hover:bg-warm-100"
        >
          <Building2 className="h-4 w-4 text-plum-700" aria-hidden="true" />
          Partner Inbox & Gap Map
        </Link>
        <Link
          href="/ussd"
          className="touch-target flex items-center justify-center gap-1.5 rounded-xl border border-warm-200 bg-white px-3 py-2.5 font-medium text-warm-900 hover:bg-warm-100"
        >
          *123# USSD Simulator
        </Link>
        <Link
          href="/white-label"
          className="touch-target flex items-center justify-center gap-1.5 rounded-xl border border-warm-200 bg-white px-3 py-2.5 font-medium text-warm-900 hover:bg-warm-100"
        >
          Campus / Workplace Demo
        </Link>
      </section>
    </div>
  );
}
