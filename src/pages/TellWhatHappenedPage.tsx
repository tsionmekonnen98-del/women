import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  HandHeart,
  HeartPulse,
  Home,
  Coins,
  MessageSquareWarning,
  PhoneCall,
  Scale,
  ShieldAlert,
  Smartphone,
  SkipForward,
  UserCheck,
  RotateCcw,
} from 'lucide-react';
import { useAppState } from '@/state/appState';
import { playAudioClip } from '@/lib/audio';
import { SpeakerButton } from '@/components/SpeakerButton';
import { NumberPad } from '@/components/NumberPad';

const INCIDENTS = [
  { code: 'physical', label: 'Hurt body', am: 'አካላዊ ጥቃት', icon: ShieldAlert },
  { code: 'sexual', label: 'Forced sex', am: 'ወሲባዊ ጥቃት', icon: HeartPulse },
  { code: 'emotional', label: 'Threats / words', am: 'ዛቻ / ስድብ', icon: MessageSquareWarning },
  { code: 'economic', label: 'Money control', am: 'የገንዘብ ቁጥጥር', icon: Coins },
  { code: 'online', label: 'Online harm', am: 'በኢንተርኔት', icon: Smartphone },
  { code: 'other', label: 'Other', am: 'ሌላ', icon: HandHeart },
];

const HELP_TOGGLES = [
  { id: 'medical', label: 'Medical care', icon: HeartPulse },
  { id: 'psychosocial', label: 'Counselling', icon: UserCheck },
  { id: 'legal', label: 'Legal help', icon: Scale },
  { id: 'shelter', label: 'Safe place', icon: Home },
  { id: 'money', label: 'Money help', icon: Coins },
  { id: 'info', label: 'Just information', icon: HandHeart },
];

const REGIONS = ['Addis Ababa', 'Oromia', 'Amhara', 'Tigray', 'Sidama', 'Dire Dawa'];

export function TellWhatHappenedPage() {
  const { language, muted, setLastCaseCode, setScreen } = useAppState();
  const [step, setStep] = useState(0); // 0..6
  const [incidents, setIncidents] = useState<string[]>([]);
  const [whenBand, setWhenBand] = useState('today');
  const [safeNow, setSafeNow] = useState<'yes' | 'no' | 'unsure'>('yes');
  const [wantedHelp, setWantedHelp] = useState<string[]>(['medical']);
  const [region, setRegion] = useState('Addis Ababa');
  const [contactPref, setContactPref] = useState('check_back');
  const [isMinor, setIsMinor] = useState(false);
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<{ caseCode: string; referralCount: number } | null>(null);

  const stepPrompts = [
    { key: 'report_q1', text: 'What happened? Tap one or more pictures, or skip.' },
    { key: 'report_q2', text: 'When did this happen? Today, this week, or longer ago?' },
    { key: 'report_q3', text: 'Are you safe right now? Yes, no, or not sure.' },
    { key: 'report_q4', text: 'What help do you want? Tap each service you consent to connect.' },
    { key: 'report_q5', text: 'Which region are you in?' },
    { key: 'report_q6', text: 'How should services reach you? You can choose I will check back.' },
    { key: 'report_pin', text: 'Choose a 4-digit PIN on the big number pad.' },
  ];

  const toggleArr = (arr: string[], val: string, setter: (v: string[]) => void) => {
    setter(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
  };

  const handleSubmit = async () => {
    if (pin.length !== 4) return;
    setBusy(true);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          incidents,
          whenBand,
          safeNow,
          wantedHelp: wantedHelp.filter((x) => x !== 'info'),
          region,
          contactPref,
          isMinor,
          pin,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setLastCaseCode(data.caseCode);
        setReceipt(data);
        void playAudioClip(
          'report_done',
          `Your case code is ${data.caseCode}. We do not store this on your phone.`,
          language,
          muted
        );
      }
    } finally {
      setBusy(false);
    }
  };

  if (receipt) {
    return (
      <section className="rounded-3xl border border-teal/30 bg-white p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-teal">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            <h1 className="text-lg font-bold">Report Saved</h1>
          </div>
          <SpeakerButton
            audioKey="report_done"
            text={`Your case code is ${receipt.caseCode}. We do not store this on your phone.`}
          />
        </div>
        <div className="rounded-2xl bg-sunrise/40 p-4 text-center space-y-1">
          <p className="text-xs font-bold uppercase">Case Code</p>
          <p data-testid="receipt-case-code" className="font-mono text-2xl font-bold text-plum">
            {receipt.caseCode}
          </p>
          <p className="text-xs font-semibold">
            Consented referrals: {receipt.referralCount} (SIMULATED)
          </p>
        </div>
        <p className="rounded-xl bg-cream p-3 text-xs font-bold">
          We do not store this on your phone. Keep your code and 4-digit PIN safely.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setScreen('status')}
            className="touch-target rounded-2xl bg-teal py-3 text-xs font-bold text-white"
          >
            Check Status
          </button>
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="touch-target rounded-2xl border border-plum/20 bg-white py-3 text-xs font-bold"
          >
            Home
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-3">
      {/* Top controls: Back | Progress dots | Repeat | Skip */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => (step === 0 ? setScreen('home') : setStep(step - 1))}
          className="touch-target inline-flex items-center gap-1 rounded-xl border border-plum/20 bg-white px-3 text-xs font-bold"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
        </button>

        <div className="flex gap-1.5" aria-label={`Step ${step + 1} of 7`}>
          {Array.from({ length: 7 }).map((_, i) => (
            <span
              key={i}
              className={`h-2.5 rounded-full ${
                i === step ? 'w-5 bg-plum' : i < step ? 'w-2.5 bg-teal' : 'w-2.5 bg-plum/25'
              }`}
            />
          ))}
        </div>

        <div className="flex gap-1">
          <button
            type="button"
            aria-label="Repeat question"
            onClick={() =>
              void playAudioClip(
                stepPrompts[step].key,
                stepPrompts[step].text,
                language,
                muted
              )
            }
            className="touch-target inline-flex items-center justify-center rounded-xl border border-plum/20 bg-sunrise px-2.5 text-plum"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
          {step < 6 && (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="touch-target inline-flex items-center gap-1 rounded-xl border border-plum/20 bg-white px-2.5 text-xs font-bold"
            >
              Skip <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Step 0: What happened (multi-select icons, NO typing) */}
      {step === 0 && (
        <section className="rounded-3xl border border-plum/15 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">What happened?</h1>
            <SpeakerButton audioKey="report_q1" text={stepPrompts[0].text} />
          </div>
          <p className="text-xs text-plum/80">Tap icons only — no typing, no names.</p>
          <div className="grid grid-cols-2 gap-2.5">
            {INCIDENTS.map((item) => {
              const Icon = item.icon;
              const active = incidents.includes(item.code);
              return (
                <button
                  key={item.code}
                  type="button"
                  data-testid={`incident-${item.code}`}
                  onClick={() => toggleArr(incidents, item.code, setIncidents)}
                  className={`touch-target flex flex-col items-start gap-1 rounded-2xl border p-3 text-left ${
                    active ? 'border-plum bg-sunrise/40 ring-2 ring-plum' : 'border-plum/15 bg-cream'
                  }`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                  <span className="text-sm font-bold">{item.label}</span>
                  <span className="text-[11px]">{item.am}</span>
                </button>
              );
            })}
          </div>
          <label className="flex items-center justify-between rounded-2xl bg-cream p-3 text-xs font-bold">
            <span>I am under 18</span>
            <input
              type="checkbox"
              checked={isMinor}
              onChange={(e) => setIsMinor(e.target.checked)}
              className="h-5 w-5 accent-plum"
            />
          </label>
          <button
            type="button"
            data-testid="report-next"
            onClick={() => setStep(1)}
            className="touch-target w-full rounded-2xl bg-teal py-3.5 text-sm font-bold text-white"
          >
            Next
          </button>
        </section>
      )}

      {/* Step 1: When */}
      {step === 1 && (
        <section className="rounded-3xl border border-plum/15 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">When?</h1>
            <SpeakerButton audioKey="report_q2" text={stepPrompts[1].text} />
          </div>
          {[
            ['today', 'Today (within 72 hours)'],
            ['week', 'This week'],
            ['longer', 'Longer ago'],
          ].map(([val, label]) => (
            <button
              key={val}
              type="button"
              data-testid={`when-${val}`}
              onClick={() => {
                setWhenBand(val);
                setStep(2);
              }}
              className="touch-target w-full rounded-2xl border border-plum/15 bg-cream px-4 py-3.5 text-left text-sm font-bold"
            >
              {label}
            </button>
          ))}
        </section>
      )}

      {/* Step 2: Are you safe now */}
      {step === 2 && (
        <section className="rounded-3xl border border-plum/15 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">Are you safe now?</h1>
            <SpeakerButton audioKey="report_q3" text={stepPrompts[2].text} />
          </div>
          {safeNow === 'no' && (
            <div className="rounded-2xl bg-emergency/10 p-3 text-xs space-y-2">
              <p className="font-bold text-emergency">Get to safety and call 7711 or 991 now.</p>
              <a
                href="tel:7711"
                className="touch-target inline-flex items-center gap-1.5 rounded-xl bg-emergency px-3 py-2 font-bold text-white"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" /> Call 7711
              </a>
            </div>
          )}
          {[
            ['yes', 'Yes, I am safe now'],
            ['unsure', 'Not sure'],
            ['no', 'No, I am in danger'],
          ].map(([val, label]) => (
            <button
              key={val}
              type="button"
              data-testid={`safe-${val}`}
              onClick={() => {
                setSafeNow(val as 'yes' | 'no' | 'unsure');
                if (val !== 'no') setStep(3);
              }}
              className="touch-target w-full rounded-2xl border border-plum/15 bg-cream px-4 py-3.5 text-left text-sm font-bold"
            >
              {label}
            </button>
          ))}
          {safeNow === 'no' && (
            <button
              type="button"
              onClick={() => setStep(3)}
              className="touch-target w-full rounded-2xl bg-teal py-3 text-sm font-bold text-white"
            >
              Continue Report
            </button>
          )}
        </section>
      )}

      {/* Step 3: Consent toggles */}
      {step === 3 && (
        <section className="rounded-3xl border border-plum/15 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">What help do you want?</h1>
            <SpeakerButton audioKey="report_q4" text={stepPrompts[3].text} />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {HELP_TOGGLES.map((opt) => {
              const Icon = opt.icon;
              const active = wantedHelp.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleArr(wantedHelp, opt.id, setWantedHelp)}
                  className={`touch-target flex flex-col items-start gap-1 rounded-2xl border p-3 text-left ${
                    active ? 'border-teal bg-teal/10 ring-2 ring-teal' : 'border-plum/15 bg-cream'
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
            data-testid="report-next"
            onClick={() => setStep(4)}
            className="touch-target w-full rounded-2xl bg-teal py-3.5 text-sm font-bold text-white"
          >
            Next
          </button>
        </section>
      )}

      {/* Step 4: Region */}
      {step === 4 && (
        <section className="rounded-3xl border border-plum/15 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">Which region?</h1>
            <SpeakerButton audioKey="report_q5" text={stepPrompts[4].text} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {REGIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRegion(r);
                  setStep(5);
                }}
                className="touch-target rounded-2xl border border-plum/15 bg-cream px-3 py-3 text-xs font-bold"
              >
                {r}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Step 5: Contact preference */}
      {step === 5 && (
        <section className="rounded-3xl border border-plum/15 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">How to reach you?</h1>
            <SpeakerButton audioKey="report_q6" text={stepPrompts[5].text} />
          </div>
          {[
            ['check_back', 'Do not contact me — I will check back'],
            ['call', 'Call (only if safe)'],
            ['sms', 'SMS (only if safe)'],
          ].map(([val, label]) => (
            <button
              key={val}
              type="button"
              data-testid={`contact-${val}`}
              onClick={() => {
                setContactPref(val);
                setStep(6);
              }}
              className="touch-target w-full rounded-2xl border border-plum/15 bg-cream px-4 py-3.5 text-left text-xs font-bold"
            >
              {label}
            </button>
          ))}
        </section>
      )}

      {/* Step 6: 4-digit PIN on big NumberPad */}
      {step === 6 && (
        <section className="rounded-3xl border border-plum/15 bg-white p-4 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">Choose 4-Digit PIN</h1>
            <SpeakerButton audioKey="report_pin" text={stepPrompts[6].text} />
          </div>
          <NumberPad value={pin} onChange={setPin} />
          <button
            type="button"
            disabled={busy || pin.length !== 4}
            data-testid="submit-report-btn"
            onClick={() => void handleSubmit()}
            className="touch-target w-full rounded-2xl bg-teal py-3.5 text-sm font-bold text-white disabled:opacity-50"
          >
            {busy ? 'Saving...' : 'Submit Report'}
          </button>
        </section>
      )}
    </div>
  );
}
