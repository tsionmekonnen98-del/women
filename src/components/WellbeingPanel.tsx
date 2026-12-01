'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Wind, Volume2, BookLock, Trash2, PhoneCall, Video } from 'lucide-react';
import { EMERGENCY_CONFIG } from '@/config/emergency';
import { deriveCaseKeys, encryptJson } from '@/lib/crypto';
import { putEncryptedVaultRecord, wipeAllLocalData } from '@/lib/storage';

const BREATH_PHASES = [
  { label: 'Breathe in gently (4s)', caption: '[Audio chime] Inhale slowly through your nose for 4 seconds.' },
  { label: 'Hold softly (4s)', caption: '[Pause] Rest your shoulders for 4 seconds.' },
  { label: 'Breathe out slowly (6s)', caption: '[Soft tone] Exhale slowly for 6 seconds. You are safe right now.' },
];

export function WellbeingPanel() {
  const [breathingActive, setBreathingActive] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [journalEnabled, setJournalEnabled] = useState(false); // OFF by default
  const [journalText, setJournalText] = useState('');
  const [journalStatus, setJournalStatus] = useState('');

  useEffect(() => {
    if (!breathingActive) return;
    const id = window.setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % BREATH_PHASES.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, [breathingActive]);

  const playGentleAudioCue = () => {
    setBreathingActive((v) => !v);
    if (typeof window === 'undefined' || !('AudioContext' in window)) return;
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 396;
      gain.gain.value = 0.04;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch {
      // silent fallback
    }
  };

  const handleSaveJournal = async () => {
    if (!journalEnabled || !journalText.trim()) return;
    const { aesKey } = await deriveCaseKeys('JOURNAL-LOCAL', 'private-wellbeing-vault', undefined, 50_000);
    const enc = await encryptJson(aesKey, {
      note: journalText.trim(),
      savedAt: new Date().toISOString(),
    });
    await putEncryptedVaultRecord({
      id: 'wellbeing-journal-v1',
      kind: 'journal',
      ciphertext: enc.ciphertext,
      iv: enc.iv,
      expiresAt: Date.now() + 30 * 86400_000,
      updatedAt: Date.now(),
    });
    setJournalStatus('Saved encrypted locally (AES-256-GCM).');
  };

  const handleDeleteJournal = async () => {
    setJournalText('');
    await wipeAllLocalData();
    setJournalStatus('Journal cleared.');
  };

  return (
    <section className="space-y-4 text-xs">
      <div className="rounded-2xl border border-tealcalm-100 bg-white p-4 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-tealcalm-700">
          <Wind className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold text-warm-900">
            Wellbeing & Grounding (Offline)
          </h2>
        </div>
        <p className="text-warm-700">
          Nothing here is scored or tracked. Take what helps, skip what does not. Whatever happened was not your fault.
        </p>

        {/* Breathing with audio + captions */}
        <div className="rounded-xl bg-tealcalm-50 p-3.5 space-y-2">
          <p className="text-sm font-bold text-tealcalm-700">
            {breathingActive ? BREATH_PHASES[phaseIdx].label : '4-4-6 Calming Breath'}
          </p>
          <p className="text-[11px] text-warm-800" aria-live="polite">
            Captions: {BREATH_PHASES[phaseIdx].caption}
          </p>
          <button
            type="button"
            onClick={playGentleAudioCue}
            className="touch-target inline-flex items-center gap-1.5 rounded-xl bg-tealcalm-600 px-3.5 py-2 font-bold text-white"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            {breathingActive ? 'Pause Exercise' : 'Start Offline Breathing (Audio + Text)'}
          </button>
        </div>

        {/* Sign-language placeholder per Section 13.9 */}
        <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-warm-300 bg-warm-50 p-3 text-[11px] text-warm-800">
          <Video className="h-5 w-5 shrink-0 text-plum-700" aria-hidden="true" />
          <span>
            <strong>Sign-language video guide:</strong> Placeholder — <em>to be produced with a Deaf community partner</em>.
          </span>
        </div>

        {/* 5-4-3-2-1 Grounding */}
        <div className="rounded-xl border border-warm-200 bg-warm-50 p-3 space-y-1">
          <p className="font-bold text-warm-900">5-4-3-2-1 Grounding</p>
          <p className="text-warm-700">
            Notice 5 things you can see · 4 things you can touch · 3 sounds you hear · 2 gentle scents · 1 kind truth about yourself today.
          </p>
        </div>

        {/* Optional mood check-in (NO scores, NO streaks) */}
        <div className="space-y-1.5">
          <p className="font-bold text-warm-900">How are you feeling right now? (Optional, never scored)</p>
          <div className="flex flex-wrap gap-1.5">
            {['Calm', 'Tired', 'Overwhelmed', 'Hopeful', 'Unsure'].map((mood) => (
              <button
                key={mood}
                type="button"
                onClick={() => setSelectedMood(mood)}
                className={`touch-target rounded-full border px-3 py-1.5 font-medium ${
                  selectedMood === mood
                    ? 'border-plum-600 bg-plum-50 text-plum-900'
                    : 'border-warm-200 bg-white text-warm-800'
                }`}
              >
                {mood}
              </button>
            ))}
          </div>
        </div>

        {/* Optional private journal (OFF by default) */}
        <div className="border-t border-warm-200 pt-3 space-y-2">
          <label className="flex items-center justify-between font-bold text-warm-900">
            <span className="flex items-center gap-1.5">
              <BookLock className="h-4 w-4 text-plum-700" aria-hidden="true" />
              Optional Private Journal (Encrypted, off by default)
            </span>
            <input
              type="checkbox"
              checked={journalEnabled}
              onChange={(e) => setJournalEnabled(e.target.checked)}
              className="h-5 w-5 accent-plum-700"
            />
          </label>
          {journalEnabled && (
            <div className="space-y-2">
              <textarea
                rows={3}
                value={journalText}
                onChange={(e) => setJournalText(e.target.value)}
                placeholder="Write anything just for yourself..."
                className="w-full rounded-xl border border-warm-300 p-2.5"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void handleSaveJournal()}
                  className="touch-target flex-1 rounded-xl bg-plum-700 px-3 py-2 font-bold text-white"
                >
                  Save Encrypted Locally
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteJournal()}
                  className="touch-target inline-flex items-center gap-1 rounded-xl border border-red-300 px-3 py-2 font-semibold text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete
                </button>
              </div>
              {journalStatus && <p className="font-medium text-tealcalm-700">{journalStatus}</p>}
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-1">
          <Link
            href="/private-support"
            className="touch-target flex-1 rounded-xl border border-plum-300 bg-plum-50 px-3 py-2 text-center font-semibold text-plum-900"
          >
            Private Support
          </Link>
          <a
            href={EMERGENCY_CONFIG.helpline.telHref}
            className="touch-target inline-flex items-center justify-center gap-1 rounded-xl bg-plum-700 px-3 py-2 font-bold text-white"
          >
            <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
            Call {EMERGENCY_CONFIG.helpline.number}
          </a>
        </div>
      </div>
    </section>
  );
}
