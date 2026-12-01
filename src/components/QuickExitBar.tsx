'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { LogOut, Lock, Shield, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSafeStore } from '@/lib/store';
import { executeQuickExit } from '@/lib/storage';

export function QuickExitBar() {
  const { t } = useTranslation();
  const mode = useSafeStore((s) => s.mode);
  const setMode = useSafeStore((s) => s.setMode);
  const pinHash = useSafeStore((s) => s.pinHash);
  const wipeSensitiveMemory = useSafeStore((s) => s.wipeSensitiveMemory);
  const inactivityTimeoutMs = useSafeStore((s) => s.inactivityTimeoutMs);
  const lastActivityAt = useSafeStore((s) => s.lastActivityAt);
  const touchActivity = useSafeStore((s) => s.touchActivity);
  const tapTimestampsRef = useRef<number[]>([]);

  const handleQuickExit = async () => {
    await executeQuickExit(wipeSensitiveMemory);
  };

  // Esc key & P2 Shake-to-Exit trigger instant Quick Exit
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mode !== 'calculator' && mode !== 'decoy') {
        void executeQuickExit(wipeSensitiveMemory);
      }
    };
    let lastShake = 0;
    const onMotion = (e: DeviceMotionEvent) => {
      if (mode === 'calculator' || mode === 'decoy') return;
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const mag = Math.hypot(acc.x ?? 0, acc.y ?? 0, acc.z ?? 0);
      if (mag > 28 && Date.now() - lastShake > 1000) {
        lastShake = Date.now();
        void executeQuickExit(wipeSensitiveMemory);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('devicemotion', onMotion);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('devicemotion', onMotion);
    };
  }, [mode, wipeSensitiveMemory]);

  // Triple-tap anywhere on header / top bar triggers Quick Exit
  const handleTripleTapSurface = () => {
    const now = Date.now();
    const recent = tapTimestampsRef.current.filter((ts) => now - ts < 700);
    recent.push(now);
    tapTimestampsRef.current = recent;
    if (recent.length >= 3) {
      tapTimestampsRef.current = [];
      void executeQuickExit(wipeSensitiveMemory);
    }
  };

  // Inactivity auto-lock
  useEffect(() => {
    if (mode !== 'safe') return;
    const events = ['pointerdown', 'keydown', 'scroll'];
    const onAct = () => touchActivity();
    events.forEach((ev) => window.addEventListener(ev, onAct, { passive: true }));

    const timer = window.setInterval(() => {
      if (Date.now() - lastActivityAt > inactivityTimeoutMs) {
        setMode(pinHash ? 'pin_lock' : 'calculator');
      }
    }, 5000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, onAct));
      window.clearInterval(timer);
    };
  }, [mode, lastActivityAt, inactivityTimeoutMs, pinHash, setMode, touchActivity]);

  return (
    <header
      onClick={handleTripleTapSurface}
      className="sticky top-0 z-50 border-b border-warm-200 bg-warm-50/95 backdrop-blur-sm"
    >
      <div className="mx-auto flex max-w-md items-center justify-between gap-2 px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <Shield className="h-5 w-5 shrink-0 text-plum-600" aria-hidden="true" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-warm-900">
              {t('app.disguiseTitle')}
            </p>
            <p className="truncate text-[11px] text-tealcalm-700">
              {t('app.safeModeBanner')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {pinHash && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMode('pin_lock');
              }}
              aria-label="Lock private space"
              className="touch-target inline-flex items-center justify-center rounded-lg border border-warm-200 bg-white px-2.5 text-warm-900 hover:bg-warm-100"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <Link
            href="/settings"
            aria-label={t('nav.settings')}
            className="touch-target inline-flex items-center justify-center rounded-lg border border-warm-200 bg-white px-2.5 text-warm-900 hover:bg-warm-100"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            data-testid="quick-exit-btn"
            onClick={(e) => {
              e.stopPropagation();
              void handleQuickExit();
            }}
            className="touch-target inline-flex items-center gap-1.5 rounded-lg bg-plum-700 px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-plum-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-plum-700"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{t('app.quickExit')}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
