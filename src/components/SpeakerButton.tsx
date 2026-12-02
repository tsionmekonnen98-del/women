import React from 'react';
import { Volume2 } from 'lucide-react';
import { useAppState } from '@/state/appState';
import { playAudioClip } from '@/lib/audio';

export function SpeakerButton({
  audioKey,
  text,
  label = 'Listen',
  compact = false,
}: {
  audioKey: string;
  text: string;
  label?: string;
  compact?: boolean;
}) {
  const { language, muted, setAudioStatusNotice } = useAppState();

  const handlePlay = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await playAudioClip(audioKey, text, language, muted);
    if (res.source === 'muted') {
      setAudioStatusNotice('Audio is muted. Tap Unmute in the top bar.');
    } else if (res.notice) {
      setAudioStatusNotice(res.notice);
    } else {
      setAudioStatusNotice('');
    }
  };

  return (
    <button
      type="button"
      onClick={(e) => void handlePlay(e)}
      aria-label={`${label}: ${text.slice(0, 50)}`}
      className={`touch-target inline-flex items-center justify-center gap-1.5 rounded-xl border border-plum/20 bg-sunrise text-xs font-bold text-plum shadow-sm hover:opacity-95 ${
        compact ? 'px-2.5 py-2' : 'px-3 py-2'
      }`}
    >
      <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
      {!compact && <span>{label}</span>}
    </button>
  );
}
