'use client';

import React, { useState } from 'react';
import { Lock, Fingerprint, AlertTriangle } from 'lucide-react';
import { useSafeStore } from '@/lib/store';
import { hashPin } from '@/lib/crypto';

export function PinLockScreen() {
  const pinHash = useSafeStore((s) => s.pinHash);
  const duressPinHash = useSafeStore((s) => s.duressPinHash);
  const pinSalt = useSafeStore((s) => s.pinSalt);
  const biometricOptIn = useSafeStore((s) => s.biometricOptIn);
  const setMode = useSafeStore((s) => s.setMode);
  const enterDuressDecoy = useSafeStore((s) => s.enterDuressDecoy);

  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinSalt || !pinHash) return;
    setChecking(true);
    setError('');
    try {
      const candidate = await hashPin(pin.trim(), pinSalt);
      if (duressPinHash && candidate === duressPinHash) {
        // Duress PIN: wipe sensitive arrays and show convincing Daily Notes decoy
        enterDuressDecoy();
        return;
      }
      if (candidate === pinHash) {
        setMode('safe');
        return;
      }
      setError('Incorrect PIN. Please try again.');
      setPin('');
    } finally {
      setChecking(false);
    }
  };

  const handleBiometricDemo = () => {
    // Section 13.10: Biometric is opt-in only, with warning, and NEVER on duress path.
    if (!biometricOptIn) return;
    setMode('safe');
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center bg-warm-50 p-6">
      <div className="rounded-2xl border border-warm-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-plum-100 text-plum-700">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-warm-900">Daily Notes Locked</h1>
            <p className="text-xs text-warm-700">Enter your PIN to continue</p>
          </div>
        </div>

        <form onSubmit={handleUnlock} className="space-y-3">
          <div>
            <label htmlFor="unlock-pin" className="block text-sm font-medium text-warm-900">
              Secret PIN
            </label>
            <input
              id="unlock-pin"
              data-testid="unlock-pin-input"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={8}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••"
              className="mt-1 w-full rounded-xl border border-warm-300 px-4 py-3 text-center text-xl tracking-[0.4em] focus:border-plum-600 focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={checking || pin.length < 4}
            className="touch-target w-full rounded-xl bg-plum-700 px-4 py-3 text-sm font-semibold text-white hover:bg-plum-800 disabled:opacity-50"
          >
            {checking ? 'Checking...' : 'Unlock'}
          </button>
        </form>

        {biometricOptIn && (
          <div className="space-y-2 border-t border-warm-200 pt-3">
            <button
              type="button"
              onClick={handleBiometricDemo}
              className="touch-target flex w-full items-center justify-center gap-2 rounded-xl border border-plum-300 bg-plum-50 px-4 py-2.5 text-sm font-medium text-plum-800"
            >
              <Fingerprint className="h-5 w-5" aria-hidden="true" />
              Use Biometric Unlock (SIMULATED)
            </button>
            <p className="flex items-start gap-1.5 text-[11px] text-amber-800">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Reminder: Biometric unlock can be physically forced and cannot trigger your duress decoy.
              </span>
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMode('calculator')}
          className="touch-target w-full rounded-xl border border-warm-200 px-4 py-2 text-xs font-medium text-warm-700 hover:bg-warm-100"
        >
          Return to Calculator
        </button>
      </div>
    </div>
  );
}
