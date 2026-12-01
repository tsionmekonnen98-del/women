'use client';

import React, { useEffect, useState } from 'react';
import { Mic, MicOff, Volume2, VolumeX, AlertTriangle } from 'lucide-react';
import { useSafeStore } from '@/lib/store';
import { getVoicePackStatus, playGuidedAudio, stopAllAudio } from '@/lib/audio';
import { parseVoiceCommand, type VoiceAction } from '@/lib/voice-intents';

export const VOICE_COMMAND_EVENT = 'womensafe:voice-command';

export function dispatchVoiceAction(action: VoiceAction) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<VoiceAction>(VOICE_COMMAND_EVENT, { detail: action }));
}

export function useVoiceCommands(handler: (action: VoiceAction) => void) {
  useEffect(() => {
    const onCmd = (ev: Event) => {
      const custom = ev as CustomEvent<VoiceAction>;
      if (custom.detail) handler(custom.detail);
    };
    window.addEventListener(VOICE_COMMAND_EVENT, onCmd);
    return () => window.removeEventListener(VOICE_COMMAND_EVENT, onCmd);
  }, [handler]);
}

/**
 * Phone-like Voice Companion Bar for blind and non-typing women.
 * - Reads steps aloud in Amharic/Oromo/Tigrinya/English (with phonetic fallback if OS lacks voice pack)
 * - Lets her respond by voice ("1", "አንድ", "yes", "አዎ", "help", "next", "back")
 * - Always warns honestly before enabling microphone
 */
export function VoiceCompanionBar() {
  const language = useSafeStore((s) => s.language);
  const audioFirstMode = useSafeStore((s) => s.accessibility.audioFirstMode);
  const updateAccessibility = useSafeStore((s) => s.updateAccessibility);

  const [listening, setListening] = useState(false);
  const [heardText, setHeardText] = useState('');
  const [voiceNote, setVoiceNote] = useState('');
  const [hasNativeVoice, setHasNativeVoice] = useState(true);

  useEffect(() => {
    void getVoicePackStatus(language).then((res) => {
      setHasNativeVoice(res.hasNativeVoice);
    });
  }, [language]);

  const toggleVoiceGuide = () => {
    const next = !audioFirstMode;
    updateAccessibility({ audioFirstMode: next, ttsEnabled: next });
    if (!next) {
      stopAllAudio();
    } else {
      void playGuidedAudio(
        'home_greeting',
        'Voice guide is on. Every step will be read aloud, and you can tap Speak to answer by voice.',
        language
      );
    }
  };

  const handleSpeakResponse = () => {
    if (typeof window === 'undefined') return;
    const SpeechRec =
      (
        window as unknown as {
          SpeechRecognition?: unknown;
          webkitSpeechRecognition?: unknown;
        }
      ).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown })
        .webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNote(
        'Voice input is not supported in this browser; please use the big 56px+ buttons.'
      );
      void playGuidedAudio(
        undefined,
        'Voice microphone is unavailable in this browser. Please use the large touch buttons.',
        language
      );
      return;
    }

    try {
      const rec = new (SpeechRec as new () => {
        lang: string;
        interimResults: boolean;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      })();
      rec.lang =
        language === 'am'
          ? 'am-ET'
          : language === 'om'
          ? 'om-ET'
          : language === 'ti'
          ? 'ti-ET'
          : 'en-US';
      rec.interimResults = false;
      setListening(true);
      setVoiceNote('Listening… say a number (1–6), yes, no, next, back, or help.');

      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript ?? '';
        setHeardText(transcript);
        const action = parseVoiceCommand(transcript);
        dispatchVoiceAction(action);
        setVoiceNote(`Heard: "${transcript}"`);
      };
      rec.onerror = () => {
        setListening(false);
        setVoiceNote('Could not hear clearly. Tap Speak again or tap a button.');
      };
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <div
      role="region"
      aria-label="Voice assistant for blind and non-typing users"
      className="mx-auto max-w-md px-3.5 pt-2"
    >
      <div className="rounded-2xl border border-plum-200 bg-white p-2.5 shadow-sm space-y-1.5 text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="voice-guide-toggle"
            onClick={toggleVoiceGuide}
            className={`touch-target flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 font-bold ${
              audioFirstMode
                ? 'bg-plum-700 text-white'
                : 'border border-plum-200 bg-plum-50 text-plum-900'
            }`}
          >
            {audioFirstMode ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{audioFirstMode ? 'Voice Guide: ON' : 'Voice Guide: OFF'}</span>
          </button>

          <button
            type="button"
            data-testid="voice-respond-btn"
            onClick={handleSpeakResponse}
            className={`touch-target flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 font-bold ${
              listening
                ? 'bg-red-700 text-white'
                : 'bg-tealcalm-600 text-white hover:bg-tealcalm-700'
            }`}
          >
            {listening ? (
              <Mic className="h-4 w-4 animate-pulse" aria-hidden="true" />
            ) : (
              <MicOff className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{listening ? 'Listening…' : 'Respond by Voice'}</span>
          </button>
        </div>

        {!hasNativeVoice && language !== 'en' && (
          <p className="text-[11px] text-amber-900">
            Note: No {language.toUpperCase()} system voice pack found on this browser—using clear phonetic/audio fallback so voice never goes silent.
          </p>
        )}

        <p className="flex items-start gap-1 text-[10px] text-warm-700">
          <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            Privacy: Speaking aloud can be overheard nearby. Turn Voice OFF anytime.
          </span>
        </p>

        {(voiceNote || heardText) && (
          <p aria-live="polite" className="rounded-lg bg-warm-50 px-2.5 py-1.5 text-[11px] font-medium text-plum-900">
            {voiceNote}
          </p>
        )}
      </div>
    </div>
  );
}
