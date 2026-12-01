'use client';

import React from 'react';
import { Globe, Volume2, ArrowRight, CheckCircle2 } from 'lucide-react';
import i18n, { LANGUAGE_META } from '@/lib/i18n';
import { useSafeStore } from '@/lib/store';
import { playGuidedAudio } from '@/lib/audio';
import { AudioPlayerButton } from './AudioPlayerButton';

/**
 * Clear, spacious Language & Voice Setup Page
 * Shown cleanly right after 1+1= unlock (or anytime via Language controls),
 * so every woman can pick her language and turn on phone-like Voice Guidance immediately.
 */
export function LanguageSelectorPage() {
  const language = useSafeStore((s) => s.language);
  const setLanguage = useSafeStore((s) => s.setLanguage);
  const audioFirstMode = useSafeStore((s) => s.accessibility.audioFirstMode);
  const updateAccessibility = useSafeStore((s) => s.updateAccessibility);
  const completeOnboarding = useSafeStore((s) => s.completeOnboarding);

  const pickLang = (code: (typeof LANGUAGE_META)[number]['code']) => {
    setLanguage(code);
    void i18n.changeLanguage(code);
    void playGuidedAudio(`lang_welcome_${code}`, `${code} selected`, code);
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-between bg-warm-50 p-4">
      <div className="space-y-4 pt-2">
        <div className="rounded-2xl border border-plum-200 bg-white p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-plum-800">
              <Globe className="h-6 w-6" aria-hidden="true" />
              <h1 className="text-lg font-bold text-warm-900">
                Choose Your Language · ቋንቋ ይምረጡ
              </h1>
            </div>
            <AudioPlayerButton
              audioKey="home_greeting"
              text="Choose your language. Tap 1 for Amharic, 2 for Afaan Oromoo, 3 for Tigrinya, or 4 for English."
            />
          </div>
          <p className="text-xs text-warm-700">
            Tap your language below to hear it spoken. Non-English drafts are marked <em>needs native-speaker review</em>.
          </p>
        </div>

        {/* 4 big 64px+ clear language cards */}
        <div className="grid grid-cols-1 gap-2.5" role="radiogroup" aria-label="Language options">
          {LANGUAGE_META.map((lang, idx) => {
            const active = language === lang.code;
            return (
              <div
                key={lang.code}
                className={`flex items-center justify-between rounded-2xl border p-3 shadow-sm transition ${
                  active
                    ? 'border-plum-600 bg-plum-50 ring-2 ring-plum-500/30'
                    : 'border-warm-200 bg-white'
                }`}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={active}
                  data-testid={`lang-${lang.code}`}
                  onClick={() => pickLang(lang.code)}
                  className="touch-target flex flex-1 items-center gap-3 text-left"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-plum-100 font-bold text-plum-900">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="text-base font-bold text-warm-900">{lang.label}</div>
                    <div className="text-xs text-warm-700">
                      {lang.englishName}
                      {lang.reviewNotice ? ` · ${lang.reviewNotice}` : ''}
                    </div>
                  </div>
                  {active && (
                    <CheckCircle2 className="ml-auto mr-2 h-5 w-5 text-plum-700" aria-hidden="true" />
                  )}
                </button>
                <AudioPlayerButton
                  audioKey={`lang_welcome_${lang.code}`}
                  text={lang.label}
                  compact
                />
              </div>
            );
          })}
        </div>

        {/* Phone-like Voice Guide toggle */}
        <label className="touch-target flex items-center justify-between gap-3 rounded-2xl border border-tealcalm-100 bg-tealcalm-50 p-4 text-xs">
          <div className="flex items-start gap-2.5">
            <Volume2 className="mt-0.5 h-5 w-5 shrink-0 text-tealcalm-700" aria-hidden="true" />
            <div>
              <p className="font-bold text-warm-900">
                Turn on Voice Guide (For blind & non-reading users)
              </p>
              <p className="text-warm-700">
                Reads every step aloud like a phone call and lets you reply by voice.
              </p>
            </div>
          </div>
          <input
            type="checkbox"
            data-testid="lang-voice-toggle"
            checked={audioFirstMode}
            onChange={(e) =>
              updateAccessibility({
                audioFirstMode: e.target.checked,
                ttsEnabled: e.target.checked,
              })
            }
            className="h-6 w-6 shrink-0 accent-tealcalm-600"
          />
        </label>
      </div>

      <button
        type="button"
        data-testid="language-continue-btn"
        onClick={() => completeOnboarding()}
        className="touch-target mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-plum-700 px-4 py-4 text-base font-bold text-white shadow-sm hover:bg-plum-800"
      >
        <span>Continue · ቀጥል</span>
        <ArrowRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
