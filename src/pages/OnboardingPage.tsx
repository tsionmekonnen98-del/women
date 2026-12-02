import React, { useState } from 'react';
import { ShieldCheck, EyeOff, Lock, UserCheck, ArrowRight, SkipForward } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LANG_LIST } from '@/lib/i18n';
import { useAppState } from '@/state/appState';
import { SpeakerButton } from '@/components/SpeakerButton';

export function OnboardingPage() {
  const { t } = useTranslation();
  const {
    language,
    setLanguage,
    saveCustomUnlockSequence,
    trustedPerson,
    setTrustedPerson,
    completeOnboarding,
  } = useAppState();

  const [step, setStep] = useState(0);
  const [seq, setSeq] = useState<string[]>([]);

  const handleTapCategory = (cat: 'stews' | 'bread' | 'salads') => {
    if (seq.length < 6) setSeq((prev) => [...prev, cat]);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold">
        <span>Step {step + 1} of 6</span>
        <button
          type="button"
          data-testid="onboarding-skip-all"
          onClick={completeOnboarding}
          className="touch-target inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1 text-plum underline"
        >
          Skip all <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* 1. Language screen: 4 big buttons in own script */}
      {step === 0 && (
        <section className="rounded-3xl border border-plum/15 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">Choose Language · ቋንቋ</h1>
            <SpeakerButton
              audioKey="home_title"
              text="Choose your language. Tap any button to hear it."
            />
          </div>
          <div className="grid grid-cols-1 gap-2.5">
            {LANG_LIST.map((l) => (
              <div
                key={l.code}
                className={`flex items-center justify-between rounded-2xl border p-3 ${
                  language === l.code
                    ? 'border-plum bg-sunrise/40'
                    : 'border-plum/15 bg-cream'
                }`}
              >
                <button
                  type="button"
                  data-testid={`lang-${l.code}`}
                  onClick={() => setLanguage(l.code)}
                  className="touch-target flex-1 text-left"
                >
                  <div className="text-base font-bold">{l.nativeLabel}</div>
                  <div className="text-xs text-plum/75">
                    {l.englishLabel}
                    {l.draftNotice ? ` (${l.draftNotice})` : ''}
                  </div>
                </button>
                <SpeakerButton audioKey="home_title" text={l.nativeLabel} compact />
              </div>
            ))}
          </div>
          <button
            type="button"
            data-testid="onboarding-next"
            onClick={() => setStep(1)}
            className="touch-target flex w-full items-center justify-center gap-2 rounded-2xl bg-teal py-3.5 text-sm font-bold text-white"
          >
            Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* 2–4. Three skippable safety cards */}
      {step >= 1 && step <= 3 && (
        <section className="rounded-3xl border border-plum/15 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            {step === 2 ? (
              <EyeOff className="h-8 w-8 text-orange" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-8 w-8 text-teal" aria-hidden="true" />
            )}
            <SpeakerButton
              audioKey={`safety_card_${step}`}
              text={`${t(`safetyCards.c${step}Title`)}. ${t(`safetyCards.c${step}Body`)}`}
            />
          </div>
          <h1 className="text-xl font-bold">{t(`safetyCards.c${step}Title`)}</h1>
          <p className="text-sm leading-relaxed">{t(`safetyCards.c${step}Body`)}</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="touch-target flex-1 rounded-2xl border border-plum/25 bg-cream py-3 text-sm font-bold"
            >
              Skip
            </button>
            <button
              type="button"
              data-testid="onboarding-next"
              onClick={() => setStep(step + 1)}
              className="touch-target flex-1 rounded-2xl bg-teal py-3 text-sm font-bold text-white"
            >
              Continue
            </button>
          </div>
        </section>
      )}

      {/* 5. Choose her own unlock sequence (3 to 6 taps) */}
      {step === 4 && (
        <section className="rounded-3xl border border-plum/15 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-plum" aria-hidden="true" />
            <h1 className="text-lg font-bold">Set Your Kitchen Tap Sequence</h1>
          </div>
          <p className="text-xs">
            Choose 3 to 6 category taps on Mama&apos;s Kitchen (demo default stays Stews → Bread → Salads → Stews if skipped).
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(['stews', 'bread', 'salads'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleTapCategory(cat)}
                className="touch-target rounded-2xl border border-plum/20 bg-cream py-3 text-xs font-bold capitalize"
              >
                {cat}
              </button>
            ))}
          </div>
          <p className="rounded-xl bg-sunrise/30 p-2 text-center font-mono text-xs font-bold">
            Selected ({seq.length}/6): {seq.join(' → ') || 'Default'}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSeq([])}
              className="touch-target rounded-2xl border border-plum/20 px-4 text-xs font-bold"
            >
              Clear
            </button>
            <button
              type="button"
              data-testid="onboarding-next"
              onClick={async () => {
                if (seq.length >= 3) await saveCustomUnlockSequence(seq);
                setStep(5);
              }}
              className="touch-target flex-1 rounded-2xl bg-teal py-3 text-sm font-bold text-white"
            >
              {seq.length >= 3 ? 'Save & Continue' : 'Skip (Keep Default)'}
            </button>
          </div>
        </section>
      )}

      {/* 6. Optional trusted person */}
      {step === 5 && (
        <section className="rounded-3xl border border-plum/15 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <UserCheck className="h-6 w-6 text-teal" aria-hidden="true" />
            <h1 className="text-lg font-bold">Optional Trusted Person</h1>
          </div>
          <p className="text-xs">
            Kept in memory only for this session. Never contacted automatically.
          </p>
          <input
            type="text"
            aria-label="Trusted person nickname"
            value={trustedPerson}
            onChange={(e) => setTrustedPerson(e.target.value)}
            placeholder="First name or nickname (optional)"
            className="touch-target w-full rounded-2xl border border-plum/25 px-3 py-2.5 text-sm"
          />
          <button
            type="button"
            data-testid="finish-onboarding-btn"
            onClick={completeOnboarding}
            className="touch-target w-full rounded-2xl bg-teal py-3.5 text-sm font-bold text-white"
          >
            Enter Tesfa Home
          </button>
        </section>
      )}
    </div>
  );
}
