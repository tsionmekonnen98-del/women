'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { PhoneCall, MapPin, ShieldCheck, Send, CheckCircle2, Info } from 'lucide-react';
import { ALL_EMERGENCY_CONTACTS, EMERGENCY_CONFIG } from '@/config/emergency';
import {
  DEMO_DIRECTORY_SERVICES,
  ETHIOPIA_REGIONS,
  filterDirectoryServices,
  type DirectoryService,
  type LanguageCode,
  type ServiceCategory,
} from '@/lib/directory-data';
import {
  deriveCaseKeys,
  generateCaseCode,
  generateDemoRsaKeyPair,
  generateSecretPhrase,
  hybridEncryptPacket,
} from '@/lib/crypto';
import { useSafeStore } from '@/lib/store';

const DirectoryMap = dynamic(() => import('@/components/DirectoryMap'), {
  ssr: false,
  loading: () => (
    <div className="rounded-xl border border-warm-200 bg-white p-6 text-center text-xs text-warm-700">
      Loading map...
    </div>
  ),
});

export default function GetHelpPage() {
  const userLanguage = useSafeStore((s) => s.language);
  const addConsentEntry = useSafeStore((s) => s.addConsentEntry);
  const retentionDays = useSafeStore((s) => s.retentionDays);

  const [serviceFilter, setServiceFilter] = useState<ServiceCategory | 'all'>('all');
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [langFilter, setLangFilter] = useState<LanguageCode | 'all'>('all');
  const [freeOnly, setFreeOnly] = useState(false);
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [minorOnly, setMinorOnly] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const [referralTarget, setReferralTarget] = useState<DirectoryService | null>(null);
  const [referralResult, setReferralResult] = useState<string>('');
  const [sending, setSending] = useState(false);

  const results = useMemo(
    () =>
      filterDirectoryServices(DEMO_DIRECTORY_SERVICES, {
        serviceType: serviceFilter,
        region: regionFilter,
        language: langFilter,
        freeOnly,
        accessibleOnly,
        isMinor: minorOnly,
      }),
    [serviceFilter, regionFilter, langFilter, freeOnly, accessibleOnly, minorOnly]
  );

  const handleSendMinimalReferral = async (svc: DirectoryService) => {
    setSending(true);
    setReferralResult('');
    try {
      const caseCode = generateCaseCode();
      const phrase = generateSecretPhrase();
      const { verifierHash } = await deriveCaseKeys(caseCode, phrase);
      const kp = await generateDemoRsaKeyPair();
      const packet = {
        serviceType: svc.serviceTypes[0],
        region: svc.region,
        language: userLanguage,
        contactPreference: 'Anonymous code',
        urgency: 'Standard',
      };
      const hybrid = await hybridEncryptPacket(kp.publicKeyJwk, packet);

      const res = await fetch('/api/referrals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportId: null,
          verifierHash,
          partnerId: svc.id,
          partnerName: svc.name,
          serviceType: svc.serviceTypes[0],
          encryptedPacket: hybrid.encryptedPacket,
          wrappedKey: hybrid.wrappedKey,
          iv: hybrid.iv,
          demoSummary: packet,
        }),
      });
      if (!res.ok) throw new Error('Referral failed');
      addConsentEntry({
        id: `consent-${Date.now()}`,
        scope: `Directory referral (${svc.serviceTypes[0]})`,
        recipientName: svc.name,
        grantedAt: new Date().toISOString(),
        retentionDays,
      });
      setReferralResult(
        `SIMULATED referral encrypted & sent to ${svc.name}. Ref code: ${caseCode}`
      );
      setReferralTarget(null);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-warm-900">Get Help Directory</h1>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
            DEMO DATA
          </span>
        </div>
        <p className="text-xs text-warm-700">
          Free and public services always appear first. List view is default so map tiles never leak your coarse location unless you opt in.
        </p>
      </div>

      {/* Emergency contacts from central config */}
      <section aria-label="Emergency helplines" className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-bold uppercase tracking-wide text-warm-700">
            Immediate Helplines
          </h2>
          <span className="text-[10px] font-semibold text-red-700">
            {EMERGENCY_CONFIG.verifyNotice}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2">
          {ALL_EMERGENCY_CONTACTS.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between rounded-xl border border-warm-200 bg-white p-3"
            >
              <div className="min-w-0 pr-2">
                <p className="text-sm font-bold text-warm-900">{c.defaultLabel}</p>
                <p className="text-[11px] text-warm-700">{c.availability}</p>
              </div>
              <a
                href={c.telHref}
                className="touch-target inline-flex shrink-0 items-center gap-1 rounded-xl bg-plum-700 px-3 py-2 text-xs font-bold text-white"
              >
                <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                {c.number}
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-warm-200 bg-white p-3.5 space-y-2.5">
        <div className="grid grid-cols-3 gap-2 text-xs">
          <select
            aria-label="Filter by service"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value as ServiceCategory | 'all')}
            className="touch-target rounded-xl border border-warm-300 bg-white px-2 py-2"
          >
            <option value="all">All Services</option>
            <option value="medical">Medical</option>
            <option value="shelter">Shelter</option>
            <option value="legal">Legal</option>
            <option value="psychosocial">Counselling</option>
            <option value="child_protection">Child Safe</option>
          </select>

          <select
            aria-label="Filter by region"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="touch-target rounded-xl border border-warm-300 bg-white px-2 py-2"
          >
            <option value="all">All Regions</option>
            {ETHIOPIA_REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by language"
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value as LanguageCode | 'all')}
            className="touch-target rounded-xl border border-warm-300 bg-white px-2 py-2"
          >
            <option value="all">Any Language</option>
            <option value="am">አማርኛ</option>
            <option value="om">Afaan Oromoo</option>
            <option value="ti">ትግርኛ</option>
            <option value="en">English</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-warm-200 px-2.5 py-1.5">
            <input
              type="checkbox"
              checked={freeOnly}
              onChange={(e) => setFreeOnly(e.target.checked)}
              className="h-4 w-4 accent-tealcalm-600"
            />
            Free only
          </label>
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-warm-200 px-2.5 py-1.5">
            <input
              type="checkbox"
              checked={accessibleOnly}
              onChange={(e) => setAccessibleOnly(e.target.checked)}
              className="h-4 w-4 accent-tealcalm-600"
            />
            Accessible
          </label>
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-warm-200 px-2.5 py-1.5">
            <input
              type="checkbox"
              checked={minorOnly}
              onChange={(e) => setMinorOnly(e.target.checked)}
              className="h-4 w-4 accent-tealcalm-600"
            />
            Under-18 Safe
          </label>
          <button
            type="button"
            onClick={() => setShowMap((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-plum-200 bg-plum-50 px-2.5 py-1.5 font-medium text-plum-800"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {showMap ? 'List View (Default)' : 'Opt-in Map View'}
          </button>
        </div>

        {showMap && (
          <div className="space-y-2">
            <p className="flex items-center gap-1 text-[11px] text-amber-800">
              <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Map tiles fetch from OpenStreetMap and may reveal coarse city/region interest.
            </p>
            <DirectoryMap services={results} />
          </div>
        )}
      </section>

      {referralResult && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-tealcalm-500/40 bg-tealcalm-50 p-3 text-xs text-tealcalm-700"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{referralResult}</span>
        </div>
      )}

      {/* Results list (strictly FREE FIRST) */}
      <ul className="space-y-3" aria-label="Directory services">
        {results.map((svc) => (
          <li
            key={svc.id}
            data-testid={`dir-item-${svc.id}`}
            className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      svc.isFree
                        ? 'bg-tealcalm-100 text-tealcalm-700'
                        : 'bg-warm-200 text-warm-900'
                    }`}
                  >
                    {svc.costLabel}
                  </span>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-900">
                    DEMO DATA
                  </span>
                </div>
                <h3 className="mt-1 text-base font-bold text-warm-900">{svc.name}</h3>
                <p className="text-xs text-warm-700">
                  {svc.organization} · {svc.city}, {svc.region}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 text-[11px] text-warm-800">
              <span className="rounded bg-warm-100 px-2 py-0.5">
                Services: {svc.serviceTypes.join(', ')}
              </span>
              <span className="rounded bg-warm-100 px-2 py-0.5">
                Languages: {svc.languages.join(', ').toUpperCase()}
              </span>
              <span className="rounded bg-warm-100 px-2 py-0.5">
                Hours: {svc.hours}
              </span>
            </div>

            <button
              type="button"
              data-testid={`refer-btn-${svc.id}`}
              onClick={() => setReferralTarget(svc)}
              className="touch-target inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-plum-300 bg-plum-50 px-3 py-2.5 text-xs font-semibold text-plum-900 hover:bg-plum-100"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              Request Consent-Based Referral (SIMULATED)
            </button>
          </li>
        ))}
      </ul>

      {/* Explicit Consent Preview Modal */}
      {referralTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm consent-based referral"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl space-y-3">
            <div className="flex items-center gap-2 text-tealcalm-700">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-base font-bold">Confirm Exactly What Is Shared</h2>
            </div>
            <p className="text-xs text-warm-700">
              Recipient: <strong>{referralTarget.name}</strong>
            </p>
            <pre className="overflow-x-auto rounded-xl bg-warm-50 p-3 text-[11px] text-warm-900">
{JSON.stringify(
  {
    serviceType: referralTarget.serviceTypes[0],
    region: referralTarget.region,
    language: userLanguage,
    contactPreference: 'Anonymous code',
    urgency: 'Standard',
    narrativeIncluded: false,
  },
  null,
  2
)}
            </pre>
            <p className="text-[11px] text-warm-700">
              Packet is hybrid-encrypted to the partner’s public key. In this demo, submission is marked <strong>SIMULATED</strong>.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setReferralTarget(null)}
                className="touch-target flex-1 rounded-xl border border-warm-300 px-3 py-2.5 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={sending}
                data-testid="confirm-referral-btn"
                onClick={() => void handleSendMinimalReferral(referralTarget)}
                className="touch-target flex-1 rounded-xl bg-plum-700 px-3 py-2.5 text-xs font-bold text-white"
              >
                {sending ? 'Encrypting...' : 'Send Encrypted Referral'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
