'use client';

import React, { useState } from 'react';
import { FolderSearch, Trash2 } from 'lucide-react';
import { deriveCaseKeys } from '@/lib/crypto';
import { useSafeStore } from '@/lib/store';
import { HealthPathway, type NeutralAppointment } from '@/components/HealthPathway';
import { LegalPathway } from '@/components/LegalPathway';
import {
  DEFAULT_SAFETY_ITEMS,
  SafetyPlanPanel,
  type SafetyChecklistItem,
} from '@/components/SafetyPlanPanel';
import { ConsentLedgerPanel } from '@/components/ConsentLedgerPanel';
import { WellbeingPanel } from '@/components/WellbeingPanel';
import { RecoveryDashboard } from '@/components/RecoveryDashboard';

type PlanTab = 'case' | 'health' | 'legal' | 'safety' | 'wellbeing' | 'consent';

export default function MyPlanPage() {
  const sessionCases = useSafeStore((s) => s.sessionCases);
  const revokeAllConsentsAndCases = useSafeStore((s) => s.revokeAllConsentsAndCases);

  const [tab, setTab] = useState<PlanTab>('case');
  const [appointments, setAppointments] = useState<NeutralAppointment[]>([]);
  const [safetyItems, setSafetyItems] =
    useState<SafetyChecklistItem[]>(DEFAULT_SAFETY_ITEMS);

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
      const { verifierHash } =
        matchedSession && !secretPhrase.trim()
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
      {/* Sub-navigation across My Plan modules */}
      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-warm-200/70 p-1 text-[11px]">
        {(
          [
            ['case', 'My Case'],
            ['health', 'Health'],
            ['legal', 'Legal'],
            ['safety', 'Safety Plan'],
            ['wellbeing', 'Wellbeing'],
            ['consent', 'Consent'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            data-testid={`myplan-tab-${id}`}
            onClick={() => setTab(id)}
            className={`touch-target rounded-lg px-2 py-2 font-semibold ${
              tab === id ? 'bg-white text-plum-800 shadow-sm' : 'text-warm-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Optional Recovery Dashboard (Section 13.7, hidden by default) */}
      <RecoveryDashboard appointments={appointments} safetyItems={safetyItems} />

      {tab === 'case' && (
        <section className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-plum-800">
            <FolderSearch className="h-5 w-5" aria-hidden="true" />
            <h1 className="text-lg font-bold">My Case Status</h1>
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
      )}

      {tab === 'health' && (
        <HealthPathway
          appointments={appointments}
          onAddAppointment={(a) => setAppointments((prev) => [a, ...prev])}
        />
      )}

      {tab === 'legal' && (
        <LegalPathway
          appointments={appointments}
          onAddAppointment={(a) => setAppointments((prev) => [a, ...prev])}
        />
      )}

      {tab === 'safety' && (
        <SafetyPlanPanel
          items={safetyItems}
          onToggleItem={(id) =>
            setSafetyItems((prev) =>
              prev.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))
            )
          }
        />
      )}

      {tab === 'wellbeing' && <WellbeingPanel />}

      {tab === 'consent' && <ConsentLedgerPanel />}
    </div>
  );
}
