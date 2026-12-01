'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FolderSearch, ShieldCheck, Trash2, HeartPulse, Scale, Shield } from 'lucide-react';
import { deriveCaseKeys } from '@/lib/crypto';
import { useSafeStore } from '@/lib/store';

export default function MyPlanPage() {
  const sessionCases = useSafeStore((s) => s.sessionCases);
  const consentLedger = useSafeStore((s) => s.consentLedger);
  const revokeAllConsentsAndCases = useSafeStore((s) => s.revokeAllConsentsAndCases);

  const [caseCode, setCaseCode] = useState(sessionCases[0]?.caseCode ?? '');
  const [secretPhrase, setSecretPhrase] = useState('');
  const [statusResult, setStatusResult] = useState<{
    status: string;
    incidentCode: string;
    region: string;
    expiresAt: string;
    verifierHash: string;
  } | null>(null);
  const [lookupError, setLookupError] = useState('');
  const [checking, setChecking] = useState(false);

  const handleStatusCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    setLookupError('');
    setStatusResult(null);
    try {
      const matchedSession = sessionCases.find(
        (c) => c.caseCode.toUpperCase() === caseCode.trim().toUpperCase()
      );
      if (!matchedSession && !secretPhrase.trim()) {
        setLookupError('Enter both Case Code and Secret Phrase.');
        return;
      }
      const { verifierHash } = matchedSession && !secretPhrase.trim()
        ? { verifierHash: matchedSession.verifierHash }
        : await deriveCaseKeys(
            caseCode.trim(),
            secretPhrase.trim(),
            matchedSession?.saltB64
          );

      const res = await fetch(
        `/api/reports?verifierHash=${encodeURIComponent(verifierHash)}`
      );
      if (!res.ok) {
        setLookupError('No active report matched that code and phrase (or it expired).');
        return;
      }
      const data = await res.json();
      setStatusResult({ ...data.report, verifierHash });
    } finally {
      setChecking(false);
    }
  };

  const handleWithdraw = async (verifierHash: string) => {
    await fetch(`/api/reports?verifierHash=${encodeURIComponent(verifierHash)}`, {
      method: 'DELETE',
    });
    revokeAllConsentsAndCases();
    setStatusResult(null);
  };

  return (
    <div className="space-y-4">
      {/* Returning User Case Status Check */}
      <section className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-plum-800">
          <FolderSearch className="h-5 w-5" aria-hidden="true" />
          <h1 className="text-lg font-bold">My Case & Plan</h1>
        </div>
        <p className="text-xs text-warm-700">
          Check your report status anonymously with your Case Code and Secret Phrase. No account needed.
        </p>

        <form onSubmit={handleStatusCheck} className="space-y-2.5">
          <input
            type="text"
            aria-label="Case Code"
            placeholder="Case Code (e.g. WS-ABCD-1234)"
            value={caseCode}
            onChange={(e) => setCaseCode(e.target.value)}
            className="touch-target w-full rounded-xl border border-warm-300 px-3 py-2 text-sm font-mono"
          />
          <input
            type="text"
            aria-label="Secret Phrase"
            placeholder="4-word Secret Phrase"
            value={secretPhrase}
            onChange={(e) => setSecretPhrase(e.target.value)}
            className="touch-target w-full rounded-xl border border-warm-300 px-3 py-2 text-sm font-mono"
          />
          <button
            type="submit"
            disabled={checking}
            className="touch-target w-full rounded-xl bg-plum-700 px-4 py-2.5 text-sm font-semibold text-white"
          >
            {checking ? 'Checking...' : 'Check Status'}
          </button>
        </form>

        {lookupError && <p className="text-xs font-medium text-red-700">{lookupError}</p>}

        {statusResult && (
          <div className="rounded-xl border border-tealcalm-500/40 bg-tealcalm-50 p-3.5 text-xs space-y-2">
            <p>
              Status: <strong className="uppercase">{statusResult.status}</strong> · Region:{' '}
              <strong>{statusResult.region}</strong>
            </p>
            <p>
              Auto-deletes on:{' '}
              <strong>{new Date(statusResult.expiresAt).toLocaleDateString()}</strong>
            </p>
            <button
              type="button"
              onClick={() => void handleWithdraw(statusResult.verifierHash)}
              className="touch-target inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3 py-1.5 font-semibold text-white"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Withdraw Consent & Delete Report
            </button>
          </div>
        )}
      </section>

      {/* Consent Ledger summary */}
      <section className="rounded-2xl border border-warm-200 bg-white p-4 space-y-2">
        <div className="flex items-center gap-2 text-tealcalm-700">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <h2 className="text-sm font-bold">Session Consent Ledger</h2>
        </div>
        {consentLedger.length === 0 ? (
          <p className="text-xs text-warm-700">No consents granted in this session yet.</p>
        ) : (
          <ul className="space-y-1.5 text-xs">
            {consentLedger.map((c) => (
              <li key={c.id} className="rounded-lg bg-warm-50 p-2">
                <strong>{c.scope}</strong> → {c.recipientName}{' '}
                {c.revokedAt ? '(Revoked)' : '(Active)'}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* P1 Pathways & Safety Plan Roadmap Preview Cards */}
      <section className="space-y-2">
        <h2 className="px-1 text-xs font-bold uppercase tracking-wide text-warm-700">
          Support Pathways (Phase 1 Roadmap)
        </h2>
        <div className="grid grid-cols-1 gap-2 text-xs">
          <Link
            href="/get-help"
            className="flex items-center justify-between rounded-xl border border-warm-200 bg-white p-3.5"
          >
            <span className="flex items-center gap-2 font-semibold">
              <HeartPulse className="h-4 w-4 text-tealcalm-700" aria-hidden="true" />
              Health Pathway (72h guide & clinics)
            </span>
            <span className="rounded bg-plum-100 px-2 py-0.5 text-[10px] font-bold text-plum-800">
              Roadmap · P1
            </span>
          </Link>
          <div className="flex items-center justify-between rounded-xl border border-warm-200 bg-white p-3.5">
            <span className="flex items-center gap-2 font-semibold">
              <Scale className="h-4 w-4 text-plum-700" aria-hidden="true" />
              Legal Pathway & Draft Checklist
            </span>
            <span className="rounded bg-plum-100 px-2 py-0.5 text-[10px] font-bold text-plum-800">
              Roadmap · P1
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-warm-200 bg-white p-3.5">
            <span className="flex items-center gap-2 font-semibold">
              <Shield className="h-4 w-4 text-tealcalm-700" aria-hidden="true" />
              Encrypted Safety Plan & Wellbeing
            </span>
            <span className="rounded bg-plum-100 px-2 py-0.5 text-[10px] font-bold text-plum-800">
              Roadmap · P1/P2
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
