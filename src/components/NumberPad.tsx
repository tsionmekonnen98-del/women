import React from 'react';
import { Delete } from 'lucide-react';
import { useAppState } from '@/state/appState';
import { playAudioClip, hapticSuccess } from '@/lib/audio';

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
  const { language, muted, audioFirstMode } = useAppState();

  const press = (d: string) => {
    hapticSuccess();
    if (audioFirstMode) {
      void playAudioClip(`digit_${d}`, d, language, muted);
    }
    if (value.length < maxLength) {
      onChange(value + d);
    }
  };

  return (
    <div className="space-y-3">
      <div className="text-center">
        <p className="text-xs font-bold text-plum">{label}</p>
        <div aria-live="polite" className="mt-2 flex justify-center gap-2.5">
          {Array.from({ length: maxLength }).map((_, i) => (
            <span
              key={i}
              className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 font-mono text-xl font-bold ${
                value[i]
                  ? 'border-plum bg-sunrise text-plum'
                  : 'border-plum/30 bg-white text-plum/40'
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
            onClick={() => press(digit)}
            className="touch-target rounded-2xl border border-plum/20 bg-white text-xl font-bold text-plum shadow-sm active:bg-sunrise"
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onChange('')}
          className="touch-target rounded-2xl border border-plum/20 bg-cream text-xs font-bold text-plum"
        >
          Clear
        </button>
        <button
          type="button"
          data-testid="numpad-0"
          onClick={() => press('0')}
          className="touch-target rounded-2xl border border-plum/20 bg-white text-xl font-bold text-plum shadow-sm active:bg-sunrise"
        >
          0
        </button>
        <button
          type="button"
          aria-label="Backspace"
          onClick={() => onChange(value.slice(0, -1))}
          className="touch-target flex items-center justify-center rounded-2xl border border-plum/20 bg-cream text-plum"
        >
          <Delete className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
