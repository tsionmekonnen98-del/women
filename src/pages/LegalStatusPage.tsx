import React from 'react';
import { Scale } from 'lucide-react';
import { APP_CONFIG } from '@/config/appConfig';

export function LegalStatusPage() {
  return (
    <div className="space-y-4">
      <section className="rounded-3xl border border-plum/15 bg-white p-5 shadow-sm space-y-3 text-xs">
        <div className="flex items-center gap-2">
          <Scale className="h-5 w-5 text-plum" aria-hidden="true" />
          <h1 className="text-lg font-bold">Legal & Privacy Status</h1>
        </div>
        <p
          data-testid="legal-status-banner"
          className="rounded-2xl border border-orange/40 bg-sunrise/40 p-3 font-bold text-plum"
        >
          Demo version. Fake data only. Not yet reviewed by Ethiopian lawyers.
        </p>
        <p>
          <strong>Data Residency Config (DATA_REGION):</strong> {APP_CONFIG.dataRegion}. Real deployment must comply with Ethiopia&apos;s Personal Data Protection Proclamation (Proclamation No. 1321/2024 — confirm details with qualified Ethiopian counsel; Professional review: PENDING).
        </p>
        <p>
          <strong>Health & Legal Guidance:</strong> Informational only, not medical diagnosis or legal advice. Professional review: PENDING.
        </p>
        <p>
          <strong>Enat Bank Status:</strong> {APP_CONFIG.enatPartnerStatus === 'confirmed' ? 'Confirmed hackathon partner' : 'Proposed partner — services to be confirmed'}. Zero banking actions or report sharing.
        </p>
      </section>
    </div>
  );
}
