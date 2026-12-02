import React, { useCallback, useEffect, useState } from 'react';
import { Building2, Lock, ArrowLeft } from 'lucide-react';
import { PartnerLogo } from '@/components/PartnerLogo';

interface PartnerReferral {
  id: string;
  caseCode: string;
  partnerName: string;
  serviceType: string;
  consentedPacket: {
    serviceType: string;
    region: string;
    contactPref: string;
    urgency: string;
  };
  status: 'Received' | 'Connected' | 'Closed';
}

interface OutboxItem {
  id: string;
  message: string;
  createdAt: string;
}

export function PartnerPage() {
  const [password, setPassword] = useState('');
  const [authedPassword, setAuthedPassword] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [referrals, setReferrals] = useState<PartnerReferral[]>([]);
  const [outbox, setOutbox] = useState<OutboxItem[]>([]);

  const load = useCallback(async (pw: string) => {
    const res = await fetch('/api/partner/overview', {
      headers: { 'x-partner-password': pw },
    });
    if (!res.ok) {
      setErr('Wrong demo password (see DEMO_CHEATSHEET.md: tesfa-partner-2026)');
      return false;
    }
    const data = await res.json();
    setReferrals(data.referrals ?? []);
    setOutbox(data.outbox ?? []);
    setErr('');
    return true;
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await load(password)) {
      setAuthedPassword(password);
    }
  };

  useEffect(() => {
    if (!authedPassword) return;
    const id = window.setInterval(() => void load(authedPassword), 5000);
    return () => window.clearInterval(id);
  }, [authedPassword, load]);

  const updateStatus = async (
    id: string,
    status: 'Received' | 'Connected' | 'Closed'
  ) => {
    if (!authedPassword) return;
    await fetch(`/api/partner/referrals/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-partner-password': authedPassword,
      },
      body: JSON.stringify({ status }),
    });
    await load(authedPassword);
  };

  return (
    <div className="mx-auto min-h-screen max-w-2xl bg-cream p-4 text-plum space-y-4">
      <a href="/" className="inline-flex items-center gap-1.5 text-xs font-bold underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to app
      </a>

      {!authedPassword ? (
        <form
          onSubmit={handleLogin}
          className="rounded-3xl border border-plum/15 bg-white p-5 shadow-sm space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-6 w-6 text-plum" aria-hidden="true" />
              <h1 className="text-lg font-bold">Partner Referral Inbox</h1>
            </div>
            <span className="rounded-full bg-sunrise px-2.5 py-0.5 text-[10px] font-bold">
              DEMO DATA
            </span>
          </div>
          <p className="text-xs">
            Partners see ONLY the minimal consented packet (service, region, contact preference, urgency). Never names or narratives.
          </p>
          <input
            type="password"
            aria-label="Partner demo password"
            data-testid="partner-pw-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Demo password (tesfa-partner-2026)"
            className="touch-target w-full rounded-2xl border border-plum/25 px-3 text-sm"
          />
          {err && <p className="text-xs font-bold text-emergency">{err}</p>}
          <div className="flex gap-2">
            <button
              type="submit"
              data-testid="partner-login-btn"
              className="touch-target flex-1 rounded-2xl bg-teal py-3 text-sm font-bold text-white"
            >
              Sign In
            </button>
            <button
              type="button"
              data-testid="partner-quick-fill"
              onClick={async () => {
                setPassword('tesfa-partner-2026');
                if (await load('tesfa-partner-2026')) {
                  setAuthedPassword('tesfa-partner-2026');
                }
              }}
              className="touch-target rounded-2xl border border-plum/20 bg-cream px-3 text-xs font-bold"
            >
              Demo Sign-In
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex items-center justify-between rounded-3xl border border-plum/15 bg-white p-4">
            <div>
              <span className="rounded-full bg-sunrise px-2 py-0.5 text-[10px] font-bold">
                DEMO DATA
              </span>
              <h1 className="mt-1 text-lg font-bold">Partner Inbox ({referrals.length})</h1>
            </div>
            <button
              type="button"
              onClick={() => setAuthedPassword(null)}
              className="touch-target rounded-xl border border-plum/20 px-3 text-xs font-bold"
            >
              Sign out
            </button>
          </div>

          <section className="space-y-2.5">
            {referrals.map((ref) => (
              <div
                key={ref.id}
                data-testid={`partner-ref-${ref.caseCode}`}
                className="rounded-3xl border border-plum/15 bg-white p-4 shadow-sm space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold">
                    {ref.caseCode} · {ref.partnerName}
                  </span>
                  <span className="rounded-full bg-teal px-2.5 py-0.5 text-[10px] font-bold text-white">
                    {ref.status}
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-cream p-2.5">
                  <Lock className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                  <span>
                    Packet: {ref.consentedPacket.serviceType} · {ref.consentedPacket.region} ·{' '}
                    {ref.consentedPacket.contactPref} · {ref.consentedPacket.urgency}
                  </span>
                </div>
                <div className="flex gap-2">
                  {(['Received', 'Connected', 'Closed'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      data-testid={`set-status-${ref.caseCode}-${st}`}
                      onClick={() => void updateStatus(ref.id, st)}
                      className="touch-target rounded-xl border border-plum/20 bg-cream px-3 py-1.5 font-bold hover:bg-sunrise/40"
                    >
                      Mark {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <section className="rounded-3xl border border-orange/30 bg-white p-4 space-y-2 text-xs">
            <h2 className="font-bold">SIMULATED Check-in Outbox ({outbox.length})</h2>
            {outbox.length === 0 ? (
              <p>No missed check-ins yet.</p>
            ) : (
              outbox.map((o) => (
                <p key={o.id} className="rounded-xl bg-cream p-2 font-mono text-[11px]">
                  {o.message}
                </p>
              ))
            )}
          </section>
        </>
      )}

      {/* Section 9: Enat Bank logo shown ONLY on Money header, /partner footer, and pitch slides */}
      <footer className="flex justify-center border-t border-plum/15 pt-4">
        <PartnerLogo />
      </footer>
    </div>
  );
}
