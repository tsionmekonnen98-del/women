import React from 'react';
import { AppStateProvider, useAppState } from '@/state/appState';
import { DuressKitchenDecoy, MamasKitchenDisguise } from '@/disguises/MamasKitchen';
import { TesfaShell } from '@/components/TesfaShell';
import { JudgeGuideDrawer } from '@/components/JudgeGuideDrawer';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { HomePage } from '@/pages/HomePage';
import { HelpNowPage } from '@/pages/HelpNowPage';
import { TellWhatHappenedPage } from '@/pages/TellWhatHappenedPage';
import { StatusCheckPage } from '@/pages/StatusCheckPage';
import { HelpNearMePage } from '@/pages/HelpNearMePage';
import { PrivacyPage } from '@/pages/PrivacyPage';
import { LegalStatusPage } from '@/pages/LegalStatusPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { PartnerPage } from '@/pages/PartnerPage';
import { RoadmapPlaceholder, RoadmapSlidesPage } from '@/pages/RoadmapPlaceholders';

function AppContent() {
  const {
    screen,
    setScreen,
    hasOnboarded,
    unlockHash,
    duressHash,
    demoMode,
  } = useAppState();

  const ctx = {
    unlockHash,
    duressHash,
    demoMode,
    onUnlock: () => setScreen(hasOnboarded ? 'home' : 'onboarding'),
    onDuress: () => setScreen('decoy'),
  };

  if (screen === 'disguise') {
    return <>{MamasKitchenDisguise.render(ctx)}</>;
  }
  if (screen === 'decoy') {
    return <DuressKitchenDecoy ctx={ctx} />;
  }

  return (
    <TesfaShell>
      {screen === 'onboarding' && <OnboardingPage />}
      {screen === 'home' && <HomePage />}
      {screen === 'help_now' && <HelpNowPage />}
      {screen === 'report' && <TellWhatHappenedPage />}
      {screen === 'status' && <StatusCheckPage />}
      {screen === 'near_me' && <HelpNearMePage />}
      {screen === 'privacy' && <PrivacyPage />}
      {screen === 'legal_status' && <LegalStatusPage />}
      {screen === 'settings' && <SettingsPage />}
      {screen === 'roadmap' && <RoadmapSlidesPage />}
      {screen === 'lawyer' && (
        <RoadmapPlaceholder
          title="Lawyer and Counsellor"
          phase="Phase 1"
          summary="Scheduled for Phase 1: free legal aid and counselling ranked first, Trusted pro bono badges, zero survivor fee, and SIMULATED booking codes."
        />
      )}
      {screen === 'money' && (
        <RoadmapPlaceholder
          title="Money and Independence (Enat Bank)"
          phase="Phase 1"
          summary="Scheduled for Phase 1: Enat Bank (proposed partner) financial-safety cards, branch directory (DEMO DATA), and Proposed Enat Bank Safe Fund (SIMULATED)."
        />
      )}
      {screen === 'checkin' && (
        <RoadmapPlaceholder
          title="Check-in 'I'm safe'"
          phase="Phase 1"
          summary="Scheduled for Phase 1: 30m/1h/2h and 20s DEMO safe-return timers, duress PIN, and SIMULATED outbox alerts."
        />
      )}
      {screen === 'safety_plan' && (
        <RoadmapPlaceholder
          title="Safety Plan Checklist"
          phase="Phase 2"
          summary="Scheduled for Phase 2: session-only safety plan checklist."
        />
      )}
    </TesfaShell>
  );
}

function MainRouter() {
  const { textSize, highContrast } = useAppState();
  const path = typeof window !== 'undefined' ? window.location.pathname : '/';

  if (path.startsWith('/partner')) {
    return <PartnerPage />;
  }

  if (path.startsWith('/demo')) {
    return (
      <div className="mx-auto max-w-5xl p-4 space-y-4">
        <div className="rounded-2xl bg-sunrise p-3 text-center text-sm font-bold text-plum">
          Tesfa Split-Screen Demo (/demo) — &ldquo;No smartphone. No data. Same help.&rdquo; (Full *111# USSD side-by-side builds in Phase 1)
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-3xl border-4 border-plum bg-white overflow-hidden">
            <AppContent />
          </div>
          <div className="rounded-3xl border-4 border-plum bg-cream p-5 space-y-3 text-xs text-plum">
            <span className="rounded-full bg-sunrise px-2.5 py-0.5 text-[10px] font-bold">
              Roadmap · Phase 1
            </span>
            <h2 className="text-lg font-bold">Feature Phone (*111# USSD)</h2>
            <p>
              In Phase 1, this right frame renders the interactive *111# keypad connected to the exact same Express backend as the smartphone PWA on the left.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const sizeClass = `text-scale-${textSize}`;
  const hcClass = highContrast ? 'high-contrast' : '';

  return (
    <div className={`${sizeClass} ${hcClass}`}>
      <AppContent />
      <JudgeGuideDrawer />
    </div>
  );
}

export default function App() {
  return (
    <AppStateProvider>
      <MainRouter />
    </AppStateProvider>
  );
}
