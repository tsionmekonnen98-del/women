'use client';

import React, { useState } from 'react';
import { Shield, Lock, CheckSquare } from 'lucide-react';
import { useSafeStore } from '@/lib/store';
import { deriveCaseKeys, encryptJson } from '@/lib/crypto';
import { putEncryptedVaultRecord } from '@/lib/storage';

export interface SafetyChecklistItem {
  id: string;
  category: 'escape' | 'bag' | 'places' | 'docs';
  text: string;
  checked: boolean;
}

const DEFAULT_SAFETY_ITEMS: SafetyChecklistItem[] = [
  { id: 'e1', category: 'escape', text: 'Identify two safe exits from the house', checked: false },
  { id: 'e2', category: 'escape', text: 'Agree on a neutral code word with a trusted neighbour or relative', checked: false },
  { id: 'b1', category: 'bag', text: 'Spare cash & small phone charger / power bank', checked: false },
  { id: 'b2', category: 'bag', text: 'Essential medicines & change of clothes (kept with someone trusted)', checked: false },
  { id: 'p1', category: 'places', text: 'Safe place to go day or night (relative, AWSAD shelter, One Stop Centre)', checked: false },
  { id: 'd1', category: 'docs', text: 'Kebele ID / passport / birth certificates / marriage record copies', checked: false },
];

export function SafetyPlanPanel({
  items,
  onToggleItem,
}: {
  items: SafetyChecklistItem[];
  onToggleItem: (id: string) => void;
}) {
  const optInEncryptedStorage = useSafeStore((s) => s.optInEncryptedStorage);
  const setOptInEncryptedStorage = useSafeStore((s) => s.setOptInEncryptedStorage);
  const [safePlacesNote, setSafePlacesNote] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const handleSaveEncryptedLocal = async () => {
    if (!optInEncryptedStorage) return;
    const { aesKey } = await deriveCaseKeys('SAFETY-PLAN', 'local-optin-vault', undefined, 50_000);
    const enc = await encryptJson(aesKey, { items, safePlacesNote });
    await putEncryptedVaultRecord({
      id: 'safety-plan-v1',
      kind: 'safety_plan',
      ciphertext: enc.ciphertext,
      iv: enc.iv,
      expiresAt: Date.now() + 30 * 86400_000,
      updatedAt: Date.now(),
    });
    setSavedNotice('Encrypted with AES-256-GCM in opt-in IndexedDB (auto-expires in 30d).');
  };

  return (
    <section className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-3 text-xs">
      <div className="flex items-center gap-2 text-tealcalm-700">
        <Shield className="h-5 w-5" aria-hidden="true" />
        <h2 className="text-base font-bold text-warm-900">Personal Safety Plan</h2>
      </div>
      <p className="text-warm-700">
        Never contacts anyone automatically. Memory-only by default unless you opt into encrypted local storage.
      </p>

      {/* Section 13.3 living-with-person-causing-harm guidance */}
      <div className="rounded-xl border border-plum-200 bg-plum-50 p-3 space-y-1 text-plum-950">
        <p className="font-bold">
          If you live with the person causing harm (to be reviewed by a GBV professional before real use):
        </p>
        <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
          <li>Use a Private / Incognito browser window and Quick Exit (`Esc`) whenever someone approaches.</li>
          <li>Keep copies of IDs and emergency cash outside the home with a trusted friend if possible.</li>
          <li>Avoid rooms with only one exit or hard surfaces during tense moments; move toward an outer door.</li>
        </ul>
      </div>

      <div className="space-y-1.5">
        <p className="flex items-center gap-1.5 font-bold text-warm-900">
          <CheckSquare className="h-4 w-4 text-tealcalm-700" aria-hidden="true" />
          Escape Plan, Bag & Documents Checklist
        </p>
        {items.map((item) => (
          <label
            key={item.id}
            className="flex items-start gap-2 rounded-lg border border-warm-100 bg-warm-50 p-2"
          >
            <input
              type="checkbox"
              checked={item.checked}
              onChange={() => onToggleItem(item.id)}
              className="mt-0.5 h-4 w-4 accent-tealcalm-600"
            />
            <span>{item.text}</span>
          </label>
        ))}
      </div>

      <div>
        <label htmlFor="safe-places-note" className="block font-bold text-warm-900">
          My Safe Places & Trusted People (Optional)
        </label>
        <textarea
          id="safe-places-note"
          rows={2}
          value={safePlacesNote}
          onChange={(e) => setSafePlacesNote(e.target.value)}
          placeholder="Keep short notes here..."
          className="mt-1 w-full rounded-xl border border-warm-300 p-2.5"
        />
      </div>

      <label className="flex items-center justify-between rounded-xl bg-warm-50 p-2.5 font-medium">
        <span className="flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5 text-plum-700" aria-hidden="true" />
          Opt-in encrypted local storage
        </span>
        <input
          type="checkbox"
          checked={optInEncryptedStorage}
          onChange={(e) => setOptInEncryptedStorage(e.target.checked)}
          className="h-5 w-5 accent-plum-700"
        />
      </label>

      {optInEncryptedStorage && (
        <button
          type="button"
          onClick={() => void handleSaveEncryptedLocal()}
          className="touch-target w-full rounded-xl bg-tealcalm-600 px-3 py-2.5 font-bold text-white"
        >
          Save Encrypted Safety Plan Locally
        </button>
      )}
      {savedNotice && <p className="font-semibold text-tealcalm-700">{savedNotice}</p>}
    </section>
  );
}

export { DEFAULT_SAFETY_ITEMS };
