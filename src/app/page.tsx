'use client';

import Link from 'next/link';
import {
  ArrowRight,
  HeartHandshake,
  MapPin,
  MessageCircleHeart,
  PhoneCall,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EMERGENCY_CONFIG } from '@/config/emergency';

const actions = [
  {
    href: '/get-help',
    title: 'home.cards.findHelp',
    description: 'home.cards.findHelpDesc',
    icon: MapPin,
  },
  {
    href: '/report',
    title: 'home.cards.makeReport',
    description: 'home.cards.makeReportDesc',
    icon: MessageCircleHeart,
  },
  {
    href: '/private-support',
    title: 'home.cards.privateSupport',
    description: 'home.cards.privateSupportDesc',
    icon: HeartHandshake,
  },
] as const;

export default function HomePage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 pb-2">
      <section aria-labelledby="home-title" className="space-y-2 pt-1">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-plum-700">
          A private space
        </p>
        <h1 id="home-title" className="text-2xl font-bold leading-tight text-warm-900">
          {t('home.greeting')}
        </h1>
        <p className="max-w-sm text-sm leading-6 text-warm-700">
          {t('home.subtitle')}
        </p>
      </section>

      <section aria-label="Urgent help">
        <div className="rounded-2xl bg-plum-800 p-4 text-white shadow-sm">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10">
              <PhoneCall className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-bold">{t('home.cards.helpNow')}</h2>
              <p className="mt-1 text-sm leading-5 text-white/80">
                {t('home.cards.helpNowDesc')}
              </p>
            </div>
            <Link
              href="/triage"
              aria-label={`${t('home.cards.helpNow')}: ${t('home.cards.helpNowDesc')}`}
              className="touch-target flex shrink-0 items-center justify-center rounded-xl bg-white px-3 text-sm font-bold text-plum-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/20 pt-3">
            <span className="mr-auto text-xs text-white/80">Immediate danger?</span>
            <a
              href={EMERGENCY_CONFIG.helpline.telHref}
              className="touch-target inline-flex items-center justify-center rounded-lg bg-white px-4 text-sm font-bold text-plum-900"
            >
              Call {EMERGENCY_CONFIG.helpline.number}
            </a>
            <a
              href={EMERGENCY_CONFIG.police.telHref}
              className="touch-target inline-flex items-center justify-center rounded-lg border border-white/50 px-4 text-sm font-bold text-white"
            >
              {EMERGENCY_CONFIG.police.number}
            </a>
          </div>
          <p className="mt-2 text-[11px] leading-4 text-white/70">
            {EMERGENCY_CONFIG.verifyNotice}
          </p>
        </div>
      </section>

      <section aria-labelledby="support-title" className="space-y-3">
        <h2 id="support-title" className="text-base font-bold text-warm-900">
          Choose what feels right
        </h2>
        <div className="space-y-2">
          {actions.map(({ href, title, description, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="touch-target group flex items-center gap-3 rounded-2xl border border-warm-200 bg-white p-3 shadow-sm transition-colors hover:border-plum-300 hover:bg-plum-50/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum-700"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tealcalm-50 text-tealcalm-800">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-warm-900">{t(title)}</span>
                <span className="mt-0.5 block text-xs leading-5 text-warm-700">{t(description)}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-warm-500 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      <p className="rounded-xl bg-tealcalm-50 px-3 py-2.5 text-center text-xs leading-5 text-tealcalm-900">
        You can skip any step and leave this space at any time.
      </p>
    </div>
  );
}
