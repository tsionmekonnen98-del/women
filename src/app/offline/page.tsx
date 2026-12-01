import React from 'react';
import Link from 'next/link';
import { WifiOff, PhoneCall } from 'lucide-react';
import { ALL_EMERGENCY_CONTACTS, EMERGENCY_CONFIG } from '@/config/emergency';

export default function OfflinePage() {
  return (
    <div className="space-y-4 rounded-2xl border border-warm-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 text-plum-700">
        <WifiOff className="h-6 w-6" aria-hidden="true" />
        <h1 className="text-lg font-bold">You are offline</h1>
      </div>
      <p className="text-sm text-warm-700">
        Emergency numbers work without internet data. ({EMERGENCY_CONFIG.verifyNotice})
      </p>
      <ul className="space-y-2">
        {ALL_EMERGENCY_CONTACTS.map((c) => (
          <li key={c.id} className="rounded-xl border border-warm-200 p-3">
            <p className="text-sm font-bold text-warm-900">{c.defaultLabel}</p>
            <p className="text-xs text-warm-700">{c.defaultDescription}</p>
            <a
              href={c.telHref}
              className="touch-target mt-2 inline-flex items-center gap-1.5 rounded-lg bg-plum-700 px-3 py-2 text-xs font-bold text-white"
            >
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              Call {c.number}
            </a>
          </li>
        ))}
      </ul>
      <Link
        href="/"
        className="touch-target inline-flex w-full items-center justify-center rounded-xl border border-warm-300 px-4 py-2.5 text-sm font-medium text-warm-900"
      >
        Back to Daily Notes
      </Link>
    </div>
  );
}
