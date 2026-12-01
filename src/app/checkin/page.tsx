'use client';

import React, { useEffect, useState } from 'react';
import {
  Clock,
  ShieldAlert,
  Send,
  CheckCircle2,
  FastForward,
  HeartHandshake,
} from 'lucide-react';
import { EMERGENCY_CONFIG } from '@/config/emergency';
import { useSafeStore } from '@/lib/store';
import {
  deriveCaseKeys,
  encryptJson,
  generateCaseCode,
  generateSecretPhrase,
} from '@/lib/crypto';

interface CheckinRecord {
  id: string;
  deadlineAt: string;
  status: string;
  duressFlagged: boolean;
  simulatedOutbox: string[];
}

export default function CheckinPage() {
  const trustedContact = useSafeStore((s) => s.trustedContact);
  const setTrustedContact = useSafeStore((s) => s.setTrustedContact);

  const [durationSec, setDurationSec] = useState<number>(1800);
  const [contactPhone, setContactPhone] = useState(trustedContact?.phone ?? '');
  const [duressConfirmCode, setDuressConfirmCode] = useState('');
  const [checkins, setCheckins] = useState<CheckinRecord[]>([]);
  const [uiStatusMessage, setUiStatusMessage] = useState('');

  // Section 13.2 SOS state (GPS never shared by default)
  const [sosIncludeGps, setSosIncludeGps] = useState(false);
  const [sosGpsLink, setSosGpsLink] = useState('');
  const [sosSimulatedLog, setSosSimulatedLog] = useState('');

  // P2 Aftercare neutral schedule opt-in
  const [aftercareInterval, setAftercareInterval] = useState<'24h' | '72h' | '7d' | null>(null);

  const loadCheckins = async () => {
    const res = await fetch('/api/checkins');
    if (res.ok) {
      const data = await res.json();
      setCheckins(data.checkins ?? []);
    }
  };

  useEffect(() => {
    void loadCheckins();
    const id = window.setInterval(() => void loadCheckins(), 5000);
    return () => window.clearInterval(id);
  }, []);

  const handleStartTimer = async () => {
    const code = generateCaseCode();
    const phrase = generateSecretPhrase();
    const { verifierHash, aesKey } = await deriveCaseKeys(code, phrase);
    let encryptedContact: string | null = null;
    let iv: string | null = null;
    if (contactPhone.trim()) {
      const enc = await encryptJson(aesKey, { phone: contactPhone.trim() });
      encryptedContact = enc.ciphertext;
      iv = enc.iv;
      setTrustedContact({
        name: trustedContact?.name || 'Trusted contact',
        phone: contactPhone.trim(),
      });
    }

    const res = await fetch('/api/checkins', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        verifierHash,
        durationSeconds: durationSec,
        encryptedContact,
        iv,
      }),
    });
    if (res.ok) {
      const label = durationSec < 60 ? `${durationSec}s (DEMO)` : `${durationSec / 60}m`;
      setUiStatusMessage(`Safe-return timer started for ${label}.`);
      await loadCheckins();
    }
  };

  const handleAction = async (
    id: string,
    action: 'confirm_safe' | 'duress_checkin' | 'advance_escalation'
  ) => {
    const res = await fetch('/api/checkins', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.userDisplayMessage) {
        setUiStatusMessage(data.userDisplayMessage);
      }
      await loadCheckins();
    }
  };

  const toggleSosGps = () => {
    if (sosIncludeGps) {
      setSosIncludeGps(false);
      setSosGpsLink('');
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setSosIncludeGps(true);
          setSosGpsLink(
            ` https://maps.google.com/?q=${pos.coords.latitude.toFixed(4)},${pos.coords.longitude.toFixed(4)}`
          );
        },
        () => {
          setSosIncludeGps(false);
        }
      );
    }
  };

  const smsRecipient = contactPhone.trim() || '+251911000000';
  const smsBody = encodeURIComponent(
    `Please check in with me when you can.${sosIncludeGps ? sosGpsLink : ''}`
  );
  const smsHref = `sms:${smsRecipient}?body=${smsBody}`;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-plum-200 bg-white p-4 shadow-sm space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-plum-800">
            <Clock className="h-5 w-5" aria-hidden="true" />
            <h1 className="text-lg font-bold">Safety Check-in & Opt-in SOS</h1>
          </div>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
            SIMULATED
          </span>
        </div>
        <p className="text-xs text-warm-700">
          The server stores only timer ID, deadline, template ID, and your encrypted trusted contact.
        </p>
      </div>

      {/* Safe-return timer */}
      <section className="rounded-2xl border border-warm-200 bg-white p-4 space-y-3 text-xs">
        <h2 className="text-sm font-bold text-warm-900">1. Safe-Return Timer</h2>
        <div className="grid grid-cols-4 gap-1.5">
          {(
            [
              [20, '20s DEMO'],
              [1800, '30 min'],
              [3600, '1 hour'],
              [7200, '2 hours'],
            ] as const
          ).map(([secs, label]) => (
            <button
              key={secs}
              type="button"
              data-testid={`timer-${secs}`}
              onClick={() => setDurationSec(secs)}
              className={`touch-target rounded-xl border py-2 text-[11px] font-semibold ${
                durationSec === secs
                  ? 'border-plum-600 bg-plum-50 text-plum-900'
                  : 'border-warm-200 text-warm-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="checkin-contact" className="block font-medium text-warm-900">
            Trusted contact phone (encrypted before upload, optional)
          </label>
          <input
            id="checkin-contact"
            type="tel"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="+251 9..."
            className="touch-target mt-1 w-full rounded-xl border border-warm-300 px-3 py-2"
          />
        </div>

        <button
          type="button"
          data-testid="start-timer-btn"
          onClick={() => void handleStartTimer()}
          className="touch-target w-full rounded-xl bg-plum-700 px-4 py-3 font-bold text-white"
        >
          Start {durationSec < 60 ? `${durationSec}s (DEMO)` : `${durationSec / 60}m`} Safe-Return Timer
        </button>

        {uiStatusMessage && (
          <p className="flex items-center gap-1.5 rounded-xl bg-tealcalm-50 p-2.5 font-semibold text-tealcalm-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {uiStatusMessage}
          </p>
        )}
      </section>

      {/* Active check-ins & escalation demo */}
      {checkins.map((chk) => (
        <section
          key={chk.id}
          data-testid={`checkin-card-${chk.id}`}
          className="rounded-2xl border border-warm-200 bg-white p-4 space-y-2.5 text-xs"
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-warm-900">
              Deadline: {new Date(chk.deadlineAt).toLocaleTimeString()}
            </span>
            <span className="rounded-full bg-plum-100 px-2 py-0.5 text-[10px] font-bold text-plum-800">
              {chk.status === 'duress_silent' ? 'recorded' : chk.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => void handleAction(chk.id, 'confirm_safe')}
              className="touch-target rounded-xl bg-tealcalm-600 px-3 py-2 font-bold text-white"
            >
              I am safe
            </button>
            <button
              type="button"
              onClick={() => void handleAction(chk.id, 'advance_escalation')}
              className="touch-target inline-flex items-center justify-center gap-1 rounded-xl border border-warm-300 px-3 py-2 font-semibold"
            >
              <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
              Simulate Timeout Step
            </button>
          </div>

          {/* Duress check-in (honestly explained) */}
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 space-y-2">
            <p className="text-[11px] text-amber-950">
              <strong>Duress check-in (honest opt-in notice):</strong> If coerced to mark yourself safe, entering a duress code shows normal “Check-in recorded” while silently queueing escalation (<strong>SIMULATED</strong>).
            </p>
            <div className="flex gap-2">
              <input
                type="password"
                placeholder="Duress code (e.g. 9999)"
                value={duressConfirmCode}
                onChange={(e) => setDuressConfirmCode(e.target.value)}
                className="w-full rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                data-testid="duress-checkin-btn"
                onClick={() => void handleAction(chk.id, 'duress_checkin')}
                className="touch-target shrink-0 rounded-lg bg-amber-900 px-3 py-1.5 text-xs font-bold text-white"
              >
                Submit Code
              </button>
            </div>
          </div>

          {chk.simulatedOutbox.length > 0 && (
            <div className="rounded-xl bg-warm-50 p-2.5 space-y-1">
              <p className="font-bold text-warm-900">SIMULATED Escalation Outbox:</p>
              {chk.simulatedOutbox.map((msg, i) => (
                <p key={i} className="font-mono text-[11px] text-warm-800">
                  {msg}
                </p>
              ))}
            </div>
          )}
        </section>
      ))}

      {/* Section 13.2: Opt-in SOS to trusted contacts (P1-lite) */}
      <section className="rounded-2xl border border-red-200 bg-white p-4 space-y-2.5 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-red-800">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-sm font-bold">2. SOS to Trusted Contact (Opt-in)</h2>
          </div>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
            SIMULATED
          </span>
        </div>

        <p className="rounded-xl bg-red-50 p-2.5 font-medium text-red-950">
          Important: A web app cannot send a silent SMS. Tapping below opens your phone’s SMS app with a pre-filled message — <strong>you must press Send</strong>. Only your chosen contact receives it; response time depends on their phone availability.
        </p>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={sosIncludeGps}
            onChange={toggleSosGps}
            className="h-4 w-4 accent-plum-700"
          />
          <span>Optional: include GPS map link (OFF by default)</span>
        </label>

        <div className="flex gap-2">
          <a
            href={smsHref}
            onClick={() =>
              setSosSimulatedLog(
                `SIMULATED sms: intent prepared for ${smsRecipient}${
                  sosIncludeGps ? ' (with opt-in location)' : ' (no GPS)'
                }. User must press Send.`
              )
            }
            className="touch-target inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-red-700 px-3 py-2.5 font-bold text-white"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            Open Pre-filled SMS
          </a>
          <a
            href={EMERGENCY_CONFIG.helpline.telHref}
            className="touch-target inline-flex items-center justify-center rounded-xl border border-red-300 px-3 py-2.5 font-bold text-red-800"
          >
            Call {EMERGENCY_CONFIG.helpline.number}
          </a>
        </div>

        {sosSimulatedLog && (
          <p className="rounded-lg bg-warm-50 p-2 font-mono text-[11px] text-warm-800">
            {sosSimulatedLog}
          </p>
        )}
      </section>

      {/* P2: Neutral Aftercare Check-ins */}
      <section className="rounded-2xl border border-warm-200 bg-white p-4 space-y-2 text-xs">
        <div className="flex items-center gap-2 text-tealcalm-700">
          <HeartHandshake className="h-4 w-4" aria-hidden="true" />
          <h2 className="text-sm font-bold">Optional Aftercare Check-in Schedule</h2>
        </div>
        <p className="text-warm-700">
          Gentle, neutral reminders (“Daily Notes check”) with zero pressure:
        </p>
        <div className="grid grid-cols-3 gap-2">
          {(['24h', '72h', '7d'] as const).map((win) => (
            <button
              key={win}
              type="button"
              onClick={() => setAftercareInterval(win)}
              className={`touch-target rounded-xl border py-2 font-semibold ${
                aftercareInterval === win
                  ? 'border-tealcalm-600 bg-tealcalm-50 text-tealcalm-700'
                  : 'border-warm-200 text-warm-800'
              }`}
            >
              {win}
            </button>
          ))}
        </div>
        {aftercareInterval && (
          <p className="text-[11px] font-medium text-tealcalm-700">
            Opted in to {aftercareInterval} neutral reminder (SIMULATED local schedule).
          </p>
        )}
      </section>
    </div>
  );
}
