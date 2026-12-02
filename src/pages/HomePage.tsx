import React, { useEffect, useState } from 'react';
import {
  PhoneCall,
  MessageCircleHeart,
  MapPin,
  Scale,
  Coins,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppState, type AppScreen } from '@/state/appState';
import { playAudioClip } from '@/lib/audio';
import { SpeakerButton } from '@/components/SpeakerButton';

const TILES: Array<{
  screen: AppScreen;
  keyName: string;
  audioKey: string;
  icon: typeof PhoneCall;
  tone: string;
  emergency?: boolean;
}> = [
  {
    screen: 'help_now',
    keyName: 't1',
    audioKey: 'tile_help_now',
    icon: PhoneCall,
    tone: 'border-emergency/40 bg-emergency/10',
    emergency: true,
  },
  {
    screen: 'report',
    keyName: 't2',
    audioKey: 'tile_report',
    icon: MessageCircleHeart,
    tone: 'border-plum/20 bg-sunrise/40',
  },
  {
    screen: 'near_me',
    keyName: 't3',
    audioKey: 'tile_near_me',
    icon: MapPin,
    tone: 'border-teal/30 bg-white',
  },
  {
    screen: 'lawyer',
    keyName: 't4',
    audioKey: 'tile_lawyer',
    icon: Scale,
    tone: 'border-plum/20 bg-white',
  },
  {
    screen: 'money',
    keyName: 't5',
    audioKey: 'tile_money',
    // Section 9: neutral coin icon on Home tile — NEVER Enat Bank logo
    icon: Coins,
    tone: 'border-orange/40 bg-sunrise/30',
  },
  {
    screen: 'checkin',
    keyName: 't6',
    audioKey: 'tile_checkin',
    icon: ShieldCheck,
    tone: 'border-teal/30 bg-white',
  },
];

export function HomePage() {
  const { t } = useTranslation();
  const {
    setScreen,
    language,
    muted,
    audioFirstMode,
    setAudioFirstMode,
    setAudioStatusNotice,
  } = useAppState();
  const [armedTile, setArmedTile] = useState<AppScreen | null>(null);

  useEffect(() => {
    if (audioFirstMode) {
      void playAudioClip('home_title', t('home.subtitle'), language, muted);
    }
  }, [audioFirstMode, language, muted, t]);

  const handleTileTap = async (tile: (typeof TILES)[number]) => {
    const label = t(`home.${tile.keyName}`);
    if (audioFirstMode && armedTile !== tile.screen) {
      // Section 10: "tap once to listen, tap again to choose"
      setArmedTile(tile.screen);
      setAudioStatusNotice(`Selected "${label}". Tap again to open.`);
      await playAudioClip(tile.audioKey, label, language, muted);
      return;
    }
    setArmedTile(null);
    setScreen(tile.screen);
  };

  return (
    <div className="space-y-3.5">
      <div className="rounded-3xl border border-plum/15 bg-white p-4 shadow-sm space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-plum">{t('home.title')}</h1>
            <p className="text-xs text-plum/85">{t('home.subtitle')}</p>
          </div>
          <SpeakerButton audioKey="home_title" text={t('home.subtitle')} />
        </div>

        {/* Audio-First Mode toggle for blind / low-vision users */}
        <button
          type="button"
          data-testid="audio-first-toggle"
          onClick={() => setAudioFirstMode(!audioFirstMode)}
          className={`touch-target flex w-full items-center justify-center gap-2 rounded-2xl px-3 py-2 text-xs font-bold ${
            audioFirstMode
              ? 'bg-teal text-white'
              : 'border border-plum/20 bg-cream text-plum'
          }`}
        >
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          <span>
            {audioFirstMode
              ? 'Audio-First Mode ON (Tap once to hear, twice to open)'
              : 'Turn On Audio-First Mode (Blind / Low-Vision)'}
          </span>
        </button>
      </div>

      {/* 6 Big Picture Tiles in 2 Columns (Section 7) */}
      <section aria-label="Main choices" className="grid grid-cols-2 gap-3">
        {TILES.map((tile) => {
          const Icon = tile.icon;
          const label = t(`home.${tile.keyName}`);
          const isArmed = armedTile === tile.screen;
          return (
            <div
              key={tile.screen}
              className={`flex flex-col justify-between rounded-3xl border p-3.5 shadow-sm ${
                tile.tone
              } ${isArmed ? 'ring-4 ring-teal' : ''}`}
            >
              <div className="flex items-start justify-between gap-1">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                    tile.emergency ? 'bg-emergency text-white' : 'bg-white text-plum'
                  } shadow-sm`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <SpeakerButton audioKey={tile.audioKey} text={label} compact />
              </div>

              <button
                type="button"
                data-testid={`home-tile-${tile.screen}`}
                onClick={() => void handleTileTap(tile)}
                className="touch-target mt-2.5 w-full text-left text-sm font-bold leading-snug text-plum"
              >
                {label}
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
}
