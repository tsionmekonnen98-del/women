'use client';

import React, { useState } from 'react';
import { Sliders, Trash2, Shield, Eye, Volume2, Calculator } from 'lucide-react';
import i18n, { LANGUAGE_META } from '@/lib/i18n';
import { useSafeStore } from '@/lib/store';
import { wipeAllLocalData } from '@/lib/storage';
import { sha256Hex, validateCustomFormula } from '@/lib/calc-parser';

export default function SettingsPage() {
  const language = useSafeStore((s) => s.language);
  const setLanguage = useSafeStore((s) => s.setLanguage);
  const accessibility = useSafeStore((s) => s.accessibility);
  const updateAccessibility = useSafeStore((s) => s.updateAccessibility);
  const retentionDays = useSafeStore((s) => s.retentionDays);
  const setRetentionDays = useSafeStore((s) => s.setRetentionDays);
  const optInEncryptedStorage = useSafeStore((s) => s.optInEncryptedStorage);
  const setOptInEncryptedStorage = useSafeStore((s) => s.setOptInEncryptedStorage);
  const recoveryDashboardEnabled = useSafeStore((s) => s.recoveryDashboardEnabled);
  const setRecoveryDashboardEnabled = useSafeStore((s) => s.setRecoveryDashboardEnabled);
  const sessionCases = useSafeStore((s) => s.sessionCases);
  const revokeAllConsentsAndCases = useSafeStore((s) => s.revokeAllConsentsAndCases);
  const wipeSensitiveMemory = useSafeStore((s) => s.wipeSensitiveMemory);
  const setFormulas = useSafeStore((s) => s.setFormulas);

  const [deletedNotice, setDeletedNotice] = useState('');
  const [secretFormulaInput, setSecretFormulaInput] = useState('');
  const [duressFormulaInput, setDuressFormulaInput] = useState('');
  const [formulaMsg, setFormulaMsg] = useState('');

  const handleSaveFormula = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateCustomFormula(secretFormulaInput);
    if (err) {
      setFormulaMsg(err);
      return;
    }
    const secretHash = await sha256Hex(secretFormulaInput);
    let duressHash: string | undefined;
    if (duressFormulaInput.trim()) {
      const dErr = validateCustomFormula(duressFormulaInput);
      if (dErr) {
        setFormulaMsg(`Duress formula: ${dErr}`);
        return;
      }
      duressHash = await sha256Hex(duressFormulaInput);
    }
    setFormulas(secretHash, duressHash);
    setFormulaMsg('Custom calculator formula hash saved (SHA-256).');
    setSecretFormulaInput('');
    setDuressFormulaInput('');
  };

  const handleWithdrawAndDeleteAll = async () => {
    for (const c of sessionCases) {
      await fetch(`/api/reports?verifierHash=${encodeURIComponent(c.verifierHash)}`, {
        method: 'DELETE',
      }).catch(() => {});
    }
    revokeAllConsentsAndCases();
    await wipeAllLocalData();
    wipeSensitiveMemory();
    setDeletedNotice('All local data and session consent records deleted.');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 text-plum-800">
          <Sliders className="h-5 w-5" aria-hidden="true" />
          <h1 className="text-lg font-bold">Settings, Privacy & Accessibility</h1>
        </div>
      </div>

      {/* Language */}
      <section className="rounded-2xl border border-warm-200 bg-white p-4 space-y-2.5">
        <h2 className="text-sm font-bold text-warm-900">Language</h2>
        <div className="grid grid-cols-2 gap-2">
          {LANGUAGE_META.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => {
                setLanguage(l.code);
                void i18n.changeLanguage(l.code);
              }}
              className={`touch-target rounded-xl border p-2.5 text-left text-xs ${
                language === l.code
                  ? 'border-plum-600 bg-plum-50 font-bold text-plum-900'
                  : 'border-warm-200 text-warm-800'
              }`}
            >
              <div>{l.label}</div>
              <div className="text-[10px] text-warm-700">{l.englishName}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Inclusion & Accessibility (Section 9 & 13.9) */}
      <section className="rounded-2xl border border-warm-200 bg-white p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-tealcalm-700" aria-hidden="true" />
          <h2 className="text-sm font-bold text-warm-900">Accessibility & Inclusion</h2>
        </div>

        {(
          [
            ['highContrast', 'High-contrast mode'],
            ['reducedMotion', 'Reduced motion'],
            ['dyslexiaFont', 'Dyslexia-friendly font spacing'],
            ['simpleLanguage', 'Simple-language mode (short sentences)'],
            ['visualAlerts', 'Visual alerts instead of sound only'],
            ['ttsEnabled', 'Text-to-speech helpers'],
            ['audioFirstMode', 'Audio-first mode (auto-read screens)'],
          ] as const
        ).map(([key, label]) => (
          <label
            key={key}
            className="flex items-center justify-between text-xs font-medium text-warm-900"
          >
            <span>{label}</span>
            <input
              type="checkbox"
              checked={accessibility[key]}
              onChange={(e) => updateAccessibility({ [key]: e.target.checked })}
              className="h-5 w-5 accent-plum-700"
            />
          </label>
        ))}

        <p className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-950">
          Voice input & navigation are OFF by default (privacy warning: speaking aloud can be overheard and browser speech services may process audio).
        </p>

        <div>
          <label htmlFor="font-scale" className="block text-xs font-medium text-warm-900">
            Adjustable text size
          </label>
          <select
            id="font-scale"
            value={accessibility.fontScale}
            onChange={(e) =>
              updateAccessibility({
                fontScale: e.target.value as 'normal' | 'large' | 'xlarge',
              })
            }
            className="touch-target mt-1 w-full rounded-xl border border-warm-300 bg-white px-3 py-2 text-xs"
          >
            <option value="normal">Standard (100%)</option>
            <option value="large">Large (112.5%)</option>
            <option value="xlarge">Extra Large (125%)</option>
          </select>
        </div>
      </section>

      {/* Storage, Retention & Recovery Dashboard */}
      <section className="rounded-2xl border border-warm-200 bg-white p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-plum-700" aria-hidden="true" />
          <h2 className="text-sm font-bold text-warm-900">Storage & Data Retention</h2>
        </div>

        <label className="flex items-center justify-between text-xs font-medium text-warm-900">
          <span>Opt-in encrypted offline storage (IndexedDB)</span>
          <input
            type="checkbox"
            checked={optInEncryptedStorage}
            onChange={(e) => setOptInEncryptedStorage(e.target.checked)}
            className="h-5 w-5 accent-plum-700"
          />
        </label>

        <label className="flex items-center justify-between text-xs font-medium text-warm-900">
          <span>Show optional Recovery Dashboard in My Plan</span>
          <input
            type="checkbox"
            checked={recoveryDashboardEnabled}
            onChange={(e) => setRecoveryDashboardEnabled(e.target.checked)}
            className="h-5 w-5 accent-plum-700"
          />
        </label>

        <div>
          <label htmlFor="retention-days" className="block text-xs font-medium text-warm-900">
            Auto-delete unclaimed anonymous reports after: <strong>{retentionDays} days</strong>
          </label>
          <input
            id="retention-days"
            type="range"
            min={7}
            max={180}
            value={retentionDays}
            onChange={(e) => setRetentionDays(Number(e.target.value))}
            className="mt-1 w-full accent-plum-700"
          />
        </div>
      </section>

      {/* Custom Calculator Secret Formula (Section 4.1) */}
      <section className="rounded-2xl border border-warm-200 bg-white p-4 space-y-2.5 text-xs">
        <div className="flex items-center gap-2 text-plum-800">
          <Calculator className="h-4 w-4" aria-hidden="true" />
          <h2 className="text-sm font-bold text-warm-900">Calculator Secret Formula</h2>
        </div>
        <p className="rounded-lg bg-amber-50 p-2 font-medium text-amber-950">
          Demo defaults: <code>1+1=</code> opens app, <code>2+2=</code> opens decoy Notes. <strong>Do not use 1+1 in real life.</strong>
        </p>
        <form onSubmit={handleSaveFormula} className="space-y-2">
          <input
            type="text"
            placeholder="New secret formula (min 4 chars, operator + =, e.g. 47+9=)"
            value={secretFormulaInput}
            onChange={(e) => setSecretFormulaInput(e.target.value)}
            className="touch-target w-full rounded-xl border border-warm-300 px-3 py-2 font-mono"
          />
          <input
            type="text"
            placeholder="Optional duress formula (opens decoy Notes, e.g. 88-1=)"
            value={duressFormulaInput}
            onChange={(e) => setDuressFormulaInput(e.target.value)}
            className="touch-target w-full rounded-xl border border-warm-300 px-3 py-2 font-mono"
          />
          <button
            type="submit"
            className="touch-target w-full rounded-xl bg-plum-700 px-3 py-2 font-bold text-white"
          >
            Save Formula Hash
          </button>
          {formulaMsg && <p className="font-semibold text-tealcalm-700">{formulaMsg}</p>}
        </form>
      </section>

      {/* One-tap Delete Everything */}
      <section className="rounded-2xl border border-red-200 bg-red-50 p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-red-900">
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          <h2 className="text-sm font-bold">Withdraw Consent & Delete Everything</h2>
        </div>
        <p className="text-xs text-red-900">
          Clears memory, encrypted IndexedDB vault, session caches, and revokes active session reports.
        </p>
        <button
          type="button"
          data-testid="delete-everything-btn"
          onClick={() => void handleWithdrawAndDeleteAll()}
          className="touch-target inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-700 px-4 py-3 text-xs font-bold text-white"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Withdraw Consent & Delete Everything
        </button>
        {deletedNotice && (
          <p role="status" className="text-xs font-semibold text-red-900">
            {deletedNotice}
          </p>
        )}
      </section>
    </div>
  );
}
