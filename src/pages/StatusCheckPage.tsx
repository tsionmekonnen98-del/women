import React, { useState } from 'react';
import { FolderSearch, CheckCircle2, Clock, Archive, Trash2 } from 'lucide-react';
import { useAppState } from '@/state/appState';
import { NumberPad } from '@/components/NumberPad';

export function StatusCheckPage() {
  const { lastCaseCode } = useAppState();
  const [code, setCode] = useState(lastCaseCode || '');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    caseCode: string;
    status: 'Received' | 'Connected' | 'Closed';
    region: string;
    expiresAt: string;
    consents: Array<{ id: string; what: string; who: string; when: string; revoked: boolean }>;
  } | null>(null);

  const checkStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    const res = await fetch('/api/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ caseCode: code.trim(), pin }),
    });
    if (!res.ok) {
      setError('Case code or PIN did not match.');
      return;
    }
    setResult(await res.json());
  };

  const handleWithdrawDelete = async () => {
    const res = await fetch('/api/status', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ caseCode: code.trim(), pin }),
    });
    if (res.ok) {
      setResult(null);
      setCode('');
      setPin('');
      setError('Report withdrawn and deleted.');
    }
  };

  return (
    <div className="space-y-4">
      <section className="rounded-3xl border border-plum/15 bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <FolderSearch className="h-5 w-5 text-teal" aria-hidden="true" />
          <h1 className="text-lg font-bold">Check Case Status</h1>
        </div>

        <form onSubmit={checkStatus} className="space-y-3">
          <input
            type="text"
            aria-label="Case code"
            data-testid="status-case-input"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Case code (e.g. TF-2026-101)"
            className="touch-target w-full rounded-2xl border border-plum/25 px-3 font-mono text-sm"
          />
          <NumberPad value={pin} onChange={setPin} label="Enter 4-digit PIN" />
          <button
            type="submit"
            disabled={!code.trim() || pin.length !== 4}
            data-testid="check-status-btn"
            className="touch-target w-full rounded-2xl bg-teal py-3.5 text-sm font-bold text-white disabled:opacity-50"
          >
            Check Status
          </button>
        </form>

        {error && <p className="text-xs font-bold text-emergency">{error}</p>}

        {result && (
          <div data-testid="status-result" className="rounded-2xl bg-sunrise/35 p-4 space-y-3">
            <div className="flex items-center gap-3">
              {result.status === 'Connected' ? (
                <CheckCircle2 className="h-10 w-10 text-teal" aria-hidden="true" />
              ) : result.status === 'Closed' ? (
                <Archive className="h-10 w-10 text-plum" aria-hidden="true" />
              ) : (
                <Clock className="h-10 w-10 text-orange" aria-hidden="true" />
              )}
              <div>
                <p className="text-xs font-bold uppercase">Status</p>
                <p className="text-xl font-bold text-plum">{result.status}</p>
                <p className="text-xs">
                  {result.caseCode} · {result.region}
                </p>
              </div>
            </div>

            {result.consents.length > 0 && (
              <div className="rounded-xl bg-white p-2.5 text-xs space-y-1">
                <p className="font-bold">Consent Ledger</p>
                {result.consents.map((c) => (
                  <p key={c.id}>
                    {c.what} → {c.who} ({c.revoked ? 'Revoked' : 'Active'})
                  </p>
                ))}
              </div>
            )}

            <button
              type="button"
              data-testid="withdraw-delete-btn"
              onClick={() => void handleWithdrawDelete()}
              className="touch-target flex w-full items-center justify-center gap-1.5 rounded-2xl bg-emergency py-3 text-xs font-bold text-white"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Withdraw Consent & Delete
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
