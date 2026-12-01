'use client';

import React, { useState } from 'react';
import { ShieldCheck, Trash2 } from 'lucide-react';
import { useSafeStore } from '@/lib/store';
import { wipeAllLocalData } from '@/lib/storage';

export function ConsentLedgerPanel() {
  const consentLedger = useSafeStore((s) => s.consentLedger);
  const sessionCases = useSafeStore((s) => s.sessionCases);
  const retentionDays = useSafeStore((s) => s.retentionDays);
  const setRetentionDays = useSafeStore((s) => s.setRetentionDays);
  const revokeAllConsentsAndCases = useSafeStore((s) => s.revokeAllConsentsAndCases);

  const [withdrawnMsg, setWithdrawnMsg] = useState('');

  const handleWithdrawAll = async () => {
    for (const c of sessionCases) {
      await fetch(`/api/reports?verifierHash=${encodeURIComponent(c.verifierHash)}`, {
        method: 'DELETE',
      }).catch(() => {});
    }
    revokeAllConsentsAndCases();
    await wipeAllLocalData();
    setWithdrawnMsg('All active consents revoked and associated session records deleted.');
  };

  return (
    <section className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-3 text-xs">
      <div className="flex items-center gap-2 text-tealcalm-700">
        <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        <h2 className="text-base font-bold text-warm-900">Consent Ledger & Retention</h2>
      </div>

      <div>
        <label htmlFor="ledger-retention" className="block font-medium text-warm-900">
          Auto-delete unclaimed anonymous reports after: <strong>{retentionDays} days</strong>
        </label>
        <input
          id="ledger-retention"
          type="range"
          min={7}
          max={180}
          value={retentionDays}
          onChange={(e) => setRetentionDays(Number(e.target.value))}
          className="mt-1 w-full accent-plum-700"
        />
        <p className="mt-1 text-[11px] text-warm-700">
          Check-in records delete after their window; referral packets purge immediately when closed.
        </p>
      </div>

      {consentLedger.length === 0 ? (
        <p className="rounded-xl bg-warm-50 p-3 text-warm-700">
          No active consents granted in this session yet.
        </p>
      ) : (
        <ul className="space-y-2">
          {consentLedger.map((entry) => (
            <li
              key={entry.id}
              className="rounded-xl border border-warm-200 bg-warm-50 p-2.5"
            >
              <div className="flex justify-between font-semibold">
                <span>{entry.scope}</span>
                <span className={entry.revokedAt ? 'text-red-700' : 'text-tealcalm-700'}>
                  {entry.revokedAt ? 'Revoked' : 'Active'}
                </span>
              </div>
              <div className="text-[11px] text-warm-700">
                To: {entry.recipientName} · {new Date(entry.grantedAt).toLocaleString()}
              </div>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        data-testid="withdraw-consent-btn"
        onClick={() => void handleWithdrawAll()}
        className="touch-target inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-red-700 px-4 py-2.5 font-bold text-white"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
        Withdraw Consent and Delete
      </button>

      {withdrawnMsg && (
        <p className="font-semibold text-red-800">{withdrawnMsg}</p>
      )}
    </section>
  );
}
