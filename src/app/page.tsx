'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  PhoneCall,
  MessageCircleHeart,
  MapPin,
  Scale,
  Landmark,
  ShieldCheck,
  BriefcaseMedical,
  Building2,
  Volume2,
  Contrast,
  Type,
  Globe,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';
import { EMERGENCY_CONFIG } from '@/config/emergency';
import { useSafeStore } from '@/lib/store';
import { playGuidedAudio } from '@/lib/audio';
import { AudioPlayerButton } from '@/components/AudioPlayerButton';

export default function HomePage() {
  const { t } = useTranslation();
  const language = useSafeStore((s) => s.language);
  const setLanguage = useSafeStore((s) => s.setLanguage);
  const accessibility = useSafeStore((s) => s.accessibility);
  const updateAccessibility = useSafeStore((s) => s.updateAccessibility);

  useEffect(() => {
    if (accessibility.audioFirstMode) {
      void playGuidedAudio(
        'home_greeting',
        `${t('home.greeting')} ${t('home.subtitle')}`,
        language
      );
    }
  }, [accessibility.audioFirstMode, language, t]);

  const tiles = [
    {
      href: '/triage',
      audioKey: 'tile_help_now',
      title: 'I need help now',
      amharic: 'አሁን እርዳታ እፈልጋለሁ',
      icon: PhoneCall,
      tone: 'border-red-200 bg-red-50/80 text-red-950',
      iconTone: 'text-red-700',
    },
    {
      href: '/report',
      audioKey: 'tile_report',
      title: 'Tell what happened',
      amharic: 'የሆነውን ንገሪን',
      icon: MessageCircleHeart,
      tone: 'border-plum-200 bg-plum-50 text-plum-950',
      iconTone: 'text-plum-700',
    },
    {
      href: '/get-help',
      audioKey: 'tile_near_me',
      title: 'Help near me',
      amharic: 'በአቅራቢያዬ ያለ እርዳታ',
      icon: MapPin,
      tone: 'border-tealcalm-100 bg-tealcalm-50 text-warm-900',
      iconTone: 'text-tealcalm-700',
    },
    {
      href: '/private-support',
      audioKey: 'tile_lawyer',
      title: 'Lawyer & counsellor',
      amharic: 'ጠበቃና አማካሪ',
      icon: Scale,
      tone: 'border-plum-200 bg-white text-warm-900',
      iconTone: 'text-plum-700',
    },
    {
      href: '/money',
      audioKey: 'tile_money',
      title: 'Money & independence',
      amharic: 'ገንዘብና ነፃነት (Enat Bank)',
      icon: Landmark,
      tone: 'border-amber-200 bg-amber-50/70 text-warm-900',
      iconTone: 'text-amber-800',
    },
    {
      href: '/checkin',
      audioKey: 'tile_checkin',
      title: 'Check-in "I’m safe"',
      amharic: 'ደህና ነኝ',
      icon: ShieldCheck,
      tone: 'border-tealcalm-100 bg-white text-warm-900',
      iconTone: 'text-tealcalm-700',
    },
  ];

  const cycleLanguage = () => {
    const order = ['en', 'am', 'om', 'ti'] as const;
    const next = order[(order.indexOf(language) + 1) % order.length];
    setLanguage(next);
    void i18n.changeLanguage(next);
  };

  const cycleFontSize = () => {
    const order = ['normal', 'large', 'xlarge'] as const;
    const next = order[(order.indexOf(accessibility.fontScale) + 1) % order.length];
    updateAccessibility({ fontScale: next });
  };

  return (
    <div className="space-y-3.5">
      {/* Immediate emergency bar */}
      <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-950">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold">Danger? Call now ({EMERGENCY_CONFIG.verifyNotice})</span>
          <div className="flex gap-1.5">
            <a
              href={EMERGENCY_CONFIG.helpline.telHref}
              className="touch-target inline-flex items-center gap-1 rounded-xl bg-red-700 px-3 py-2 font-bold text-white"
            >
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              7711
            </a>
            <a
              href={EMERGENCY_CONFIG.police.telHref}
              className="touch-target inline-flex items-center rounded-xl border border-red-300 bg-white px-3 py-2 font-bold text-red-900"
            >
              991
            </a>
          </div>
        </div>
      </div>

      {/* Greeting + Audio-first strip */}
      <section className="flex items-center justify-between gap-2 px-0.5">
        <div>
          <h1 className="text-lg font-bold text-warm-900">{t('home.greeting')}</h1>
          <p className="text-xs text-warm-700">{t('home.subtitle')}</p>
        </div>
        <AudioPlayerButton
          audioKey="home_greeting"
          text={`${t('home.greeting')} ${t('home.subtitle')}`}
        />
      </section>

      {/* Section 4.2: 6 Big Picture Tiles in 2 Columns (Icon + Short Word + Speaker) */}
      <section
        aria-label="Main actions"
        className="grid grid-cols-2 gap-2.5"
      >
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <div
              key={tile.href}
              className={`flex flex-col justify-between rounded-2xl border p-3 shadow-sm ${tile.tone}`}
            >
              <Link href={tile.href} className="touch-target block space-y-2">
                <div className="flex items-start justify-between gap-1">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-sm">
                    <Icon className={`h-6 w-6 ${tile.iconTone}`} aria-hidden="true" />
                  </div>
                  <AudioPlayerButton
                    audioKey={tile.audioKey}
                    text={`${tile.title}. ${tile.amharic}`}
                    compact
                  />
                </div>
                <div>
                  <h2 className="text-sm font-bold leading-snug">{tile.title}</h2>
                  <p className="mt-0.5 text-[11px] text-warm-700">{tile.amharic}</p>
                </div>
              </Link>
            </div>
          );
        })}
      </section>

      {/* Quick Accessibility Bottom Strip (Listen, Language, Bigger text, High contrast) */}
      <section
        aria-label="Quick accessibility controls"
        className="grid grid-cols-4 gap-1.5 text-[11px]"
      >
        <button
          type="button"
          onClick={() =>
            updateAccessibility({ audioFirstMode: !accessibility.audioFirstMode })
          }
          className={`touch-target flex flex-col items-center justify-center rounded-xl border p-1.5 font-semibold ${
            accessibility.audioFirstMode
              ? 'border-plum-600 bg-plum-50 text-plum-900'
              : 'border-warm-200 bg-white text-warm-800'
          }`}
        >
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          <span>Listen</span>
        </button>
        <button
          type="button"
          onClick={cycleLanguage}
          className="touch-target flex flex-col items-center justify-center rounded-xl border border-warm-200 bg-white p-1.5 font-semibold text-warm-800"
        >
          <Globe className="h-4 w-4" aria-hidden="true" />
          <span>{language.toUpperCase()}</span>
        </button>
        <button
          type="button"
          onClick={cycleFontSize}
          className="touch-target flex flex-col items-center justify-center rounded-xl border border-warm-200 bg-white p-1.5 font-semibold text-warm-800"
        >
          <Type className="h-4 w-4" aria-hidden="true" />
          <span>Text {accessibility.fontScale === 'normal' ? 'M' : accessibility.fontScale === 'large' ? 'L' : 'XL'}</span>
        </button>
        <button
          type="button"
          onClick={() =>
            updateAccessibility({ highContrast: !accessibility.highContrast })
          }
          className={`touch-target flex flex-col items-center justify-center rounded-xl border p-1.5 font-semibold ${
            accessibility.highContrast
              ? 'border-black bg-black text-white'
              : 'border-warm-200 bg-white text-warm-800'
          }`}
        >
          <Contrast className="h-4 w-4" aria-hidden="true" />
          <span>Contrast</span>
        </button>
      </section>

      {/* Secondary demo portals */}
      <section className="grid grid-cols-2 gap-2 text-xs">
        <Link
          href="/privacy"
          className="touch-target flex items-center justify-center gap-1.5 rounded-xl border border-warm-200 bg-white px-3 py-2 font-medium text-warm-900"
        >
          <BriefcaseMedical className="h-4 w-4 text-tealcalm-700" aria-hidden="true" />
          Privacy & Honesty
        </Link>
        <Link
          href="/partner"
          className="touch-target flex items-center justify-center gap-1.5 rounded-xl border border-warm-200 bg-white px-3 py-2 font-medium text-warm-900"
        >
          <Building2 className="h-4 w-4 text-plum-700" aria-hidden="true" />
          Partner Inbox & Outbox
        </Link>
        <Link
          href="/ussd"
          className="touch-target flex items-center justify-center rounded-xl border border-warm-200 bg-white px-3 py-2 font-medium text-warm-900"
        >
          *123# USSD Simulator
        </Link>
        <Link
          href="/my-plan"
          className="touch-target flex items-center justify-center rounded-xl border border-warm-200 bg-white px-3 py-2 font-medium text-warm-900"
        >
          My Case, Plan & Wellbeing
        </Link>
      </section>
    </div>
  );
}
