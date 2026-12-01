'use client';

import React, { useState } from 'react';
import {
  Globe,
  ShieldCheck,
  EyeOff,
  Lock,
  UserCheck,
  AlertTriangle,
  Fingerprint,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n, { LANGUAGE_META } from '@/lib/i18n';
import { useSafeStore } from '@/lib/store';
import { generateSaltB64, hashPin } from '@/lib/crypto';
import { TtsButton } from './TtsButton';

export function OnboardingFlow() {
  const { t } = useTranslation();
  const language = useSafeStore((s) => s.language);
  const setLanguage = useSafeStore((s) => s.setLanguage);
  const setPins = useSafeStore((s) => s.setPins);
  const setBiometricOptIn = useSafeStore((s) => s.setBiometricOptIn);
  const setTrustedContact = useSafeStore((s) => s.setTrustedContact);
  const completeOnboarding = useSafeStore((s) => s.completeOnboarding);

  const [step, setStep] = useState<number>(0);
  const [pin, setPin] = useState('');
  const [duressPin, setDuressPin] = useState('');
  const [bioOpt, setBioOpt] = useState(false);
  const [pinErr, setPinErr] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const selectLanguage = (code: (typeof LANGUAGE_META)[number]['code']) => {
    setLanguage(code);
    void i18n.changeLanguage(code);
  };

  const handleSavePins = async () => {
    setPinErr('');
    if (!/^\d{4,6}$/.test(pin.trim())) {
      setPinErr('Enter a 4 to 6 digit secret PIN.');
      return;
    }
    if (duressPin.trim() && !/^\d{4,6}$/.test(duressPin.trim())) {
      setPinErr('Duress PIN must be 4 to 6 digits (or leave blank).');
      return;
    }
    if (duressPin.trim() && duressPin.trim() === pin.trim()) {
      setPinErr('Duress PIN must be different from your secret PIN.');
      return;
    }
    const salt = generateSaltB64();
    const primaryHash = await hashPin(pin.trim(), salt);
    const duressHash = duressPin.trim()
      ? await hashPin(duressPin.trim(), salt)
      : null;
    setPins(primaryHash, salt, duressHash);
    setBiometricOptIn(bioOpt);
    setStep(5);
  };

  const finishOnboarding = (saveContact: boolean) => {
    if (saveContact && contactName.trim() && contactPhone.trim()) {
      setTrustedContact({
        name: contactName.trim(),
        phone: contactPhone.trim(),
      });
    }
    completeOnboarding();
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-between bg-warm-50 p-4">
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between text-xs text-warm-700">
          <span>Step {step + 1} of 6</span>
          <button
            type="button"
            onClick={() => completeOnboarding()}
            className="touch-target rounded-lg px-3 py-1 font-medium text-plum-700 underline"
          >
            {t('onboarding.skip')} all
          </button>
        </div>

        {/* Step 0: Language with big icons + audio */}
        {step === 0 && (
          <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="h-6 w-6 text-plum-600" aria-hidden="true" />
                <h1 className="text-lg font-bold text-warm-900">
                  {t('onboarding.chooseLanguage')}
                </h1>
              </div>
              <TtsButton
                text={t('onboarding.chooseLanguage')}
                label={t('onboarding.listen')}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {LANGUAGE_META.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  data-testid={`lang-${lang.code}`}
                  onClick={() => selectLanguage(lang.code)}
                  className={`touch-target flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
                    language === lang.code
                      ? 'border-plum-600 bg-plum-50 ring-2 ring-plum-500/30'
                      : 'border-warm-200 bg-warm-50 hover:bg-warm-100'
                  }`}
                >
                  <span className="text-base font-bold text-warm-900">
                    {lang.label}
                  </span>
                  <span className="text-xs text-warm-700">{lang.englishName}</span>
                  {lang.reviewNotice && (
                    <span className="mt-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-900">
                      {lang.reviewNotice}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {t('app.machineDraftNote') && (
              <p className="rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900">
                {t('app.machineDraftNote')}
              </p>
            )}

            <button
              type="button"
              data-testid="onboarding-next"
              onClick={() => setStep(1)}
              className="touch-target w-full rounded-xl bg-plum-700 px-4 py-3 text-sm font-semibold text-white hover:bg-plum-800"
            >
              {t('onboarding.next')}
            </button>
          </section>
        )}

        {/* Step 1: Safety Card 1 */}
        {step === 1 && (
          <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <ShieldCheck className="h-8 w-8 text-tealcalm-600" aria-hidden="true" />
              <TtsButton
                text={`${t('onboarding.card1Title')}. ${t('onboarding.card1Body')}`}
                label={t('onboarding.listen')}
              />
            </div>
            <h1 className="text-xl font-bold text-warm-900">
              {t('onboarding.card1Title')}
            </h1>
            <p className="text-sm leading-relaxed text-warm-700">
              {t('onboarding.card1Body')}
            </p>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="touch-target flex-1 rounded-xl border border-warm-300 px-4 py-3 text-sm font-medium text-warm-900"
              >
                {t('onboarding.skip')}
              </button>
              <button
                type="button"
                data-testid="onboarding-next"
                onClick={() => setStep(2)}
                className="touch-target flex-1 rounded-xl bg-plum-700 px-4 py-3 text-sm font-semibold text-white"
              >
                {t('onboarding.next')}
              </button>
            </div>
          </section>
        )}

        {/* Step 2: Safety Card 2 — Honest Limits */}
        {step === 2 && (
          <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <EyeOff className="h-8 w-8 text-amber-700" aria-hidden="true" />
              <TtsButton
                text={`${t('onboarding.card2Title')}. ${t('onboarding.card2Body')}`}
                label={t('onboarding.listen')}
              />
            </div>
            <h1 className="text-xl font-bold text-warm-900">
              {t('onboarding.card2Title')}
            </h1>
            <p className="text-sm leading-relaxed text-warm-700">
              {t('onboarding.card2Body')}
            </p>
            <div className="rounded-xl bg-plum-50 p-3 text-xs text-plum-900">
              Tip: Use a Private / Incognito browser window whenever possible so browser history is not saved.
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="touch-target flex-1 rounded-xl border border-warm-300 px-4 py-3 text-sm font-medium text-warm-900"
              >
                {t('onboarding.skip')}
              </button>
              <button
                type="button"
                data-testid="onboarding-next"
                onClick={() => setStep(3)}
                className="touch-target flex-1 rounded-xl bg-plum-700 px-4 py-3 text-sm font-semibold text-white"
              >
                {t('onboarding.next')}
              </button>
            </div>
          </section>
        )}

        {/* Step 3: Safety Card 3 */}
        {step === 3 && (
          <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <ShieldCheck className="h-8 w-8 text-plum-600" aria-hidden="true" />
              <TtsButton
                text={`${t('onboarding.card3Title')}. ${t('onboarding.card3Body')}`}
                label={t('onboarding.listen')}
              />
            </div>
            <h1 className="text-xl font-bold text-warm-900">
              {t('onboarding.card3Title')}
            </h1>
            <p className="text-sm leading-relaxed text-warm-700">
              {t('onboarding.card3Body')}
            </p>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="touch-target flex-1 rounded-xl border border-warm-300 px-4 py-3 text-sm font-medium text-warm-900"
              >
                {t('onboarding.skip')}
              </button>
              <button
                type="button"
                data-testid="onboarding-next"
                onClick={() => setStep(4)}
                className="touch-target flex-1 rounded-xl bg-plum-700 px-4 py-3 text-sm font-semibold text-white"
              >
                {t('onboarding.next')}
              </button>
            </div>
          </section>
        )}

        {/* Step 4: Secret PIN + Optional Duress PIN + Biometric Warning */}
        {step === 4 && (
          <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Lock className="h-6 w-6 text-plum-600" aria-hidden="true" />
              <h1 className="text-lg font-bold text-warm-900">
                {t('onboarding.pinTitle')}
              </h1>
            </div>
            <p className="text-xs leading-relaxed text-warm-700">
              {t('onboarding.pinBody')}
            </p>

            <div className="space-y-3">
              <div>
                <label htmlFor="setup-pin" className="block text-sm font-medium text-warm-900">
                  Secret PIN (4–6 digits)
                </label>
                <input
                  id="setup-pin"
                  data-testid="setup-pin-input"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="e.g. 2468"
                  className="mt-1 w-full rounded-xl border border-warm-300 px-3 py-2.5 text-base"
                />
              </div>

              <div>
                <label htmlFor="setup-duress-pin" className="block text-sm font-medium text-warm-900">
                  Optional Duress PIN (opens decoy notes)
                </label>
                <input
                  id="setup-duress-pin"
                  data-testid="setup-duress-input"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={duressPin}
                  onChange={(e) => setDuressPin(e.target.value)}
                  placeholder="Optional, e.g. 9999"
                  className="mt-1 w-full rounded-xl border border-warm-300 px-3 py-2.5 text-base"
                />
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                <input
                  type="checkbox"
                  checked={bioOpt}
                  onChange={(e) => setBioOpt(e.target.checked)}
                  className="mt-0.5 h-5 w-5 accent-plum-700"
                />
                <span>
                  <strong className="flex items-center gap-1">
                    <Fingerprint className="h-3.5 w-3.5" aria-hidden="true" />
                    Enable optional biometric unlock
                  </strong>
                  <span className="mt-0.5 flex items-start gap-1 text-[11px]">
                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                    Warning: Biometrics can be forced if someone holds your phone, and cannot activate your duress decoy. PIN remains default.
                  </span>
                </span>
              </label>
            </div>

            {pinErr && (
              <p role="alert" className="text-xs font-semibold text-red-700">
                {pinErr}
              </p>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(5)}
                className="touch-target flex-1 rounded-xl border border-warm-300 px-4 py-3 text-sm font-medium text-warm-900"
              >
                {t('onboarding.skip')}
              </button>
              <button
                type="button"
                data-testid="save-pins-btn"
                onClick={() => void handleSavePins()}
                className="touch-target flex-1 rounded-xl bg-plum-700 px-4 py-3 text-sm font-semibold text-white"
              >
                Save PIN
              </button>
            </div>
          </section>
        )}

        {/* Step 5: Optional Trusted Contact */}
        {step === 5 && (
          <section className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <UserCheck className="h-6 w-6 text-tealcalm-600" aria-hidden="true" />
              <h1 className="text-lg font-bold text-warm-900">
                Optional Trusted Contact
              </h1>
            </div>
            <p className="text-xs leading-relaxed text-warm-700">
              Stays only in memory during this session unless you opt into encrypted storage. Never contacted automatically.
            </p>

            <div className="space-y-3">
              <div>
                <label htmlFor="tc-name" className="block text-sm font-medium text-warm-900">
                  First name or nickname
                </label>
                <input
                  id="tc-name"
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="e.g. Sister Selam"
                  className="mt-1 w-full rounded-xl border border-warm-300 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="tc-phone" className="block text-sm font-medium text-warm-900">
                  Phone number (optional)
                </label>
                <input
                  id="tc-phone"
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+251 9..."
                  className="mt-1 w-full rounded-xl border border-warm-300 px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => finishOnboarding(false)}
                className="touch-target flex-1 rounded-xl border border-warm-300 px-4 py-3 text-sm font-medium text-warm-900"
              >
                {t('onboarding.skip')}
              </button>
              <button
                type="button"
                data-testid="finish-onboarding-btn"
                onClick={() => finishOnboarding(true)}
                className="touch-target flex-1 rounded-xl bg-tealcalm-600 px-4 py-3 text-sm font-semibold text-white"
              >
                Enter Safe Space
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
