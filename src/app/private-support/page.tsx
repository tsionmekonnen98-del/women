'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Scale,
  ShieldCheck,
  Award,
  PhoneCall,
  Flag,
  BarChart3,
  UserPlus,
} from 'lucide-react';
import {
  calculatePlatformFee,
  DEMO_PROFESSIONALS,
  sortProfessionalsFreeFirst,
  type FeeModel,
  type MarketplaceProfessional,
  type ProfessionalRole,
} from '@/lib/marketplace-data';
import {
  deriveCaseKeys,
  generateCaseCode,
  generateDemoRsaKeyPair,
  generateSecretPhrase,
  hybridEncryptPacket,
} from '@/lib/crypto';
import { useSafeStore } from '@/lib/store';

interface BookingItem {
  id: string;
  bookingCode: string;
  professionalName: string;
  isProBono: boolean;
  sessionMode: string;
  status: 'requested' | 'accepted' | 'completed' | 'cancelled';
  ephemeralRoomToken: string;
  reportedProfessional: boolean;
}

interface LedgerItem {
  id: string;
  bookingCode: string;
  grossEtb: number;
  survivorFeeEtb: 0;
  platformFeeEtb: number;
  feeModel: string;
  voucherCovered: boolean;
  paymentStatus: string;
  descriptor: string;
}

export default function PrivateSupportPage() {
  const language = useSafeStore((s) => s.language);
  const addConsentEntry = useSafeStore((s) => s.addConsentEntry);

  const [tab, setTab] = useState<'find' | 'onboard' | 'revenue'>('find');
  const [roleFilter, setRoleFilter] = useState<ProfessionalRole | 'all'>('all');
  const [feeModel, setFeeModel] = useState<FeeModel>('percent_12');
  const [professionals, setProfessionals] =
    useState<MarketplaceProfessional[]>(DEMO_PROFESSIONALS);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [ledger, setLedger] = useState<LedgerItem[]>([]);

  // Booking consent modal state
  const [selectedPro, setSelectedPro] = useState<MarketplaceProfessional | null>(null);
  const [sessionMode, setSessionMode] = useState<'audio' | 'video' | 'in_person'>('audio');
  const [paymentMethod, setPaymentMethod] = useState<
    'pay_at_visit' | 'voucher' | 'simulated_mobile_money'
  >('pay_at_visit');
  const [voucherCode, setVoucherCode] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);

  // Professional onboarding demo state
  const [proName, setProName] = useState('');
  const [proRole, setProRole] = useState<ProfessionalRole>('lawyer');
  const [proPrice, setProPrice] = useState('0');
  const [proBonoSlots, setProBonoSlots] = useState('2');
  const [licVerified, setLicVerified] = useState(true);
  const [conductSigned, setConductSigned] = useState(true);
  const [confSigned, setConfSigned] = useState(true);
  const [onboardStatus, setOnboardStatus] = useState('');

  const loadData = useCallback(async () => {
    const res = await fetch('/api/bookings');
    if (res.ok) {
      const data = await res.json();
      setProfessionals(data.professionals ?? DEMO_PROFESSIONALS);
      setBookings(data.bookings ?? []);
      setLedger(data.ledger ?? []);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Strict FREE-FIRST sort invariant (Section 2 & 7)
  const visibleProfessionals = useMemo(() => {
    const filtered = professionals.filter(
      (p) => roleFilter === 'all' || p.role === roleFilter
    );
    return sortProfessionalsFreeFirst(filtered);
  }, [professionals, roleFilter]);

  const handleConfirmBooking = async () => {
    if (!selectedPro) return;
    setBookingBusy(true);
    try {
      const code = generateCaseCode();
      const phrase = generateSecretPhrase();
      const { verifierHash } = await deriveCaseKeys(code, phrase);
      const kp = await generateDemoRsaKeyPair();
      const minimalPacket = {
        roleNeeded: selectedPro.role,
        language,
        sessionMode,
        contactPreference: 'Anonymous booking code only',
      };
      const hybrid = await hybridEncryptPacket(kp.publicKeyJwk, minimalPacket);

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verifierHash,
          professionalId: selectedPro.id,
          encryptedPacket: hybrid.encryptedPacket,
          wrappedKey: hybrid.wrappedKey,
          iv: hybrid.iv,
          sessionMode,
          paymentMethod,
          voucherCode: voucherCode.trim() || undefined,
          feeModel,
        }),
      });
      if (res.ok) {
        addConsentEntry({
          id: `consent-bk-${Date.now()}`,
          scope: `Private Support Booking (${selectedPro.role})`,
          recipientName: selectedPro.displayName,
          grantedAt: new Date().toISOString(),
          retentionDays: 90,
        });
        setSelectedPro(null);
        setVoucherCode('');
        await loadData();
      }
    } finally {
      setBookingBusy(false);
    }
  };

  const updateBooking = async (
    id: string,
    patch: Partial<{
      status: BookingItem['status'];
      feedbackRating: number;
      reportedProfessional: boolean;
      reportReasonCode: string;
    }>
  ) => {
    await fetch('/api/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...patch }),
    });
    await loadData();
  };

  const handleApplyProfessional = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proName.trim()) return;
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'apply_professional',
        displayName: proName,
        role: proRole,
        priceEtb: Number(proPrice || 0),
        proBonoSlotsMonthly: Number(proBonoSlots || 0),
        licenseVerified: licVerified,
        conductSigned,
        confidentialitySigned: confSigned,
      }),
    });
    if (res.ok) {
      setOnboardStatus('Verified & listed in Marketplace (DEMO DATA).');
      setProName('');
      await loadData();
    }
  };

  const totalFees = ledger.reduce((acc, l) => acc + l.platformFeeEtb, 0);
  const totalVouchers = ledger.filter((l) => l.voucherCovered).length;
  const totalProBono = ledger.filter((l) => l.feeModel === 'pro_bono_zero').length;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-plum-200 bg-white p-4 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-plum-800">
            <Scale className="h-5 w-5" aria-hidden="true" />
            <h1 className="text-lg font-bold">Private Support Marketplace</h1>
          </div>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
            DEMO DATA · SIMULATED
          </span>
        </div>
        <p className="text-xs text-warm-700">
          Free & pro bono professionals always rank first. Survivors pay <strong>0 ETB</strong> platform fee; fees are transparent and never affect ranking.
        </p>
      </div>

      {/* Mode tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-warm-200/70 p-1 text-xs">
        <button
          type="button"
          onClick={() => setTab('find')}
          className={`touch-target rounded-lg px-2 py-2 font-semibold ${
            tab === 'find' ? 'bg-white text-plum-800 shadow-sm' : 'text-warm-800'
          }`}
        >
          Find Support
        </button>
        <button
          type="button"
          onClick={() => setTab('onboard')}
          className={`touch-target rounded-lg px-2 py-2 font-semibold ${
            tab === 'onboard' ? 'bg-white text-plum-800 shadow-sm' : 'text-warm-800'
          }`}
        >
          Pro Onboarding
        </button>
        <button
          type="button"
          onClick={() => setTab('revenue')}
          className={`touch-target rounded-lg px-2 py-2 font-semibold ${
            tab === 'revenue' ? 'bg-white text-plum-800 shadow-sm' : 'text-warm-800'
          }`}
        >
          Impact & Fees
        </button>
      </div>

      {tab === 'find' && (
        <div className="space-y-3">
          <div className="flex gap-2 text-xs">
            {(
              [
                ['all', 'Both'],
                ['lawyer', 'Lawyer'],
                ['counsellor', 'Counsellor'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setRoleFilter(val)}
                className={`touch-target flex-1 rounded-xl border px-3 py-2 font-semibold ${
                  roleFilter === val
                    ? 'border-plum-600 bg-plum-50 text-plum-900'
                    : 'border-warm-200 bg-white text-warm-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <ul className="space-y-3" aria-label="Verified professionals list">
            {visibleProfessionals.map((pro) => {
              const feePreview = calculatePlatformFee(
                pro.priceEtb,
                pro.priceEtb === 0,
                feeModel
              );
              return (
                <li
                  key={pro.id}
                  data-testid={`pro-card-${pro.id}`}
                  className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-2"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        pro.priceEtb === 0
                          ? 'bg-tealcalm-100 text-tealcalm-700'
                          : 'bg-plum-100 text-plum-800'
                      }`}
                    >
                      {pro.priceEtb === 0 ? 'FREE / PRO BONO' : `${pro.priceEtb} ETB (${pro.pricingTier})`}
                    </span>
                    {pro.trustedBadge && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-tealcalm-50 px-2 py-0.5 text-[10px] font-bold text-tealcalm-700">
                        <Award className="h-3 w-3" aria-hidden="true" />
                        Trusted ({pro.proBonoSlotsMonthly} free slots/mo)
                      </span>
                    )}
                  </div>

                  <h2 className="text-sm font-bold text-warm-900">{pro.displayName}</h2>
                  <div className="grid grid-cols-2 gap-1 text-[11px] text-warm-700">
                    <div>Wait: {pro.waitEstimate}</div>
                    <div>Modes: {pro.modes.join(', ')}</div>
                    <div>Languages: {pro.languages.join(', ').toUpperCase()}</div>
                    <div>Privacy: {pro.privacyNote}</div>
                  </div>
                  <p className="text-[11px] text-warm-700">
                    Survivor platform fee: <strong>0 ETB</strong> · Professional fee:{' '}
                    <strong>{feePreview.professionalPlatformFeeEtb} ETB</strong>
                  </p>

                  <button
                    type="button"
                    data-testid={`book-pro-${pro.id}`}
                    onClick={() => setSelectedPro(pro)}
                    className="touch-target w-full rounded-xl bg-plum-700 px-3 py-2.5 text-xs font-bold text-white"
                  >
                    Request Confidential Booking (SIMULATED)
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Active session bookings lifecycle */}
          {bookings.length > 0 && (
            <section className="rounded-2xl border border-warm-200 bg-white p-4 space-y-3">
              <h2 className="text-sm font-bold text-warm-900">
                Your Anonymous Bookings ({bookings.length})
              </h2>
              {bookings.map((bk) => (
                <div
                  key={bk.id}
                  data-testid={`booking-${bk.bookingCode}`}
                  className="rounded-xl border border-warm-200 bg-warm-50 p-3 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-plum-900">
                      {bk.bookingCode}
                    </span>
                    <span className="rounded-full bg-tealcalm-100 px-2 py-0.5 text-[10px] font-bold text-tealcalm-700">
                      {bk.status}
                    </span>
                  </div>
                  <p className="font-medium">{bk.professionalName}</p>
                  <div className="rounded-lg bg-white p-2 text-[11px] text-warm-700">
                    <PhoneCall className="mr-1 inline h-3.5 w-3.5 text-tealcalm-700" aria-hidden="true" />
                    Audio-first ephemeral room: <code>{bk.ephemeralRoomToken}</code> (No recording)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {bk.status === 'requested' && (
                      <button
                        type="button"
                        onClick={() => void updateBooking(bk.id, { status: 'accepted' })}
                        className="touch-target rounded-lg border border-warm-300 bg-white px-2.5 py-1 font-medium"
                      >
                        Simulate Pro Accept
                      </button>
                    )}
                    {bk.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() =>
                          void updateBooking(bk.id, { status: 'completed', feedbackRating: 5 })
                        }
                        className="touch-target rounded-lg bg-tealcalm-600 px-2.5 py-1 font-semibold text-white"
                      >
                        Mark Complete & Rate 5/5
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        void updateBooking(bk.id, {
                          reportedProfessional: true,
                          reportReasonCode: 'safety_concern',
                        })
                      }
                      className="touch-target inline-flex items-center gap-1 rounded-lg border border-red-300 bg-white px-2.5 py-1 font-medium text-red-700"
                    >
                      <Flag className="h-3 w-3" aria-hidden="true" />
                      {bk.reportedProfessional ? 'Flagged for Review' : 'Report Professional'}
                    </button>
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>
      )}

      {tab === 'onboard' && (
        <form
          onSubmit={handleApplyProfessional}
          className="rounded-2xl border border-warm-200 bg-white p-4 space-y-3 text-xs"
        >
          <div className="flex items-center gap-2 text-plum-800">
            <UserPlus className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-sm font-bold">Professional Verification Checklist (DEMO)</h2>
          </div>
          <input
            type="text"
            placeholder="Full name & title (e.g. Adv. Hanna Tesfaye)"
            value={proName}
            onChange={(e) => setProName(e.target.value)}
            className="touch-target w-full rounded-xl border border-warm-300 px-3 py-2"
          />
          <div className="grid grid-cols-3 gap-2">
            <select
              aria-label="Role"
              value={proRole}
              onChange={(e) => setProRole(e.target.value as ProfessionalRole)}
              className="touch-target rounded-xl border border-warm-300 px-2 py-2"
            >
              <option value="lawyer">Lawyer</option>
              <option value="counsellor">Counsellor</option>
            </select>
            <input
              type="number"
              aria-label="Session price ETB"
              value={proPrice}
              onChange={(e) => setProPrice(e.target.value)}
              placeholder="Price ETB"
              className="touch-target rounded-xl border border-warm-300 px-2 py-2"
            />
            <input
              type="number"
              aria-label="Pro bono slots per month"
              value={proBonoSlots}
              onChange={(e) => setProBonoSlots(e.target.value)}
              placeholder="Free slots"
              className="touch-target rounded-xl border border-warm-300 px-2 py-2"
            />
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={licVerified}
              onChange={(e) => setLicVerified(e.target.checked)}
              className="h-4 w-4 accent-plum-700"
            />
            License verified (Bar / EFDA demo checklist)
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={conductSigned}
              onChange={(e) => setConductSigned(e.target.checked)}
              className="h-4 w-4 accent-plum-700"
            />
            Signed trauma-informed Code of Conduct & no unsolicited outreach pledge
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={confSigned}
              onChange={(e) => setConfSigned(e.target.checked)}
              className="h-4 w-4 accent-plum-700"
            />
            Signed strict confidentiality agreement
          </label>
          <button
            type="submit"
            className="touch-target w-full rounded-xl bg-plum-700 px-4 py-2.5 font-bold text-white"
          >
            Approve & List Professional (DEMO)
          </button>
          {onboardStatus && <p className="font-semibold text-tealcalm-700">{onboardStatus}</p>}
        </form>
      )}

      {tab === 'revenue' && (
        <div className="space-y-3 text-xs">
          <div className="rounded-2xl border border-warm-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-plum-800">
                <BarChart3 className="h-5 w-5" aria-hidden="true" />
                <h2 className="text-sm font-bold">Revenue & Impact Dashboard</h2>
              </div>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                DEMO DATA
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-warm-50 p-2.5">
                <div className="text-base font-bold text-plum-900">{totalFees} ETB</div>
                <div className="text-[10px] text-warm-700">Platform Fees (Pro-paid)</div>
              </div>
              <div className="rounded-xl bg-tealcalm-50 p-2.5">
                <div className="text-base font-bold text-tealcalm-700">{totalProBono}</div>
                <div className="text-[10px] text-warm-700">Pro Bono Slots</div>
              </div>
              <div className="rounded-xl bg-plum-50 p-2.5">
                <div className="text-base font-bold text-plum-800">{totalVouchers}</div>
                <div className="text-[10px] text-warm-700">Sponsored Vouchers</div>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-warm-50 p-2.5">
              <span>Configurable fee model:</span>
              <select
                aria-label="Platform fee model"
                value={feeModel}
                onChange={(e) => setFeeModel(e.target.value as FeeModel)}
                className="rounded-lg border border-warm-300 bg-white px-2 py-1"
              >
                <option value="percent_12">12% of paid session</option>
                <option value="flat_150">Flat 150 ETB</option>
              </select>
            </div>
          </div>

          <div className="rounded-2xl border border-warm-200 bg-white p-4 space-y-2">
            <h3 className="font-bold text-warm-900">Transparent Ledger Entries (SIMULATED)</h3>
            <ul className="divide-y divide-warm-200">
              {ledger.map((l) => (
                <li key={l.id} className="py-2 flex items-center justify-between">
                  <div>
                    <div className="font-mono font-semibold">{l.bookingCode}</div>
                    <div className="text-[10px] text-warm-700">
                      {l.descriptor} · {l.feeModel}
                    </div>
                  </div>
                  <div className="text-right">
                    <div>Gross: {l.grossEtb} ETB</div>
                    <div className="text-[10px] text-tealcalm-700">
                      Survivor fee: 0 · Pro fee: {l.platformFeeEtb} ETB
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Consent & Payment Modal */}
      {selectedPro && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm private support booking"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl space-y-3 text-xs">
            <div className="flex items-center gap-2 text-tealcalm-700">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-base font-bold">Booking Consent & Privacy</h2>
            </div>
            <p>
              Booking with: <strong>{selectedPro.displayName}</strong>
            </p>
            <p className="rounded-xl bg-warm-50 p-2.5 text-warm-800">
              Exact packet shared (hybrid-encrypted): role needed, preferred language ({language}), session mode, and an anonymous booking code. Professionals cannot contact you outside the platform without your consent.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Session mode"
                value={sessionMode}
                onChange={(e) => setSessionMode(e.target.value as typeof sessionMode)}
                className="touch-target rounded-xl border border-warm-300 px-2 py-2"
              >
                <option value="audio">Audio-first (Recommended)</option>
                <option value="video">Video</option>
                <option value="in_person">In-person</option>
              </select>
              <select
                aria-label="Payment method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)}
                className="touch-target rounded-xl border border-warm-300 px-2 py-2"
              >
                <option value="pay_at_visit">Pay at visit / Free</option>
                <option value="voucher">Sponsored Voucher</option>
                <option value="simulated_mobile_money">SIMULATED Mobile Money</option>
              </select>
            </div>
            {paymentMethod === 'voucher' && (
              <input
                type="text"
                placeholder="Voucher code (try NGOCARE2026)"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value)}
                className="touch-target w-full rounded-xl border border-warm-300 px-3 py-2 font-mono"
              />
            )}
            <p className="text-[11px] text-warm-700">
              No SMS receipts are sent to your phone. Neutral billing descriptor: <code>DN Consulting</code>.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedPro(null)}
                className="touch-target flex-1 rounded-xl border border-warm-300 px-3 py-2.5 font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={bookingBusy}
                data-testid="confirm-booking-btn"
                onClick={() => void handleConfirmBooking()}
                className="touch-target flex-1 rounded-xl bg-plum-700 px-3 py-2.5 font-bold text-white"
              >
                {bookingBusy ? 'Encrypting...' : 'Confirm Booking (SIMULATED)'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
