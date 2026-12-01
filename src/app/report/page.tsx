'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  FileLock2,
  ShieldCheck,
  Mic,
  MicOff,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  Copy,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  DEMO_DIRECTORY_SERVICES,
  ETHIOPIA_REGIONS,
  type ServiceCategory,
} from '@/lib/directory-data';
import {
  deriveCaseKeys,
  encryptJson,
  generateCaseCode,
  generateDemoRsaKeyPair,
  generateSecretPhrase,
  hybridEncryptPacket,
  stripImageExif,
} from '@/lib/crypto';
import { useSafeStore } from '@/lib/store';

export default function ReportPage() {
  const { t } = useTranslation();
  const language = useSafeStore((s) => s.language);
  const retentionDays = useSafeStore((s) => s.retentionDays);
  const addSessionCase = useSafeStore((s) => s.addSessionCase);
  const addConsentEntry = useSafeStore((s) => s.addConsentEntry);

  const [isMinor, setIsMinor] = useState(false);
  const [incidentCode, setIncidentCode] = useState<
    'physical' | 'sexual' | 'emotional' | 'economic' | 'online' | 'other'
  >('physical');
  const [setting, setSetting] = useState<
    'home' | 'workplace' | 'school' | 'online' | 'public' | 'unspecified'
  >('home');
  const [relationshipCategory, setRelationshipCategory] = useState<
    'partner' | 'family' | 'colleague' | 'stranger' | 'unknown'
  >('partner');
  const [timeBand, setTimeBand] = useState<
    'morning' | 'afternoon' | 'evening' | 'night' | 'unknown'
  >('evening');
  const [region, setRegion] = useState<string>('Addis Ababa');
  const [incidentDate, setIncidentDate] = useState('');
  const [narrative, setNarrative] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [gpsEnabled, setGpsEnabled] = useState(false);
  const [gpsCoords, setGpsCoords] = useState<string | null>(null);
  const [stayAnonymous, setStayAnonymous] = useState(true);
  const [sanitizedPhoto, setSanitizedPhoto] = useState<{
    cleanDataUrl: string;
    stripped: boolean;
    sizeBytes: number;
  } | null>(null);

  const [consentedServices, setConsentedServices] = useState<ServiceCategory[]>([
    'medical',
  ]);
  const [shareNarrativeExplicitly, setShareNarrativeExplicitly] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<{
    caseCode: string;
    secretPhrase: string;
    verifierHash: string;
    expiresAt: string;
    referralCount: number;
  } | null>(null);

  const toggleService = (svc: ServiceCategory) => {
    setConsentedServices((prev) =>
      prev.includes(svc) ? prev.filter((s) => s !== svc) : [...prev, svc]
    );
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const cleaned = await stripImageExif(file);
      setSanitizedPhoto(cleaned);
    } catch {
      setError('Could not process image safely. You can continue without a photo.');
    }
  };

  const handleVoiceToggle = () => {
    if (!voiceEnabled) {
      setVoiceEnabled(true);
      return;
    }
    setVoiceEnabled(false);
    setIsListening(false);
  };

  const startVoiceDictation = () => {
    if (!voiceEnabled || typeof window === 'undefined') return;
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
    if (!SpeechRec) {
      setError('Speech-to-text is unavailable in this browser. Please type instead.');
      return;
    }
    try {
      const rec = new (SpeechRec as new () => {
        lang: string;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        start: () => void;
      })();
      rec.lang = language === 'am' ? 'am-ET' : 'en-US';
      setIsListening(true);
      rec.onresult = (ev) => {
        const text = ev.results?.[0]?.[0]?.transcript ?? '';
        if (text) setNarrative((prev) => `${prev} ${text}`.trim());
      };
      rec.onend = () => setIsListening(false);
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleGpsOptIn = () => {
    if (gpsEnabled) {
      setGpsEnabled(false);
      setGpsCoords(null);
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsEnabled(true);
          setGpsCoords(
            `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`
          );
        },
        () => {
          setError('Location permission declined. Manual region is enough.');
        }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const caseCode = generateCaseCode();
      const secretPhrase = generateSecretPhrase();
      const { verifierHash, aesKey, saltB64 } = await deriveCaseKeys(
        caseCode,
        secretPhrase
      );

      // Layer 1: Full narrative + sanitized photo encrypted locally ONLY
      const privatePayload = {
        incidentCode,
        incidentDate: incidentDate || null,
        narrative: narrative.trim() || null,
        gpsCoords: gpsEnabled ? gpsCoords : null,
        hasSanitizedPhoto: Boolean(sanitizedPhoto),
        photoDataUrl: sanitizedPhoto?.cleanDataUrl ?? null,
        stayAnonymous,
        isMinor,
        createdAt: new Date().toISOString(),
      };
      const encrypted = await encryptJson(aesKey, privatePayload);

      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verifierHash,
          ciphertext: encrypted.ciphertext,
          iv: encrypted.iv,
          salt: saltB64,
          incidentCode,
          setting,
          relationshipCategory,
          timeBand,
          region,
          isMinor,
          retentionDays,
        }),
      });

      if (!res.ok) {
        throw new Error('Could not save encrypted report');
      }
      const saved = (await res.json()) as { id: string; expiresAt: string };

      // Layer 2: Two-layer minimal consented referral packets (hybrid-encrypted)
      const servicesToRoute = isMinor
        ? Array.from(new Set<ServiceCategory>([...consentedServices, 'child_protection']))
        : consentedServices;

      let referralCount = 0;
      for (const svc of servicesToRoute) {
        const partner =
          DEMO_DIRECTORY_SERVICES.find(
            (p) =>
              p.isFree &&
              p.serviceTypes.includes(svc) &&
              (!isMinor || p.isChildSafe)
          ) ||
          DEMO_DIRECTORY_SERVICES.find((p) => p.serviceTypes.includes(svc));

        if (!partner) continue;

        const minimalPacket = {
          serviceType: svc,
          region,
          language,
          contactPreference: stayAnonymous
            ? 'Anonymous case-code status check'
            : 'Survivor-initiated contact',
          urgency: 'Prompt support requested',
          optionalNarrative: shareNarrativeExplicitly ? narrative.trim() : undefined,
        };

        const kp = await generateDemoRsaKeyPair();
        const hybrid = await hybridEncryptPacket(kp.publicKeyJwk, minimalPacket);

        const refRes = await fetch('/api/referrals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            reportId: saved.id,
            verifierHash,
            partnerId: partner.id,
            partnerName: partner.name,
            serviceType: svc,
            encryptedPacket: hybrid.encryptedPacket,
            wrappedKey: hybrid.wrappedKey,
            iv: hybrid.iv,
            demoSummary: {
              serviceType: svc,
              region,
              language,
              contactPreference: minimalPacket.contactPreference,
              urgency: minimalPacket.urgency,
            },
          }),
        });
        if (refRes.ok) {
          referralCount++;
          addConsentEntry({
            id: `consent-${Date.now()}-${svc}`,
            scope: `Minimal referral (${svc})`,
            recipientName: partner.name,
            grantedAt: new Date().toISOString(),
            retentionDays,
          });
        }
      }

      addSessionCase({
        caseCode,
        verifierHash,
        saltB64,
        incidentCode,
        region,
        isMinor,
        status: 'submitted',
        createdAt: new Date().toISOString(),
        retentionDays,
        selectedServices: servicesToRoute,
      });

      setReceipt({
        caseCode,
        secretPhrase,
        verifierHash,
        expiresAt: saved.expiresAt,
        referralCount,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission error');
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div className="space-y-4">
        <section className="rounded-2xl border border-tealcalm-500/40 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-tealcalm-700">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            <h1 className="text-lg font-bold">Encrypted Report Saved</h1>
          </div>
          <p className="text-xs text-warm-700">
            Only ciphertext and a zero-knowledge verifier were sent. Write down or memorise your Case Code and Secret Phrase—nobody else can recover them.
          </p>

          <div className="rounded-xl border border-plum-200 bg-plum-50 p-4 space-y-2">
            <div>
              <p className="text-[11px] font-semibold uppercase text-plum-800">
                Case Code
              </p>
              <p
                data-testid="receipt-case-code"
                className="font-mono text-lg font-bold text-plum-900"
              >
                {receipt.caseCode}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase text-plum-800">
                Secret Phrase
              </p>
              <p
                data-testid="receipt-secret-phrase"
                className="font-mono text-base font-bold text-plum-900"
              >
                {receipt.secretPhrase}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                void navigator.clipboard?.writeText(
                  `${receipt.caseCode} | ${receipt.secretPhrase}`
                )
              }
              className="touch-target inline-flex items-center gap-1.5 rounded-lg border border-plum-300 bg-white px-3 py-1.5 text-xs font-medium text-plum-800"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy temporarily
            </button>
          </div>

          <p className="text-xs text-warm-700">
            Consented minimal referrals sent (SIMULATED/DEMO):{' '}
            <strong>{receipt.referralCount}</strong> · Auto-deletes after{' '}
            <strong>{retentionDays} days</strong>.
          </p>

          <div className="flex gap-2">
            <Link
              href="/my-plan"
              className="touch-target flex-1 rounded-xl bg-plum-700 px-4 py-3 text-center text-sm font-semibold text-white"
            >
              Check Case Status
            </Link>
            <Link
              href="/get-help"
              className="touch-target flex-1 rounded-xl border border-warm-300 px-4 py-3 text-center text-sm font-medium text-warm-900"
            >
              Directory
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-2xl border border-plum-200 bg-plum-50 p-4 space-y-1.5">
        <div className="flex items-center gap-2 text-plum-900">
          <FileLock2 className="h-5 w-5" aria-hidden="true" />
          <h1 className="text-lg font-bold">{t('report.title')}</h1>
        </div>
        <p className="text-xs text-plum-800">{t('report.subtitle')}</p>
        <p className="text-[11px] font-medium text-tealcalm-700">
          Police reporting is never required. Every field below is optional.
        </p>
      </div>

      {/* Section 13.12 Minor Age Gate */}
      <div className="rounded-2xl border border-warm-200 bg-white p-4 space-y-2">
        <label className="flex items-center justify-between gap-3 text-sm font-semibold text-warm-900">
          <span>I am under 18 years old</span>
          <input
            type="checkbox"
            data-testid="minor-toggle"
            checked={isMinor}
            onChange={(e) => setIsMinor(e.target.checked)}
            className="h-5 w-5 accent-plum-700"
          />
        </label>
        {isMinor && (
          <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
            {t('report.minorNotice')}
          </p>
        )}
      </div>

      {/* Structured Non-Identifying Fields */}
      <section className="rounded-2xl border border-warm-200 bg-white p-4 space-y-3">
        <h2 className="text-sm font-bold text-warm-900">1. What kind of support or event?</h2>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="incident-type" className="block text-xs font-medium text-warm-700">
              Incident type
            </label>
            <select
              id="incident-type"
              value={incidentCode}
              onChange={(e) =>
                setIncidentCode(e.target.value as typeof incidentCode)
              }
              className="touch-target mt-1 w-full rounded-xl border border-warm-300 bg-white px-2.5 py-2 text-xs"
            >
              <option value="physical">Physical harm</option>
              <option value="sexual">Sexual violence</option>
              <option value="emotional">Emotional / threats</option>
              <option value="economic">Economic control</option>
              <option value="online">Online harassment</option>
              <option value="other">Other / prefer not to say</option>
            </select>
          </div>

          <div>
            <label htmlFor="incident-setting" className="block text-xs font-medium text-warm-700">
              Setting
            </label>
            <select
              id="incident-setting"
              value={setting}
              onChange={(e) => setSetting(e.target.value as typeof setting)}
              className="touch-target mt-1 w-full rounded-xl border border-warm-300 bg-white px-2.5 py-2 text-xs"
            >
              <option value="home">Home</option>
              <option value="workplace">Workplace</option>
              <option value="school">School / university</option>
              <option value="online">Online</option>
              <option value="public">Public place</option>
              <option value="unspecified">Skip</option>
            </select>
          </div>

          <div>
            <label htmlFor="rel-cat" className="block text-xs font-medium text-warm-700">
              Relationship category
            </label>
            <select
              id="rel-cat"
              value={relationshipCategory}
              onChange={(e) =>
                setRelationshipCategory(e.target.value as typeof relationshipCategory)
              }
              className="touch-target mt-1 w-full rounded-xl border border-warm-300 bg-white px-2.5 py-2 text-xs"
            >
              <option value="partner">Partner / spouse</option>
              <option value="family">Family member</option>
              <option value="colleague">Colleague / teacher</option>
              <option value="stranger">Stranger</option>
              <option value="unknown">Prefer not to say</option>
            </select>
          </div>

          <div>
            <label htmlFor="time-band" className="block text-xs font-medium text-warm-700">
              Time of day
            </label>
            <select
              id="time-band"
              value={timeBand}
              onChange={(e) => setTimeBand(e.target.value as typeof timeBand)}
              className="touch-target mt-1 w-full rounded-xl border border-warm-300 bg-white px-2.5 py-2 text-xs"
            >
              <option value="morning">Morning</option>
              <option value="afternoon">Afternoon</option>
              <option value="evening">Evening</option>
              <option value="night">Night</option>
              <option value="unknown">Skip</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="report-region" className="block text-xs font-medium text-warm-700">
              Region (manual)
            </label>
            <select
              id="report-region"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="touch-target mt-1 w-full rounded-xl border border-warm-300 bg-white px-2.5 py-2 text-xs"
            >
              {ETHIOPIA_REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="incident-date" className="block text-xs font-medium text-warm-700">
              Approximate date (optional)
            </label>
            <input
              id="incident-date"
              type="date"
              value={incidentDate}
              onChange={(e) => setIncidentDate(e.target.value)}
              className="touch-target mt-1 w-full rounded-xl border border-warm-300 bg-white px-2.5 py-2 text-xs"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleGpsOptIn}
          className="touch-target w-full rounded-xl border border-warm-200 px-3 py-2 text-left text-xs text-warm-700 hover:bg-warm-50"
        >
          {gpsEnabled
            ? `Optional GPS attached (encrypted locally only): ${gpsCoords}`
            : 'GPS is OFF by default · Tap only if you want to include encrypted coordinates'}
        </button>
      </section>

      {/* Optional Narrative + Voice OFF by default */}
      <section className="rounded-2xl border border-warm-200 bg-white p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <label htmlFor="report-narrative" className="text-sm font-bold text-warm-900">
            2. What happened (Optional · Encrypted locally)
          </label>
          <button
            type="button"
            onClick={handleVoiceToggle}
            className="touch-target inline-flex items-center gap-1 rounded-lg border border-warm-200 px-2.5 py-1 text-xs font-medium text-warm-800"
          >
            {voiceEnabled ? (
              <>
                <Mic className="h-3.5 w-3.5 text-plum-700" aria-hidden="true" />
                Voice ON
              </>
            ) : (
              <>
                <MicOff className="h-3.5 w-3.5 text-warm-700" aria-hidden="true" />
                Voice OFF
              </>
            )}
          </button>
        </div>

        {voiceEnabled && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-950 space-y-1.5">
            <p className="flex items-start gap-1.5">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Privacy warning: Speaking aloud can be overheard nearby, and browser speech recognition may send audio to your device/browser vendor.
              </span>
            </p>
            <button
              type="button"
              onClick={startVoiceDictation}
              className="touch-target rounded-lg bg-amber-900 px-3 py-1 text-xs font-semibold text-white"
            >
              {isListening ? 'Listening...' : 'Tap to dictate'}
            </button>
          </div>
        )}

        <textarea
          id="report-narrative"
          data-testid="report-narrative"
          rows={3}
          value={narrative}
          onChange={(e) => setNarrative(e.target.value)}
          placeholder="Write only what you want to keep for yourself. Do not include names or photos of other people."
          className="w-full rounded-xl border border-warm-300 p-3 text-sm focus:border-plum-600 focus:outline-none"
        />

        {/* Optional Photo with Client-Side EXIF Strip */}
        <div className="space-y-1.5">
          <label
            htmlFor="report-photo"
            className="touch-target flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-warm-300 bg-warm-50 px-3 py-2.5 text-xs font-medium text-warm-900 hover:bg-warm-100"
          >
            <ImageIcon className="h-4 w-4 text-plum-600" aria-hidden="true" />
            <span>Attach optional photo (EXIF & GPS stripped before encrypting)</span>
          </label>
          <input
            id="report-photo"
            type="file"
            accept="image/*"
            onChange={(e) => void handlePhotoUpload(e)}
            className="sr-only"
          />
          {sanitizedPhoto && (
            <p className="text-xs font-medium text-tealcalm-700">
              Photo sanitized locally (EXIF/GPS stripped · {Math.round(sanitizedPhoto.sizeBytes / 1024)} KB)
            </p>
          )}
        </div>
      </section>

      {/* Per-service consent toggles */}
      <section className="rounded-2xl border border-warm-200 bg-white p-4 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-tealcalm-700" aria-hidden="true" />
          <h2 className="text-sm font-bold text-warm-900">
            3. Choose who receives a minimal referral (Optional)
          </h2>
        </div>

        <label className="flex items-center justify-between rounded-xl bg-warm-50 p-2.5 text-xs font-medium">
          <span>Stay anonymous (no name or phone shared)</span>
          <input
            type="checkbox"
            checked={stayAnonymous}
            onChange={(e) => setStayAnonymous(e.target.checked)}
            className="h-5 w-5 accent-plum-700"
          />
        </label>

        <div className="grid grid-cols-2 gap-2 text-xs">
          {(
            [
              ['medical', 'Medical Care'],
              ['psychosocial', 'Psychosocial'],
              ['legal', 'Free Legal Aid'],
              ['shelter', 'Safe Shelter'],
            ] as const
          ).map(([svc, label]) => (
            <label
              key={svc}
              className={`touch-target flex items-center gap-2 rounded-xl border p-2.5 font-medium ${
                consentedServices.includes(svc)
                  ? 'border-tealcalm-600 bg-tealcalm-50 text-tealcalm-700'
                  : 'border-warm-200 bg-white text-warm-800'
              }`}
            >
              <input
                type="checkbox"
                checked={consentedServices.includes(svc)}
                onChange={() => toggleService(svc)}
                className="h-4 w-4 accent-tealcalm-600"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>

        <div className="rounded-xl bg-warm-50 p-3 text-[11px] text-warm-700 space-y-1">
          <p className="font-semibold text-warm-900">
            Exact data sent to selected services (hybrid-encrypted):
          </p>
          <p>
            Service type, region ({region}), language ({language}), contact preference, urgency. Your full narrative is NOT sent unless you opt in below.
          </p>
          <label className="flex items-center gap-2 pt-1 font-medium text-warm-900">
            <input
              type="checkbox"
              checked={shareNarrativeExplicitly}
              onChange={(e) => setShareNarrativeExplicitly(e.target.checked)}
              className="h-4 w-4 accent-plum-700"
            />
            <span>Also include my written note in the encrypted referral packet</span>
          </label>
        </div>
      </section>

      {error && (
        <p role="alert" className="text-xs font-semibold text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        data-testid="submit-report-btn"
        className="touch-target w-full rounded-xl bg-plum-700 px-4 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-plum-800 disabled:opacity-50"
      >
        {submitting ? 'Encrypting & Saving...' : 'Encrypt & Save Report'}
      </button>
    </form>
  );
}
