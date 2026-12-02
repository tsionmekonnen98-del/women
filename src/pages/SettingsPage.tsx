import React, { useState } from 'react';
import { Settings, Trash2 } from 'lucide-react';
import { useAppState } from '@/state/appState';

export function SettingsPage() {
  const {
    textSize,
    setTextSize,
    highContrast,
    setHighContrast,
    audioFirstMode,
    setAudioFirstMode,
    saveCustomUnlockSequence,
    deleteEverything,
  } = useAppState();
  const [seq, setSeq] = useState<string[]>([]);
  const [savedMsg, setSavedMsg] = useState('');

  return (
    <div className="space-y-4 text-xs">
      <section className="rounded-3xl border border-plum/15 bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-plum" aria-hidden="true" />
          <h1 className="text-lg font-bold">Settings</h1>
        </div>

        <label className="flex items-center justify-between font-semibold">
          <span>Audio-First Mode (Blind / Low-Vision)</span>
          <input
            type="checkbox"
            checked={audioFirstMode}
            onChange={(e) => setAudioFirstMode(e.target.checked)}
            className="h-5 w-5 accent-teal"
          />
        </label>

        <label className="flex items-center justify-between font-semibold">
          <span>High Contrast Mode</span>
          <input
            type="checkbox"
            checked={highContrast}
            onChange={(e) => setHighContrast(e.target.checked)}
            className="h-5 w-5 accent-teal"
          />
        </label>

        <div>
          <label htmlFor="text-size-sel" className="block font-semibold">
            Text Size
          </label>
          <select
            id="text-size-sel"
            value={textSize}
            onChange={(e) => setTextSize(e.target.value as 's' | 'm' | 'l' | 'xl')}
            className="touch-target mt-1 w-full rounded-xl border border-plum/20 bg-cream px-3 font-semibold"
          >
            <option value="s">Small (S)</option>
            <option value="m">Medium (M)</option>
            <option value="l">Large (L)</option>
            <option value="xl">Extra Large (XL)</option>
          </select>
        </div>
      </section>

      <section className="rounded-3xl border border-plum/15 bg-white p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-bold">Custom Kitchen Unlock Taps (3–6 taps)</h2>
        <div className="grid grid-cols-3 gap-2">
          {(['stews', 'bread', 'salads'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => seq.length < 6 && setSeq([...seq, c])}
              className="touch-target rounded-xl border border-plum/20 bg-cream font-bold capitalize"
            >
              {c}
            </button>
          ))}
        </div>
        <p className="font-mono">{seq.join(' → ') || 'Tap 3 to 6 categories'}</p>
        <button
          type="button"
          disabled={seq.length < 3}
          onClick={async () => {
            await saveCustomUnlockSequence(seq);
            setSavedMsg('Saved custom tap unlock sequence!');
            setSeq([]);
          }}
          className="touch-target w-full rounded-2xl bg-teal py-2.5 font-bold text-white disabled:opacity-50"
        >
          Save Tap Sequence
        </button>
        {savedMsg && <p className="font-bold text-teal">{savedMsg}</p>}
      </section>

      <button
        type="button"
        data-testid="delete-everything-btn"
        onClick={deleteEverything}
        className="touch-target flex w-full items-center justify-center gap-2 rounded-2xl bg-emergency py-3.5 font-bold text-white"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
        Delete Everything & Exit
      </button>
    </div>
  );
}
