'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { HeartPulse, Calendar, Plus, ArrowRight } from 'lucide-react';

export interface NeutralAppointment {
  id: string;
  label: string;
  date: string;
  reminderChannel: 'none' | 'in_app_neutral' | 'sms_opt_in';
}

export function HealthPathway({
  appointments,
  onAddAppointment,
}: {
  appointments: NeutralAppointment[];
  onAddAppointment: (appt: NeutralAppointment) => void;
}) {
  const [label, setLabel] = useState('Personal errand');
  const [date, setDate] = useState('');
  const [channel, setChannel] = useState<NeutralAppointment['reminderChannel']>('none');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return;
    onAddAppointment({
      id: `appt-h-${Date.now()}`,
      label: label.trim() || 'Clinic visit',
      date,
      reminderChannel: channel,
    });
    setDate('');
  };

  return (
    <section className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-3 text-xs">
      <div className="flex items-center gap-2 text-tealcalm-700">
        <HeartPulse className="h-5 w-5" aria-hidden="true" />
        <h2 className="text-base font-bold text-warm-900">Health Care Pathway</h2>
      </div>

      <p className="rounded-xl bg-tealcalm-50 p-2.5 text-tealcalm-700">
        <strong>No diagnosis & no medical records stored here.</strong> Only general steps and neutral reminders.
      </p>

      <ol className="list-decimal space-y-2 pl-5 text-warm-800">
        <li>
          <strong>Timing matters (within 72 hours):</strong> After sexual violence, visiting a One Stop Centre or hospital within 72 hours allows free preventive medication (PEP for HIV, emergency contraception, STI prevention). Care is still helpful after 72 hours too.
        </li>
        <li>
          <strong>What care exists:</strong> Injury treatment, preventive medicine, confidential counselling, and medical documentation (if you ever choose to use it later).
        </li>
        <li>
          <strong>What an exam involves:</strong> You can ask questions at every step, pause at any moment, and bring a trusted person or female staff member.
        </li>
      </ol>

      <Link
        href="/get-help?service=medical"
        className="touch-target flex items-center justify-between rounded-xl bg-tealcalm-600 px-3.5 py-2.5 font-semibold text-white"
      >
        <span>Find Nearest Free One Stop Centre</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>

      {/* Neutral-label appointment tracker */}
      <div className="border-t border-warm-200 pt-3 space-y-2">
        <h3 className="flex items-center gap-1.5 font-bold text-warm-900">
          <Calendar className="h-4 w-4 text-plum-700" aria-hidden="true" />
          Neutral Appointment Tracker
        </h3>
        <form onSubmit={handleAdd} className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              aria-label="Neutral label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Neutral label (e.g. Errand)"
              className="touch-target rounded-xl border border-warm-300 px-2.5 py-2"
            />
            <input
              type="date"
              aria-label="Appointment date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="touch-target rounded-xl border border-warm-300 px-2.5 py-2"
            />
          </div>
          <select
            aria-label="Optional reminder channel"
            value={channel}
            onChange={(e) =>
              setChannel(e.target.value as NeutralAppointment['reminderChannel'])
            }
            className="touch-target w-full rounded-xl border border-warm-300 bg-white px-2.5 py-2"
          >
            <option value="none">No reminders (default)</option>
            <option value="in_app_neutral">In-session neutral note only</option>
            <option value="sms_opt_in">Opt-in neutral reminder (SIMULATED)</option>
          </select>
          <button
            type="submit"
            className="touch-target inline-flex w-full items-center justify-center gap-1 rounded-xl border border-plum-300 bg-plum-50 px-3 py-2 font-semibold text-plum-900"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Save Neutral Date
          </button>
        </form>

        {appointments.length > 0 && (
          <ul className="space-y-1.5">
            {appointments.map((a) => (
              <li key={a.id} className="flex justify-between rounded-lg bg-warm-50 p-2">
                <span className="font-medium">{a.label}</span>
                <span>{a.date}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
