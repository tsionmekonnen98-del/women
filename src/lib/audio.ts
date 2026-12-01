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

/**
 * Gentle Web Audio chime so blind users always get immediate audible confirmation
 * even on devices without a local-language TTS voice pack.
 */
export function playGentleChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
    osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch {
    // ignore if browser blocks autoplay before interaction
  }
}

const SPEECH_LANG_MAP: Record<LanguageCode, string> = {
  am: 'am-ET',
  om: 'om-ET',
  ti: 'ti-ET',
  en: 'en-US',
};

/**
 * Phonetic / clear fallback phrases when an OS lacks an installed am-ET / om-ET / ti-ET
 * voice pack. Prevents Web Speech API from silently dropping Ethiopic text!
 */
const PHONETIC_FALLBACKS: Record<string, Record<LanguageCode, string>> = {
  lang_welcome_am: {
    am: 'Selam. Amarigna temertual. Ezih mulu qutitir aleshi.',
    om: 'Selam. Amarigna.',
    ti: 'Selam. Amarigna.',
    en: 'Amharic selected.',
  },
  lang_welcome_om: {
    am: 'Akkam. Afaan Oromoo filatameera.',
    om: 'Akkam. Afaan Oromoo filatameera. Asitti toannoo guutuu qabda.',
    ti: 'Akkam.',
    en: 'Afaan Oromoo selected.',
  },
  lang_welcome_ti: {
    am: 'Selam. Tigrinya.',
    om: 'Selam. Tigrinya.',
    ti: 'Selam. Tigrinya temeritsu alo. Abzi mulue qututsir aleki.',
    en: 'Tigrinya selected.',
  },
  lang_welcome_en: {
    am: 'English selected.',
    om: 'English selected.',
    ti: 'English selected.',
    en: 'English selected. You are in control here.',
  },
  home_greeting: {
    am: 'Ezih mulu qutitir aleshi. Hulum neger mistirawi new. Netsa erdata hulgize yiqedmal. Say 1 for Help now, 2 for Report, 3 for Near me, 4 for Lawyer, 5 for Money, 6 for Check in.',
    om: 'Asitti toannoo guutuu qabda. Gargaarsi bilisaa yeroo hunda dursa. Say 1 for Help now, 2 for Report, 3 for Near me, 4 for Lawyer, 5 for Money, 6 for Check in.',
    ti: 'Abzi mulue qututsir aleki. Netsa hagez kulu gize yiqdim. Say 1 for Help now, 2 for Report, 3 for Near me, 4 for Lawyer, 5 for Money, 6 for Check in.',
    en: 'You are in control here. Say 1 for I need help now, 2 for Tell what happened, 3 for Help near me, 4 for Lawyer and counsellor, 5 for Money and independence, or 6 for Check in.',
  },
  tile_help_now: {
    am: 'Ahun erdata ifeligalehu. 7711 weyim 991 yidewulu.',
    om: 'Amma gargaarsa nan barbaada. 7711 ykn 991 bilbili.',
    ti: 'Hiji hagez yedliyeni. 7711 wey 991 dewli.',
    en: 'I need help now. Call 7711 or 991.',
  },
  tile_report: {
    am: 'Yehonewin nigerin. Beminkat bicha, metsaf ayasfelligim.',
    om: 'Waan tae himi. Tuquudhaan qofa, barreessuun hin barbaachisu.',
    ti: 'Zikone nigeri. Bimitwaq tiray, mitsihaf ayedlin.',
    en: 'Tell what happened. Tap only, no typing needed.',
  },
  tile_near_me: {
    am: 'Be-aqirabiyaaye yale erdata. Netsa agelgelot yiqedmal.',
    om: 'Gargaarsa dhiyoo jiru. Tajaajilli bilisaa ni dursa.',
    ti: 'Ab qereba zelo hagez. Netsa agelgelot yiqdim.',
    en: 'Help near me. Free services always come first.',
  },
  tile_lawyer: {
    am: 'Tebeqa ena amakari. Lezih metegberiya minim aykeflum.',
    om: 'Abukaatoo fi gorsaa. Appii kanaaf homaa hin kaffaltu.',
    ti: 'Tebeqa ena amakari. Nezi app minim aykefelun.',
    en: 'Lawyer and counsellor. You pay nothing to this app.',
  },
  tile_money: {
    am: 'Genzeb ena netsanet ke Enat Bank gar.',
    om: 'Maallaqaa fi bilisummaa Enat Bank waliin.',
    ti: 'Genzeb ena netsanet mis Enat Bank.',
    en: 'Money and independence with proposed partner Enat Bank.',
  },
  tile_checkin: {
    am: 'Dehna negn bilew yaregagitu.',
    om: 'Ani nagaa dha jedhii mirkaneessi.',
    ti: 'Dehan eye ilki aregagitsi.',
    en: 'Check in and say I am safe.',
  },
};

function containsNonLatinScript(text: string): boolean {
  return /[\u1200-\u137F]/.test(text);
}

async function getVoicesSafe(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) return existing;

  return new Promise((resolve) => {
    let resolved = false;
    const done = () => {
      if (resolved) return;
      resolved = true;
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 350);
  });
}

export async function getVoicePackStatus(
  lang: LanguageCode
): Promise<{ hasNativeVoice: boolean; voiceName: string | null }> {
  const voices = await getVoicesSafe();
  const prefix = lang;
  const match = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  return {
    hasNativeVoice: Boolean(match),
    voiceName: match?.name ?? null,
  };
}

/**
 * Plays /audio/<lang>/<key>.mp3 if present; otherwise uses Web Speech API.
 * Fixes silent Amharic/Oromo/Tigrinya TTS on Windows & Android by:
 * 1. Resolving async getVoices() and picking a matching native voice if installed.
 * 2. If NO native am/om/ti voice exists, speaking phonetic transliteration + clear English
 *    with an installed voice instead of letting the OS silently drop Ethiopic script.
 */
export async function playGuidedAudio(
  audioKey: string | undefined,
  fallbackText: string,
  lang: LanguageCode = 'en'
): Promise<void> {
  stopAllAudio();
  triggerHapticCue(18);
  playGentleChime();

  if (typeof window === 'undefined') return;

  // 1. Pre-recorded audio MP3 takes priority when provided in public/audio/<lang>/<key>.mp3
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
      // fall through cleanly to speechSynthesis
    }
  }

  if (!('speechSynthesis' in window)) return;

  try {
    const voices = await getVoicesSafe();
    const nativeVoice = voices.find((v) =>
      v.lang.toLowerCase().startsWith(lang)
    );
    const englishVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('en')) ?? voices[0];

    let textToSpeak = fallbackText;
    let targetLang = SPEECH_LANG_MAP[lang] ?? 'en-US';
    let chosenVoice: SpeechSynthesisVoice | undefined = nativeVoice;

    if (!nativeVoice && lang !== 'en') {
      // OS lacks an am/om/ti voice pack: speak phonetic phrase (or readable fallback)
      const phonetic = audioKey ? PHONETIC_FALLBACKS[audioKey]?.[lang] : undefined;
      if (phonetic) {
        textToSpeak = phonetic;
      } else if (containsNonLatinScript(fallbackText)) {
        // Strip unreadable Ethiopic characters so the English fallback voice still speaks clearly
        const asciiPart = fallbackText.replace(/[\u1200-\u137F]+/g, '').trim();
        textToSpeak = asciiPart || 'Please listen to the options on screen.';
      }
      targetLang = englishVoice?.lang ?? 'en-US';
      chosenVoice = englishVoice;
    }

    const utter = new SpeechSynthesisUtterance(textToSpeak);
    utter.lang = targetLang;
    if (chosenVoice) utter.voice = chosenVoice;
    utter.rate = 0.9;
    utter.pitch = 1.0;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore if speech synthesis is blocked
  }
}
