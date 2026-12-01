'use client';

import type { LanguageCode } from './directory-data';

let activeAudioEl: HTMLAudioElement | null = null;

export function stopAllAudio(): void {
  try {
    if (activeAudioEl) {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
      activeAudioEl = null;
    }
  } catch {
    // ignore
  }
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
}

export function triggerHapticCue(ms: number = 20): void {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(ms);
    }
  } catch {
    // ignore
  }
}

const SPEECH_LANG_MAP: Record<LanguageCode, string> = {
  am: 'am-ET',
  om: 'om-ET',
  ti: 'ti-ET',
  en: 'en-US',
};

/**
 * Plays /audio/<lang>/<key>.mp3 if present; falls back to Web Speech API.
 * Mirrors Section 4.4 of the Hackathon spec so teams can drop recorded phone MP3s in public/audio/.
 */
export async function playGuidedAudio(
  audioKey: string | undefined,
  fallbackText: string,
  lang: LanguageCode = 'en'
): Promise<void> {
  stopAllAudio();
  triggerHapticCue(18);

  if (typeof window === 'undefined') return;

  if (audioKey) {
    try {
      const url = `/audio/${lang}/${audioKey}.mp3`;
      const res = await fetch(url, { method: 'HEAD' });
      if (res.ok) {
        const audio = new Audio(url);
        activeAudioEl = audio;
        await audio.play();
        return;
      }
    } catch {
      // Fall through cleanly to speechSynthesis
    }
  }

  if ('speechSynthesis' in window) {
    try {
      const utter = new SpeechSynthesisUtterance(fallbackText);
      utter.lang = SPEECH_LANG_MAP[lang] ?? 'en-US';
      utter.rate = 0.92;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore if browser blocks TTS
    }
  }
}
