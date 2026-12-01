'use client';

import React from 'react';
import { Volume2 } from 'lucide-react';
import { useSafeStore } from '@/lib/store';
import { LANGUAGE_META } from '@/lib/i18n';

export function TtsButton({
  text,
  label = 'Listen',
}: {
  text: string;
  label?: string;
}) {
  const language = useSafeStore((s) => s.language);

  const speak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const meta = LANGUAGE_META.find((l) => l.code === language);
      utter.lang = meta?.speechLang ?? 'en-US';
      utter.rate = 0.92;
      window.speechSynthesis.speak(utter);
    } catch {
      // gracefully ignore if speech synthesis unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={speak}
      aria-label={`${label}: ${text.slice(0, 40)}`}
      className="touch-target inline-flex items-center gap-1.5 rounded-lg border border-plum-200 bg-plum-50 px-3 py-1.5 text-xs font-medium text-plum-800 hover:bg-plum-100"
    >
      <Volume2 className="h-4 w-4" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
