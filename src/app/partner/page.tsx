'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Building2, Lock, CheckCircle2, FileText, ArrowLeft } from 'lucide-react';

const GapMapCharts = dynamic(
  () => import('@/components/GapMapCharts').then((m) => m.GapMapCharts),
  { ssr: false }
);

interface PartnerReferral {
  id: string;
  partnerName: string;
  serviceType: string;
  encryptedPacket: string;
  status: 'pending' | 'accepted' | 'completed' | 'closed';
  demoSummary?: {
    serviceType: string;
    region: string;
    language: string;
    contactPreference: string;
    urgency: string;
  };
  createdAt: string;
}

interface AuditEntry {
  id: string;
  actorRole: string;
  actorId: string;
  action: string;
  targetTable: string;
  targetId: string;
  createdAt: string;
}

interface OutboxAlert {
  id: string;
  checkinId: string;
  kind: string;
  message: string;
  createdAt: string;
  simulated: true;
}

export default function PartnerInboxPage() {
  const [role, setRole] = useState<'partner' | 'admin' | null>(null);
  const [referrals, setReferrals] = useState<PartnerReferral[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [outboxAlerts, setOutboxAlerts] = useState<OutboxAlert[]>([]);
  const [loading, setLoading] = useState(false);

  const loadInbox = useCallback(async (activeRole: 'partner' | 'admin') => {
    setLoading(true);
    try {
      const [refRes, outRes] = await Promise.all([
        fetch('/api/referrals', { headers: { 'x-demo-role': activeRole } }),
        fetch('/api/outbox'),
      ]);
      if (refRes.ok) {
        const data = await refRes.json();
        setReferrals(data.referrals ?? []);
        setAuditLogs(data.auditLogs ?? []);
      }
      if (outRes.ok) {
        const outData = await outRes.json();
        setOutboxAlerts(outData.outbox ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!role) return;
    void loadInbox(role);
    const timer = window.setInterval(() => void loadInbox(role), 10_000);
    return () => window.clearInterval(timer);
  }, [role, loadInbox]);

  const updateStatus = async (
    id: string,
    status: PartnerReferral['status']
  ) => {
    if (!role) return;
    await fetch('/api/referrals', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-demo-role': role,
      },
      body: JSON.stringify({
        id,
        status,
        actorId: role === 'admin' ? 'admin-demo' : 'partner-osc-gandhi',
      }),
    });
    await loadInbox(role);
  };

  if (!role) {
    return (
      <div className="space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-plum-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to app
        </Link>
        <div className="rounded-2xl border border-warm-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-6 w-6 text-plum-700" aria-hidden="true" />
              <h1 className="text-lg font-bold text-warm-900">
                Partner & Admin Inbox
              </h1>
            </div>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
              DEMO DATA
            </span>
          </div>
          <p className="text-xs text-warm-700">
            Role-based access (Supabase Auth in production). Partners see ONLY the minimal consented packet—never full survivor narratives or perpetrator identifiers.
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              data-testid="partner-demo-login"
              onClick={() => setRole('partner')}
              className="touch-target rounded-xl bg-plum-700 px-4 py-3 text-sm font-semibold text-white"
            >
              Sign in as Verified Partner (DEMO)
            </button>
            <button
              type="button"
              onClick={() => setRole('admin')}
              className="touch-target rounded-xl border border-plum-300 bg-plum-50 px-4 py-3 text-sm font-semibold text-plum-900"
            >
              Sign in as Admin (DEMO)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-warm-200 bg-white p-4">
        <div>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
            DEMO DATA · {role.toUpperCase()}
          </span>
          <h1 className="mt-1 text-lg font-bold text-warm-900">Partner Referral Inbox</h1>
        </div>
        <button
          type="button"
          onClick={() => setRole(null)}
          className="touch-target rounded-xl border border-warm-300 px-3 py-2 text-xs font-medium"
        >
          Sign out
        </button>
      </div>

      {loading && <p className="text-xs text-warm-700">Refreshing inbox...</p>}

      <section className="space-y-2.5">
        <h2 className="text-sm font-bold text-warm-900">
          Consented Minimal Referral Packets ({referrals.length})
        </h2>
        {referrals.map((ref) => (
          <div
            key={ref.id}
            data-testid={`partner-ref-${ref.id}`}
            className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-plum-800">
                {ref.partnerName}
              </span>
              <span className="rounded-full bg-tealcalm-100 px-2.5 py-0.5 text-[11px] font-semibold text-tealcalm-700">
                {ref.status}
              </span>
            </div>

            {ref.demoSummary ? (
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-warm-50 p-3 text-xs">
                <div>Service: <strong>{ref.demoSummary.serviceType}</strong></div>
                <div>Region: <strong>{ref.demoSummary.region}</strong></div>
                <div>Language: <strong>{ref.demoSummary.language}</strong></div>
                <div>Urgency: <strong>{ref.demoSummary.urgency}</strong></div>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-xl bg-warm-100 p-3 text-xs text-warm-700">
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>Packet purged on closure or sealed ({ref.encryptedPacket.slice(0, 22)})</span>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {(['accepted', 'completed', 'closed'] as const).map((next) => (
                <button
                  key={next}
                  type="button"
                  onClick={() => void updateStatus(ref.id, next)}
                  className="touch-target rounded-lg border border-warm-300 bg-white px-3 py-1.5 text-xs font-medium text-warm-900 hover:bg-warm-100"
                >
                  Mark {next}
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* SIMULATED Check-in Missed / Duress Outbox */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-amber-950">
            SIMULATED Check-in Outbox ({outboxAlerts.length})
          </h2>
          <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-950">
            SIMULATED · 10s poll
          </span>
        </div>
        {outboxAlerts.length === 0 ? (
          <p className="text-xs text-amber-900">
            No missed or duress check-ins yet. Start a 20s DEMO timer on Check-in to watch an alert appear here.
          </p>
        ) : (
          <ul className="space-y-1.5 text-xs">
            {outboxAlerts.map((a) => (
              <li key={a.id} className="rounded-xl bg-white p-2.5 font-mono text-[11px] text-warm-900">
                {a.message}
              </li>
            ))}
          </ul>
        )}
      </section>

      <GapMapCharts />

      <section className="rounded-2xl border border-warm-200 bg-white p-4 space-y-2">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-plum-700" aria-hidden="true" />
          <h2 className="text-sm font-bold text-warm-900">Audit Log (Zero Survivor PII)</h2>
        </div>
        <ul className="divide-y divide-warm-200 text-xs">
          {auditLogs.map((log) => (
            <li key={log.id} className="flex items-center justify-between py-2">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-tealcalm-600" aria-hidden="true" />
                <strong>{log.action}</strong> ({log.actorId})
              </span>
              <span className="text-warm-700">
                {new Date(log.createdAt).toLocaleTimeString()}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
