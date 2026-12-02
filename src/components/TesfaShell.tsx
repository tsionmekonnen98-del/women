import React, { useRef, useState } from 'react';
import {
  LogOut,
  Volume2,
  VolumeX,
  Globe,
  Type,
  Contrast,
  MoreHorizontal,
  Headphones,
  ArrowLeft,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { APP_CONFIG } from '@/config/appConfig';
import { useAppState } from '@/state/appState';
import { playAudioClip } from '@/lib/audio';

export function TesfaShell({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const {
    screen,
    setScreen,
    language,
    setLanguage,
    textSize,
    setTextSize,
    highContrast,
    setHighContrast,
    muted,
    setMuted,
    audioStatusNotice,
    headphonesPrompted,
    dismissHeadphonesPrompt,
    quickExit,
  } = useAppState();

  const [moreOpen, setMoreOpen] = useState(false);
  const tapTimesRef = useRef<number[]>([]);

  const handleHeaderTripleTap = () => {
    const now = Date.now();
    const recent = tapTimesRef.current.filter((ts) => now - ts < 700);
    recent.push(now);
    tapTimesRef.current = recent;
    if (recent.length >= 3) {
      tapTimesRef.current = [];
      quickExit();
    }
  };

  const cycleLang = () => {
    const order = ['en', 'am', 'om', 'ti'] as const;
    setLanguage(order[(order.indexOf(language) + 1) % order.length]);
  };

  const cycleSize = () => {
    const order = ['s', 'm', 'l', 'xl'] as const;
    setTextSize(order[(order.indexOf(textSize) + 1) % order.length]);
  };

  return (
    <div className="min-h-screen bg-cream pb-24 text-plum">
      {/* Top Safe Header (Triple-tap Quick Exit + Mute + Quick Exit always visible) */}
      <header
        onClick={handleHeaderTripleTap}
        className="sticky top-0 z-40 border-b border-plum/15 bg-cream/95 backdrop-blur-sm"
      >
        <div className="mx-auto flex max-w-md items-center justify-between gap-2 px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            {screen !== 'home' && screen !== 'onboarding' && (
              <button
                type="button"
                aria-label="Back to Home"
                onClick={(e) => {
                  e.stopPropagation();
                  setScreen('home');
                }}
                className="touch-target inline-flex items-center justify-center rounded-xl border border-plum/20 bg-white px-2.5 text-plum"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <div className="min-w-0">
              <span className="inline-block rounded-full bg-sunrise px-2 py-0.5 text-[10px] font-bold text-plum">
                {APP_CONFIG.realAppName}
              </span>
              <p className="truncate text-[11px] font-medium text-plum/80">
                {t('hope.notAlone')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Global Mute button always visible (Section 10) */}
            <button
              type="button"
              data-testid="global-mute-btn"
              aria-label={muted ? t('home.unmute') : t('home.mute')}
              onClick={(e) => {
                e.stopPropagation();
                setMuted(!muted);
              }}
              className={`touch-target inline-flex items-center gap-1 rounded-xl border px-2.5 text-xs font-bold ${
                muted
                  ? 'border-plum bg-plum text-white'
                  : 'border-plum/20 bg-white text-plum'
              }`}
            >
              {muted ? (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {muted ? 'Muted' : t('bottom.mute')}
              </span>
            </button>

            <button
              type="button"
              data-testid="quick-exit-btn"
              onClick={(e) => {
                e.stopPropagation();
                quickExit();
              }}
              className="touch-target inline-flex items-center gap-1 rounded-xl bg-emergency px-3 py-2 text-xs font-bold text-white shadow-sm"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{t('home.quickExit')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* One-time "Use headphones?" prompt (Section 10) */}
      {!headphonesPrompted && screen !== 'onboarding' && (
        <div className="mx-auto max-w-md px-3.5 pt-2">
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-plum/20 bg-sunrise/40 px-3 py-2 text-xs">
            <span className="flex items-center gap-1.5 font-semibold">
              <Headphones className="h-4 w-4 shrink-0" aria-hidden="true" />
              Use headphones if someone is nearby?
            </span>
            <button
              type="button"
              onClick={dismissHeadphonesPrompt}
              className="rounded-lg bg-plum px-2.5 py-1 text-[11px] font-bold text-white"
            >
              OK
            </button>
          </div>
        </div>
      )}

      {audioStatusNotice && (
        <div
          aria-live="polite"
          className="mx-auto max-w-md px-3.5 pt-2"
        >
          <p className="rounded-xl border border-plum/20 bg-white px-3 py-1.5 text-xs font-medium text-plum">
            {audioStatusNotice}
          </p>
        </div>
      )}

      <main className="mx-auto max-w-md px-3.5 py-3">{children}</main>

      {/* More Drawer */}
      {moreOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="More options"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3"
          onClick={() => setMoreOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-4 shadow-xl space-y-2 text-sm"
          >
            <h2 className="font-bold text-plum">More Options</h2>
            {(
              [
                ['status', 'Check Case Status'],
                ['safety_plan', 'Safety Plan Checklist'],
                ['privacy', 'Privacy Promise & What App Cannot Hide'],
                ['legal_status', 'Legal & Privacy Status'],
                ['settings', 'Settings & Custom Unlock'],
                ['roadmap', 'Roadmap Slides (Future Work)'],
              ] as const
            ).map(([target, label]) => (
              <button
                key={target}
                type="button"
                onClick={() => {
                  setScreen(target);
                  setMoreOpen(false);
                }}
                className="touch-target w-full rounded-xl border border-plum/15 bg-cream px-4 py-2.5 text-left font-semibold text-plum"
              >
                {label}
              </button>
            ))}
            <a
              href="/partner"
              className="touch-target flex w-full items-center rounded-xl border border-plum/15 bg-white px-4 py-2.5 font-semibold text-plum"
            >
              Partner Demo Inbox (/partner)
            </a>
            <a
              href="/demo"
              className="touch-target flex w-full items-center rounded-xl border border-plum/15 bg-white px-4 py-2.5 font-semibold text-teal"
            >
              Split-Screen & *111# USSD Demo (/demo)
            </a>
          </div>
        </div>
      )}

      {/* Bottom Accessibility & Utility Bar (Section 7) */}
      <nav
        aria-label="Utility bar"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-plum/15 bg-white/95 backdrop-blur-sm"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() =>
              void playAudioClip('home_title', t('home.subtitle'), language, muted)
            }
            className="touch-target flex flex-col items-center justify-center gap-0.5 text-plum"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>{t('bottom.listen')}</span>
          </button>
          <button
            type="button"
            onClick={cycleLang}
            className="touch-target flex flex-col items-center justify-center gap-0.5 text-plum"
          >
            <Globe className="h-4 w-4" aria-hidden="true" />
            <span>{language.toUpperCase()}</span>
          </button>
          <button
            type="button"
            onClick={cycleSize}
            className="touch-target flex flex-col items-center justify-center gap-0.5 text-plum"
          >
            <Type className="h-4 w-4" aria-hidden="true" />
            <span>Size {textSize.toUpperCase()}</span>
          </button>
          <button
            type="button"
            onClick={() => setHighContrast(!highContrast)}
            className={`touch-target flex flex-col items-center justify-center gap-0.5 ${
              highContrast ? 'bg-plum text-white' : 'text-plum'
            }`}
          >
            <Contrast className="h-4 w-4" aria-hidden="true" />
            <span>{t('bottom.contrast')}</span>
          </button>
          <button
            type="button"
            data-testid="more-menu-btn"
            onClick={() => setMoreOpen(true)}
            className="touch-target flex flex-col items-center justify-center gap-0.5 text-plum"
          >
            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>{t('bottom.more')}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
