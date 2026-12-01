'use client';

import React from 'react';
import { Volume2 } from 'lucide-react';
import { useSafeStore } from '@/lib/store';
import { playGuidedAudio } from '@/lib/audio';

export function AudioPlayerButton({
  audioKey,
  text,
  label = 'Listen',
  compact = false,
}: {
  audioKey?: string;
  text: string;
  label?: string;
  compact?: boolean;
}) {
  const language = useSafeStore((s) => s.language);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void playGuidedAudio(audioKey, text, language);
      }}
      aria-label={`${label}: ${text.slice(0, 48)}`}
      className={`touch-target inline-flex items-center justify-center gap-1.5 rounded-xl border border-plum-200 bg-plum-50 text-xs font-semibold text-plum-900 hover:bg-plum-100 ${
        compact ? 'px-2.5 py-2' : 'px-3 py-2'
      }`}
    >
      <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
      {!compact && <span>{label}</span>}
    </button>
  );
}
