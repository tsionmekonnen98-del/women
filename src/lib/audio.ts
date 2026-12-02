import type { LangCode } from './i18n';

let currentAudio: HTMLAudioElement | null = null;

export function hapticSuccess(): void {
  try {
    navigator.vibrate?.(25);
  } catch {
    // ignore
  }
}

export function hapticError(): void {
  try {
    navigator.vibrate?.([80, 40, 80]);
  } catch {
    // ignore
  }
}

export function stopAllAudio(): void {
  try {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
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

async function getVoicesSafe(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) return existing;
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener('voiceschanged', finish, { once: true });
    setTimeout(finish, 250);
  });
}

export interface PlayAudioResult {
  played: boolean;
  source: 'mp3' | 'speechSynthesis' | 'muted' | 'coming_soon';
  notice?: string;
}

/**
 * Section 10 Audio Policy:
 * 1. Never autoplays on Mama's Kitchen disguise.
 * 2. Respects global Mute button.
 * 3. Plays /audio/<lang>/<key>.mp3 if bundled/cached.
 * 4. If missing, uses speechSynthesis ONLY if getVoices() has a voice for that language;
 *    otherwise returns "Audio coming soon in this language." (never cloud TTS).
 */
export async function playAudioClip(
  audioKey: string,
  text: string,
  lang: LangCode,
  muted: boolean
): Promise<PlayAudioResult> {
  stopAllAudio();
  if (muted) {
    return { played: false, source: 'muted' };
  }
  hapticSuccess();

  if (typeof window === 'undefined') {
    return { played: false, source: 'coming_soon' };
  }

  // 1. Check pre-recorded local MP3
  try {
    const url = `/audio/${lang}/${audioKey}.mp3`;
    const res = await fetch(url, { method: 'HEAD' });
    const ct = res.headers.get('content-type') || '';
    if (res.ok && !ct.includes('text/html')) {
      const audio = new Audio(url);
      audio.volume = 0.65; // Low starting volume for safety
      currentAudio = audio;
      await audio.play();
      return { played: true, source: 'mp3' };
    }
  } catch {
    // fall through to getVoices check
  }

  // 2. Use speechSynthesis ONLY if getVoices() actually has a voice for this language
  if ('speechSynthesis' in window) {
    const voices = await getVoicesSafe();
    const matchedVoice = voices.find((v) =>
      v.lang.toLowerCase().startsWith(lang.toLowerCase())
    );
    if (matchedVoice) {
      const utter = new SpeechSynthesisUtterance(text);
      utter.voice = matchedVoice;
      utter.lang = matchedVoice.lang;
      utter.volume = 0.65;
      utter.rate = 0.9;
      window.speechSynthesis.speak(utter);
      return { played: true, source: 'speechSynthesis' };
    }
  }

  return {
    played: false,
    source: 'coming_soon',
    notice: 'Audio coming soon in this language.',
  };
}
