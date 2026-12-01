'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/lib/i18n';
import { useSafeStore } from '@/lib/store';
import { CalculatorDisguise } from './CalculatorDisguise';
import { DecoyNotesApp } from './DecoyNotesApp';
import { PinLockScreen } from './PinLockScreen';
import { OnboardingFlow } from './OnboardingFlow';
import { QuickExitBar } from './QuickExitBar';
import { BottomNav } from './BottomNav';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const mode = useSafeStore((s) => s.mode);
  const accessibility = useSafeStore((s) => s.accessibility);

  const a11yClasses = [
    accessibility.highContrast ? 'a11y-high-contrast' : '',
    accessibility.dyslexiaFont ? 'a11y-dyslexia' : '',
    accessibility.reducedMotion ? 'a11y-reduced-motion' : '',
    accessibility.fontScale === 'large'
      ? 'a11y-font-large'
      : accessibility.fontScale === 'xlarge'
      ? 'a11y-font-xlarge'
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  // Partner / Admin portal, USSD simulator, white-label demo, and offline fallback
  const isPortalRoute =
    pathname?.startsWith('/partner') ||
    pathname?.startsWith('/offline') ||
    pathname?.startsWith('/ussd') ||
    pathname?.startsWith('/white-label');

  return (
    <I18nextProvider i18n={i18n}>
      <div className={a11yClasses}>
        {isPortalRoute ? (
          <main className="mx-auto min-h-screen max-w-2xl bg-warm-50 p-4">
            {children}
          </main>
        ) : mode === 'calculator' ? (
          <CalculatorDisguise />
        ) : mode === 'decoy' ? (
          <DecoyNotesApp />
        ) : mode === 'pin_lock' ? (
          <PinLockScreen />
        ) : mode === 'onboarding' ? (
          <OnboardingFlow />
        ) : (
          <div className="min-h-screen bg-warm-50 pb-20">
            <QuickExitBar />
            <main className="mx-auto max-w-md px-3.5 py-4">{children}</main>
            <BottomNav />
          </div>
        )}
      </div>
    </I18nextProvider>
  );
}
