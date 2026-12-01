'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PhoneCall, AlertTriangle, ArrowRight, SkipForward } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EMERGENCY_CONFIG } from '@/config/emergency';
import { ETHIOPIA_REGIONS } from '@/lib/directory-data';
import { TtsButton } from '@/components/TtsButton';
import { AiGuidePanel } from '@/components/AiGuidePanel';

export default function TriagePage() {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<{
    inDanger?: string;
    within72h?: string;
    isMinor?: string;
    supportNeed?: string;
    region: string;
  }>({ region: 'Addis Ababa' });

  const questions = [
    {
      id: 'inDanger',
      prompt: 'Are you in a safe place right now?',
      options: [
        { value: 'no', label: 'No, I am in danger right now' },
        { value: 'unsure', label: 'I am not sure' },
        { value: 'yes', label: 'Yes, I am safe for now' },
      ],
    },
    {
      id: 'within72h',
      prompt: 'Did something happen in the last 72 hours where urgent medical care could help?',
      options: [
        { value: 'yes', label: 'Yes (within 72 hours)' },
        { value: 'no', label: 'No, or earlier than 72 hours' },
        { value: 'unsure', label: 'Not sure' },
      ],
    },
    {
      id: 'isMinor',
      prompt: 'Are you under 18 years old?',
      options: [
        { value: 'yes', label: 'Yes, under 18' },
        { value: 'no', label: '18 or older' },
        { value: 'skip', label: 'Prefer not to say' },
      ],
    },
    {
      id: 'supportNeed',
      prompt: 'What kind of help feels most useful right now?',
      options: [
        { value: 'medical', label: 'Medical care (One Stop Centre)' },
        { value: 'shelter', label: 'Safe shelter or emergency stay' },
        { value: 'legal', label: 'Free legal information or lawyer' },
        { value: 'psychosocial', label: 'Counselling or emotional support' },
      ],
    },
  ];

  const handleSelect = (field: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [field]: value }));
    setStep((s) => s + 1);
  };

  return (
    <div className="space-y-4">
      {/* Persistent Immediate Danger Banner */}
      <div className="rounded-2xl border border-red-300 bg-red-50 p-3.5 text-xs text-red-950">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <div className="space-y-2">
            <p className="font-semibold">{t('triage.immediateDanger')}</p>
            <p className="text-[11px] font-medium">
              Honest note: This app does not call anyone for you—tapping opens your phone dialer.
            </p>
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
                Call {EMERGENCY_CONFIG.police.number}
              </a>
              <Link
                href="/get-help"
                className="touch-target inline-flex items-center rounded-lg border border-red-300 bg-white px-3 py-1.5 font-semibold text-red-900"
              >
                Nearest help
              </Link>
              <span className="self-center text-[10px] font-medium text-red-800">
                {EMERGENCY_CONFIG.verifyNotice}
              </span>
            </div>
          </div>
        </div>
      </div>

      {step < 4 ? (
        <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between text-xs text-warm-700">
            <span>Question {step + 1} of 5</span>
            <TtsButton text={questions[step].prompt} />
          </div>

          <h1 className="text-lg font-bold text-warm-900">
            {questions[step].prompt}
          </h1>

          <div className="space-y-2.5">
            {questions[step].options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                data-testid={`triage-opt-${opt.value}`}
                onClick={() => handleSelect(questions[step].id, opt.value)}
                className="touch-target flex w-full items-center justify-between rounded-xl border border-warm-200 bg-warm-50 px-4 py-3 text-left text-sm font-medium text-warm-900 hover:border-plum-500 hover:bg-plum-50"
              >
                <span>{opt.label}</span>
                <ArrowRight className="h-4 w-4 text-plum-600" aria-hidden="true" />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className="touch-target inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-warm-200 px-4 py-2.5 text-xs font-medium text-warm-700 hover:bg-warm-100"
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
            {t('triage.skipQuestion')}
          </button>
        </section>
      ) : step === 4 ? (
        <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between text-xs text-warm-700">
            <span>Question 5 of 5</span>
            <TtsButton text="Which region are you in right now? Optional." />
          </div>
          <h1 className="text-lg font-bold text-warm-900">
            Which region are you in? (Optional)
          </h1>
          <p className="text-xs text-warm-700">
            Chosen manually so we never ask for GPS unless you want to share it.
          </p>
          <select
            aria-label="Select region"
            value={answers.region}
            onChange={(e) =>
              setAnswers((prev) => ({ ...prev, region: e.target.value }))
            }
            className="touch-target w-full rounded-xl border border-warm-300 bg-white px-3 py-2.5 text-sm"
          >
            {ETHIOPIA_REGIONS.map((reg) => (
              <option key={reg} value={reg}>
                {reg}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(5)}
              className="touch-target flex-1 rounded-xl border border-warm-300 px-4 py-3 text-sm font-medium"
            >
              Skip
            </button>
            <button
              type="button"
              data-testid="triage-finish-btn"
              onClick={() => setStep(5)}
              className="touch-target flex-1 rounded-xl bg-plum-700 px-4 py-3 text-sm font-semibold text-white"
            >
              See Options
            </button>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm space-y-4">
          <h1 className="text-lg font-bold text-warm-900">Your Next Safe Steps</h1>

          {answers.within72h === 'yes' && (
            <div className="rounded-xl border border-tealcalm-500/40 bg-tealcalm-50 p-3 text-xs text-tealcalm-700">
              <strong>72-hour window note:</strong> Free One Stop Centres and public hospitals provide confidential time-sensitive medical care (PEP, emergency contraception, documentation). No diagnosis is made here.
            </div>
          )}

          {answers.isMinor === 'yes' && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
              <strong>Child & Youth Support (&lt;18):</strong> We prioritise child-protection desks in the directory and collect minimum details. Note: mandatory reporting rules may apply (Ethiopian-law review pending).
            </div>
          )}

          <div className="space-y-2.5">
            <Link
              href={`/get-help?region=${encodeURIComponent(answers.region)}${
                answers.supportNeed ? `&service=${answers.supportNeed}` : ''
              }${answers.isMinor === 'yes' ? '&minor=1' : ''}`}
              className="touch-target flex items-center justify-between rounded-xl bg-tealcalm-600 px-4 py-3.5 text-sm font-semibold text-white"
            >
              <span>Browse Free Services Near {answers.region}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href={`/report${answers.isMinor === 'yes' ? '?minor=1' : ''}`}
              className="touch-target flex items-center justify-between rounded-xl border border-plum-300 bg-plum-50 px-4 py-3.5 text-sm font-semibold text-plum-900"
            >
              <span>Make a Confidential Encrypted Report</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setStep(0)}
              className="touch-target w-full rounded-xl border border-warm-200 px-4 py-2.5 text-xs text-warm-700"
            >
              Start triage again
            </button>
          </div>
        </section>
      )}

      <AiGuidePanel />
    </div>
  );
}
