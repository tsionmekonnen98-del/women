'use client';

import React from 'react';
import { Delete } from 'lucide-react';
import { triggerHapticCue } from '@/lib/audio';

/**
 * Big 56px+ Number Pad for zero-typing 4-digit PIN entry (Section 4.3 & 4.4).
 */
export function NumberPad({
  value,
  maxLength = 4,
  onChange,
  label = 'Choose a 4-digit PIN',
}: {
  value: string;
  maxLength?: number;
  onChange: (next: string) => void;
  label?: string;
}) {
  const pressDigit = (d: string) => {
    triggerHapticCue(15);
    if (value.length < maxLength) {
      onChange(value + d);
    }
  };

  const backspace = () => {
    triggerHapticCue(15);
    onChange(value.slice(0, -1));
  };

  return (
    <div className="space-y-3">
      <div className="text-center">
        <p className="text-xs font-semibold text-warm-700">{label}</p>
        <div
          aria-live="polite"
          className="mt-2 flex justify-center gap-2.5"
        >
          {Array.from({ length: maxLength }).map((_, i) => (
            <span
              key={i}
              className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 font-mono text-lg font-bold ${
                value[i]
                  ? 'border-plum-600 bg-plum-50 text-plum-900'
                  : 'border-warm-300 bg-white text-warm-700'
              }`}
            >
              {value[i] ? '•' : ''}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
          <button
            key={digit}
            type="button"
            data-testid={`numpad-${digit}`}
            onClick={() => pressDigit(digit)}
            className="touch-target rounded-2xl border border-warm-200 bg-white text-xl font-bold text-warm-900 shadow-sm active:bg-plum-100"
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onChange('')}
          className="touch-target rounded-2xl border border-warm-200 bg-warm-100 text-sm font-bold text-warm-900"
        >
          Clear
        </button>
        <button
          type="button"
          data-testid="numpad-0"
          onClick={() => pressDigit('0')}
          className="touch-target rounded-2xl border border-warm-200 bg-white text-xl font-bold text-warm-900 shadow-sm active:bg-plum-100"
        >
          0
        </button>
        <button
          type="button"
          aria-label="Backspace"
          onClick={backspace}
          className="touch-target flex items-center justify-center rounded-2xl border border-warm-200 bg-warm-100 text-warm-900"
        >
          <Delete className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
