'use client';

import React, { useState } from 'react';
import { Scale, FileText, Download, AlertCircle } from 'lucide-react';
import type { NeutralAppointment } from './HealthPathway';

export const LEGAL_MANDATORY_DISCLAIMER =
  'General information, not legal advice. Ethiopian-law review by a qualified lawyer: PENDING.';

export function LegalPathway({
  appointments,
  onAddAppointment,
}: {
  appointments: NeutralAppointment[];
  onAddAppointment: (appt: NeutralAppointment) => void;
}) {
  const [summaryDraft, setSummaryDraft] = useState(
    'Draft Incident Summary (for my lawyer only):\n- Approximate date/time:\n- Where it happened (general area):\n- Immediate support needed (medical / protection / legal):\n- Questions for my lawyer:'
  );
  const [docChecklist, setDocChecklist] = useState([
    { id: 'd1', text: 'National ID / Kebele ID (copy if unsafe to take original)', done: false },
    { id: 'd2', text: 'Medical documentation or One Stop Centre card (if visited)', done: false },
    { id: 'd3', text: 'Screenshots / messages with dates (backed up safely)', done: false },
    { id: 'd4', text: 'Names of people I trust to accompany me', done: false },
  ]);
  const [courtLabel, setCourtLabel] = useState('Paperwork appointment');
  const [courtDate, setCourtDate] = useState('');

  const downloadDraftTxt = () => {
    const content = `${LEGAL_MANDATORY_DISCLAIMER}\n\n=== PERSONAL DRAFT ONLY (NOT AN OFFICIAL DOCUMENT) ===\n\n${summaryDraft}\n\n=== DOCUMENT CHECKLIST ===\n${docChecklist
      .map((d) => `[${d.done ? 'x' : ' '}] ${d.text}`)
      .join('\n')}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'personal-lawyer-prep-draft.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-3 text-xs">
      <div className="flex items-center gap-2 text-plum-800">
        <Scale className="h-5 w-5" aria-hidden="true" />
        <h2 className="text-base font-bold text-warm-900">Legal Pathway & Prep</h2>
      </div>

      {/* Mandatory Legal Disclaimer (Section 13.5) */}
      <div
        role="note"
        data-testid="legal-disclaimer"
        className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 font-semibold text-amber-950"
      >
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{LEGAL_MANDATORY_DISCLAIMER}</span>
      </div>

      <div className="space-y-2 text-warm-800">
        <p>
          <strong>1. Your options:</strong> You can seek medical care, shelter, or legal advice without reporting to police. Police reporting is never required.
        </p>
        <p>
          <strong>2. Preserving evidence safely:</strong> Keep damaged items in a clean paper bag if safe; avoid deleting threatening texts/calls (screenshot with dates); write down dates while fresh. Do not wash if you plan a forensic medical exam within 72 hours.
        </p>
        <p>
          <strong>3. Police & court basics:</strong> Free legal aid (such as EWLA) can explain protection orders, criminal vs family court steps, and accompany you.
        </p>
      </div>

      {/* Editable Draft Incident Summary */}
      <div className="space-y-1.5 border-t border-warm-200 pt-3">
        <label htmlFor="legal-draft-summary" className="flex items-center gap-1.5 font-bold text-warm-900">
          <FileText className="h-4 w-4 text-plum-700" aria-hidden="true" />
          Editable Draft: Incident Summary (Never an official court doc)
        </label>
        <textarea
          id="legal-draft-summary"
          rows={5}
          value={summaryDraft}
          onChange={(e) => setSummaryDraft(e.target.value)}
          className="w-full rounded-xl border border-warm-300 p-2.5 text-xs"
        />
      </div>

      {/* Document Checklist */}
      <div className="space-y-1.5">
        <p className="font-bold text-warm-900">Draft Document Checklist</p>
        {docChecklist.map((item) => (
          <label key={item.id} className="flex items-start gap-2 rounded-lg bg-warm-50 p-2">
            <input
              type="checkbox"
              checked={item.done}
              onChange={() =>
                setDocChecklist((prev) =>
                  prev.map((d) => (d.id === item.id ? { ...d, done: !d.done } : d))
                )
              }
              className="mt-0.5 h-4 w-4 accent-plum-700"
            />
            <span>{item.text}</span>
          </label>
        ))}
        <button
          type="button"
          onClick={downloadDraftTxt}
          className="touch-target inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-plum-300 bg-plum-50 px-3 py-2 font-semibold text-plum-900"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export Personal Draft (.txt)
        </button>
      </div>

      {/* Neutral Court / Lawyer Date Tracker */}
      <div className="border-t border-warm-200 pt-3 space-y-2">
        <p className="font-bold text-warm-900">Neutral Legal / Court Date Tracker</p>
        <div className="flex gap-2">
          <input
            type="text"
            aria-label="Neutral court date label"
            value={courtLabel}
            onChange={(e) => setCourtLabel(e.target.value)}
            className="touch-target flex-1 rounded-xl border border-warm-300 px-2.5 py-2"
          />
          <input
            type="date"
            aria-label="Court or lawyer date"
            value={courtDate}
            onChange={(e) => setCourtDate(e.target.value)}
            className="touch-target rounded-xl border border-warm-300 px-2 py-2"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            if (!courtDate) return;
            onAddAppointment({
              id: `appt-l-${Date.now()}`,
              label: courtLabel.trim() || 'Meeting',
              date: courtDate,
              reminderChannel: 'none',
            });
            setCourtDate('');
          }}
          className="touch-target w-full rounded-xl border border-warm-300 px-3 py-2 font-semibold"
        >
          Save Neutral Legal Date
        </button>
        {appointments.length > 0 && (
          <ul className="space-y-1">
            {appointments.map((a) => (
              <li key={a.id} className="flex justify-between rounded-lg bg-warm-50 p-2">
                <span>{a.label}</span>
                <span>{a.date}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
