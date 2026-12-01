'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  HandHeart,
  HeartPulse,
  Home,
  Landmark,
  MessageSquareWarning,
  PhoneCall,
  Scale,
  ShieldAlert,
  Smartphone,
  SkipForward,
  UserCheck,
} from 'lucide-react';
import {
  DEMO_DIRECTORY_SERVICES,
  ETHIOPIA_REGIONS,
  type ServiceCategory,
} from '@/lib/directory-data';
import {
  deriveCaseKeys,
  encryptJson,
  generateCaseCode,
  generateDemoRsaKeyPair,
  hybridEncryptPacket,
} from '@/lib/crypto';
import { EMERGENCY_CONFIG } from '@/config/emergency';
import { useSafeStore } from '@/lib/store';
import { AudioPlayerButton } from '@/components/AudioPlayerButton';
import { NumberPad } from '@/components/NumberPad';

const INCIDENT_ICONS = [
  { code: 'physical' as const, label: 'Hurt body', am: 'አካላዊ ጥቃት', icon: ShieldAlert },
  { code: 'sexual' as const, label: 'Forced sex', am: 'ወሲባዊ ጥቃት', icon: HeartPulse },
  { code: 'emotional' as const, label: 'Threats / words', am: 'ዛቻ / ስድብ', icon: MessageSquareWarning },
  { code: 'economic' as const, label: 'Money control', am: 'የገንዘብ ቁጥጥር', icon: Landmark },
  { code: 'online' as const, label: 'Online harm', am: 'በኢንተርኔት', icon: Smartphone },
  { code: 'other' as const, label: 'Other', am: 'ሌላ', icon: HandHeart },
];

const SUPPORT_OPTIONS: {
  id: ServiceCategory | 'money' | 'info';
  label: string;
  icon: typeof HeartPulse;
}[] = [
  { id: 'medical', label: 'Medical care', icon: HeartPulse },
  { id: 'psychosocial', label: 'Counselling', icon: UserCheck },
  { id: 'legal', label: 'Free legal help', icon: Scale },
  { id: 'shelter', label: 'Safe place / shelter', icon: Home },
  { id: 'money', label: 'Money help', icon: Landmark },
  { id: 'info', label: 'Just information', icon: HandHeart },
];

/**
 * Tap-Only Confidential Report Wizard (Section 4.3 & 4.4):
 * - Zero typing required: icons + multi-select + big number pad
 * - One question per screen, progress dots, every step skippable
 * - Client-side AES-256-GCM encryption; no perpetrator identifiers, no narrative required
 */
export default function TapOnlyReportPage() {
  const language = useSafeStore((s) => s.language);
  const retentionDays = useSafeStore((s) => s.retentionDays);
  const addSessionCase = useSafeStore((s) => s.addSessionCase);
  const addConsentEntry = useSafeStore((s) => s.addConsentEntry);

  const [step, setStep] = useState(0); // 0..6 (7 steps incl. PIN pad)
  const [selectedIncidents, setSelectedIncidents] = useState<
    ('physical' | 'sexual' | 'emotional' | 'economic' | 'online' | 'other')[]
  >([]);
  const [whenBand, setWhenBand] = useState<'today' | 'week' | 'longer' | 'skip'>('today');
  const [safeNow, setSafeNow] = useState<'yes' | 'no' | 'unsure' | null>(null);
  const [wantedHelp, setWantedHelp] = useState<string[]>(['medical']);
  const [region, setRegion] = useState<string>('Addis Ababa');
  const [contactPref, setContactPref] = useState<'check_back' | 'call' | 'sms'>('check_back');
  const [isMinor, setIsMinor] = useState(false);
  const [userPin, setUserPin] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{
    caseCode: string;
    pin: string;
    referralCount: number;
  } | null>(null);

  const toggleIncident = (code: (typeof INCIDENT_ICONS)[number]['code']) => {
    setSelectedIncidents((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const toggleWantedHelp = (id: string) => {
    setWantedHelp((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    if (userPin.length < 4) return;
    setSubmitting(true);
    try {
      const caseCode = generateCaseCode();
      const { verifierHash, aesKey, saltB64 } = await deriveCaseKeys(
        caseCode,
        userPin
      );
      const primaryIncident = selectedIncidents[0] ?? 'other';

      const encrypted = await encryptJson(aesKey, {
        incidents: selectedIncidents.length ? selectedIncidents : ['other'],
        whenBand,
        safeNow,
        contactPref,
        isMinor,
        createdAt: new Date().toISOString(),
      });

      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verifierHash,
          ciphertext: encrypted.ciphertext,
          iv: encrypted.iv,
          salt: saltB64,
          incidentCode: primaryIncident,
          setting: 'unspecified',
          relationshipCategory: 'unknown',
          timeBand: whenBand === 'today' ? 'evening' : 'unknown',
          region,
          isMinor,
          retentionDays,
        }),
      });
      if (!res.ok) throw new Error('Could not save report');
      const saved = (await res.json()) as { id: string };

      const serviceCats = wantedHelp.filter((w): w is ServiceCategory =>
        ['medical', 'psychosocial', 'legal', 'shelter', 'child_protection'].includes(w)
      );
      const finalCats = isMinor
        ? Array.from(new Set<ServiceCategory>([...serviceCats, 'child_protection']))
        : serviceCats;

      let referralCount = 0;
      for (const svc of finalCats) {
        const partner =
          DEMO_DIRECTORY_SERVICES.find(
            (p) => p.isFree && p.serviceTypes.includes(svc)
          ) || DEMO_DIRECTORY_SERVICES[0];
        const kp = await generateDemoRsaKeyPair();
        const hybrid = await hybridEncryptPacket(kp.publicKeyJwk, {
          serviceType: svc,
          region,
          language,
          contactPreference: contactPref,
          urgency: safeNow === 'no' ? 'Immediate' : 'Standard',
        });

        const refRes = await fetch('/api/referrals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            reportId: saved.id,
            verifierHash,
            partnerId: partner.id,
            partnerName: partner.name,
            serviceType: svc,
            encryptedPacket: hybrid.encryptedPacket,
            wrappedKey: hybrid.wrappedKey,
            iv: hybrid.iv,
            demoSummary: {
              serviceType: svc,
              region,
              language,
              contactPreference: contactPref,
              urgency: safeNow === 'no' ? 'Immediate' : 'Standard',
            },
          }),
        });
        if (refRes.ok) {
          referralCount++;
          addConsentEntry({
            id: `consent-${Date.now()}-${svc}`,
            scope: `Tap-only referral (${svc})`,
            recipientName: partner.name,
            grantedAt: new Date().toISOString(),
            retentionDays,
          });
        }
      }

      addSessionCase({
        caseCode,
        verifierHash,
        saltB64,
        incidentCode: primaryIncident,
        region,
        isMinor,
        status: 'submitted',
        createdAt: new Date().toISOString(),
        retentionDays,
        selectedServices: finalCats,
      });

      setReceipt({ caseCode, pin: userPin, referralCount });
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <section className="rounded-2xl border border-tealcalm-500/40 bg-white p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-tealcalm-700">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            <h1 className="text-lg font-bold">Saved Safely</h1>
          </div>
          <AudioPlayerButton
            text={`Your case code is ${receipt.caseCode.split('').join(' ')}. We do not store this on your phone.`}
          />
        </div>

        <div className="rounded-2xl bg-plum-50 p-4 text-center space-y-2">
          <p className="text-xs font-semibold text-plum-800">YOUR CASE CODE</p>
          <p
            data-testid="receipt-case-code"
            className="font-mono text-2xl font-bold text-plum-900"
          >
            {receipt.caseCode}
          </p>
          <p className="text-xs text-plum-800">
            PIN: <strong>{receipt.pin}</strong> · Consented referrals (SIMULATED):{' '}
            <strong>{receipt.referralCount}</strong>
          </p>
        </div>

        <p className="rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-950">
          We do not store this code on your phone. Write it down safely or remember it to check status later.
        </p>

        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/my-plan"
            className="touch-target flex items-center justify-center rounded-xl bg-plum-700 px-3 py-3 text-xs font-bold text-white"
          >
            Check Status
          </Link>
          <Link
            href="/get-help"
            className="touch-target flex items-center justify-center rounded-xl border border-warm-300 px-3 py-3 text-xs font-semibold"
          >
            Help Near Me
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      {/* Progress dots + Back */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="touch-target inline-flex items-center gap-1 rounded-xl border border-warm-200 bg-white px-3 text-xs font-semibold disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>

        <div className="flex gap-1.5" aria-label={`Step ${step + 1} of 7`}>
          {Array.from({ length: 7 }).map((_, i) => (
            <span
              key={i}
              className={`h-2.5 w-2.5 rounded-full ${
                i === step
                  ? 'bg-plum-700 w-5'
                  : i < step
                  ? 'bg-tealcalm-600'
                  : 'bg-warm-300'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setStep((s) => Math.min(6, s + 1))}
          disabled={step === 6}
          className="touch-target inline-flex items-center gap-1 rounded-xl border border-warm-200 bg-white px-3 text-xs font-semibold disabled:opacity-40"
        >
          Skip
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Step 0: What happened (icons multi-select, NO typing) */}
      {step === 0 && (
        <section className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">What happened?</h1>
            <AudioPlayerButton
              audioKey="report_q1"
              text="What happened? Tap one or more pictures, or skip."
            />
          </div>
          <p className="text-xs text-warm-700">Tap any that fit (no typing needed):</p>
          <div className="grid grid-cols-2 gap-2.5">
            {INCIDENT_ICONS.map((item) => {
              const Icon = item.icon;
              const active = selectedIncidents.includes(item.code);
              return (
                <button
                  key={item.code}
                  type="button"
                  data-testid={`incident-tile-${item.code}`}
                  onClick={() => toggleIncident(item.code)}
                  className={`touch-target flex flex-col items-start gap-1 rounded-2xl border p-3.5 text-left ${
                    active
                      ? 'border-plum-600 bg-plum-50 ring-2 ring-plum-500/30'
                      : 'border-warm-200 bg-warm-50'
                  }`}
                >
                  <Icon className="h-6 w-6 text-plum-700" aria-hidden="true" />
                  <span className="text-sm font-bold">{item.label}</span>
                  <span className="text-[11px] text-warm-700">{item.am}</span>
                </button>
              );
            })}
          </div>
          <label className="flex items-center justify-between rounded-xl bg-amber-50 p-3 text-xs font-semibold text-amber-950">
            <span>I am under 18 years old</span>
            <input
              type="checkbox"
              checked={isMinor}
              onChange={(e) => setIsMinor(e.target.checked)}
              className="h-5 w-5 accent-plum-700"
            />
          </label>
          <button
            type="button"
            data-testid="report-next-btn"
            onClick={() => setStep(1)}
            className="touch-target w-full rounded-xl bg-plum-700 py-3 text-sm font-bold text-white"
          >
            Next
          </button>
        </section>
      )}

      {/* Step 1: When */}
      {step === 1 && (
        <section className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">When did this happen?</h1>
            <AudioPlayerButton
              audioKey="report_q2"
              text="When did this happen? Today, this week, or earlier?"
            />
          </div>
          {(
            [
              ['today', 'Today (within 72h medical window)'],
              ['week', 'This week'],
              ['longer', 'Longer ago'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              data-testid={`when-${val}`}
              onClick={() => {
                setWhenBand(val);
                setStep(2);
              }}
              className="touch-target flex w-full items-center justify-between rounded-2xl border border-warm-200 bg-warm-50 px-4 py-3.5 text-left text-sm font-bold"
            >
              <span>{label}</span>
            </button>
          ))}
        </section>
      )}

      {/* Step 2: Are you safe now */}
      {step === 2 && (
        <section className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">Are you safe right now?</h1>
            <AudioPlayerButton audioKey="report_q3" text="Are you in a safe place right now?" />
          </div>
          {safeNow === 'no' && (
            <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-950 space-y-2">
              <p className="font-bold">Please get to safety and call 7711 or 991 now.</p>
              <a
                href={EMERGENCY_CONFIG.helpline.telHref}
                className="touch-target inline-flex items-center gap-1 rounded-lg bg-red-700 px-3 py-2 font-bold text-white"
              >
                <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                Call {EMERGENCY_CONFIG.helpline.number}
              </a>
            </div>
          )}
          {(
            [
              ['yes', 'Yes, I am safe now'],
              ['unsure', 'Not sure'],
              ['no', 'No, I am in danger'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              data-testid={`safe-${val}`}
              onClick={() => {
                setSafeNow(val);
                if (val !== 'no') setStep(3);
              }}
              className="touch-target w-full rounded-2xl border border-warm-200 bg-warm-50 px-4 py-3.5 text-left text-sm font-bold"
            >
              {label}
            </button>
          ))}
          {safeNow === 'no' && (
            <button
              type="button"
              onClick={() => setStep(3)}
              className="touch-target w-full rounded-xl bg-plum-700 py-3 text-sm font-bold text-white"
            >
              Continue Report
            </button>
          )}
        </section>
      )}

      {/* Step 3: What help do you want (consent toggles) */}
      {step === 3 && (
        <section className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">What help do you want?</h1>
            <AudioPlayerButton audioKey="report_q4" text="What kind of help do you want?" />
          </div>
          <p className="text-xs text-warm-700">
            Each selection is your explicit consent to connect that service:
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {SUPPORT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = wantedHelp.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleWantedHelp(opt.id)}
                  className={`touch-target flex flex-col items-start gap-1.5 rounded-2xl border p-3 text-left ${
                    active
                      ? 'border-tealcalm-600 bg-tealcalm-50 text-tealcalm-700'
                      : 'border-warm-200 bg-white text-warm-800'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-bold">{opt.label}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            data-testid="report-next-btn"
            onClick={() => setStep(4)}
            className="touch-target w-full rounded-xl bg-plum-700 py-3 text-sm font-bold text-white"
          >
            Next
          </button>
        </section>
      )}

      {/* Step 4: Region */}
      {step === 4 && (
        <section className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">Which region?</h1>
            <AudioPlayerButton audioKey="report_q5" text="Which region are you in?" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {ETHIOPIA_REGIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRegion(r);
                  setStep(5);
                }}
                className={`touch-target rounded-xl border px-3 py-2.5 text-xs font-bold ${
                  region === r
                    ? 'border-plum-600 bg-plum-50 text-plum-900'
                    : 'border-warm-200 bg-warm-50'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Step 5: Contact preference */}
      {step === 5 && (
        <section className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">How to reach you?</h1>
            <AudioPlayerButton
              audioKey="report_q6"
              text="How should services reach you? You can choose check back only."
            />
          </div>
          {(
            [
              ['check_back', 'Do not contact me — I will check back with my code'],
              ['call', 'Call (only if safe)'],
              ['sms', 'SMS (only if safe)'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              data-testid={`contact-${val}`}
              onClick={() => {
                setContactPref(val);
                setStep(6);
              }}
              className="touch-target w-full rounded-2xl border border-warm-200 bg-warm-50 px-4 py-3.5 text-left text-xs font-bold"
            >
              {label}
            </button>
          ))}
        </section>
      )}

      {/* Step 6: Big Number Pad 4-digit PIN & Submit */}
      {step === 6 && (
        <section className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">Choose 4-digit PIN</h1>
            <AudioPlayerButton
              audioKey="report_pin"
              text="Choose a 4-digit PIN using the big numbers."
            />
          </div>
          <NumberPad
            value={userPin}
            onChange={setUserPin}
            label="Tap 4 digits to protect your case code"
          />
          <button
            type="button"
            disabled={submitting || userPin.length < 4}
            data-testid="submit-report-btn"
            onClick={() => void handleSubmit()}
            className="touch-target w-full rounded-xl bg-tealcalm-600 py-3.5 text-sm font-bold text-white disabled:opacity-50"
          >
            {submitting ? 'Encrypting...' : 'Finish & Get Case Code'}
          </button>
        </section>
      )}
    </div>
  );
}
