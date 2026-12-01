import { create } from 'zustand';
import type { LanguageCode, ServiceCategory } from './directory-data';

export type AppMode = 'decoy' | 'pin_lock' | 'onboarding' | 'safe';

export interface DecoyNote {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
}

export interface AccessibilityPrefs {
  highContrast: boolean;
  reducedMotion: boolean;
  dyslexiaFont: boolean;
  simpleLanguage: boolean;
  fontScale: 'normal' | 'large' | 'xlarge';
  visualAlerts: boolean;
  ttsEnabled: boolean;
}

export interface ConsentLedgerItem {
  id: string;
  scope: string;
  recipientName: string;
  grantedAt: string;
  revokedAt?: string;
  retentionDays: number;
}

export interface SessionCaseRecord {
  caseCode: string;
  verifierHash: string;
  saltB64: string;
  incidentCode: string;
  region: string;
  isMinor: boolean;
  status: 'submitted' | 'in_review' | 'connected' | 'closed';
  createdAt: string;
  retentionDays: number;
  selectedServices: ServiceCategory[];
}

export interface SafeAppState {
  // Security & Disguise
  mode: AppMode;
  hasCompletedOnboarding: boolean;
  pinHash: string | null;
  duressPinHash: string | null;
  pinSalt: string | null;
  biometricOptIn: boolean;
  optInEncryptedStorage: boolean;
  inactivityTimeoutMs: number;
  lastActivityAt: number;
  aboutTapCount: number;

  // Decoy Notes (completely separate from survivor state)
  decoyNotes: DecoyNote[];

  // Survivor preferences (memory-only by default)
  language: LanguageCode;
  accessibility: AccessibilityPrefs;
  trustedContact: { name: string; phone: string } | null;
  retentionDays: number;
  sessionCases: SessionCaseRecord[];
  consentLedger: ConsentLedgerItem[];
  recoveryDashboardEnabled: boolean;

  // Actions
  incrementAboutTap: () => boolean;
  setMode: (mode: AppMode) => void;
  touchActivity: () => void;
  setLanguage: (lang: LanguageCode) => void;
  updateAccessibility: (patch: Partial<AccessibilityPrefs>) => void;
  setPins: (pinHash: string, pinSalt: string, duressPinHash: string | null) => void;
  setBiometricOptIn: (val: boolean) => void;
  setOptInEncryptedStorage: (val: boolean) => void;
  setTrustedContact: (contact: { name: string; phone: string } | null) => void;
  setRetentionDays: (days: number) => void;
  completeOnboarding: () => void;
  addSessionCase: (record: SessionCaseRecord) => void;
  addConsentEntry: (entry: ConsentLedgerItem) => void;
  revokeAllConsentsAndCases: () => void;
  addDecoyNote: (title: string, body: string) => void;
  deleteDecoyNote: (id: string) => void;
  enterDuressDecoy: () => void;
  setRecoveryDashboardEnabled: (val: boolean) => void;
  wipeSensitiveMemory: () => void;
}

const DEFAULT_DECOY_NOTES: DecoyNote[] = [
  {
    id: 'decoy-1',
    title: 'Weekly market list',
    body: 'Teff 5kg, red onions, cooking oil, lentils, coffee beans, salt.',
    updatedAt: 'Today, 09:15',
  },
  {
    id: 'decoy-2',
    title: 'Class & reading reminders',
    body: 'Chapter 4 summary by Thursday. Return library book before 4pm.',
    updatedAt: 'Yesterday',
  },
  {
    id: 'decoy-3',
    title: 'Monthly household budget',
    body: 'Utilities: 420 ETB | Transport: 300 ETB | Mobile data: 150 ETB.',
    updatedAt: '3 days ago',
  },
];

const DEFAULT_ACCESSIBILITY: AccessibilityPrefs = {
  highContrast: false,
  reducedMotion: false,
  dyslexiaFont: false,
  simpleLanguage: false,
  fontScale: 'normal',
  visualAlerts: false,
  ttsEnabled: false,
};

/**
 * Strictly in-memory Zustand store (ZERO localStorage / sessionStorage persistence).
 */
export const useSafeStore = create<SafeAppState>((set, get) => ({
  mode: 'decoy',
  hasCompletedOnboarding: false,
  pinHash: null,
  duressPinHash: null,
  pinSalt: null,
  biometricOptIn: false,
  optInEncryptedStorage: false,
  inactivityTimeoutMs: 120_000,
  lastActivityAt: Date.now(),
  aboutTapCount: 0,

  decoyNotes: DEFAULT_DECOY_NOTES,

  language: 'en',
  accessibility: DEFAULT_ACCESSIBILITY,
  trustedContact: null,
  retentionDays: 90,
  sessionCases: [],
  consentLedger: [],
  recoveryDashboardEnabled: false,

  incrementAboutTap: () => {
    const next = get().aboutTapCount + 1;
    if (next >= 7) {
      const hasPin = Boolean(get().pinHash);
      set({
        aboutTapCount: 0,
        mode: hasPin ? 'pin_lock' : 'onboarding',
        lastActivityAt: Date.now(),
      });
      return true;
    }
    set({ aboutTapCount: next });
    return false;
  },

  setMode: (mode) => set({ mode, lastActivityAt: Date.now() }),
  touchActivity: () => set({ lastActivityAt: Date.now() }),
  setLanguage: (language) => set({ language, lastActivityAt: Date.now() }),
  updateAccessibility: (patch) =>
    set((s) => ({
      accessibility: { ...s.accessibility, ...patch },
      lastActivityAt: Date.now(),
    })),
  setPins: (pinHash, pinSalt, duressPinHash) =>
    set({ pinHash, pinSalt, duressPinHash, lastActivityAt: Date.now() }),
  setBiometricOptIn: (biometricOptIn) => set({ biometricOptIn }),
  setOptInEncryptedStorage: (optInEncryptedStorage) => set({ optInEncryptedStorage }),
  setTrustedContact: (trustedContact) => set({ trustedContact }),
  setRetentionDays: (retentionDays) => set({ retentionDays }),
  completeOnboarding: () =>
    set({ hasCompletedOnboarding: true, mode: 'safe', lastActivityAt: Date.now() }),
  addSessionCase: (record) =>
    set((s) => ({ sessionCases: [record, ...s.sessionCases] })),
  addConsentEntry: (entry) =>
    set((s) => ({ consentLedger: [entry, ...s.consentLedger] })),
  revokeAllConsentsAndCases: () =>
    set((s) => ({
      sessionCases: [],
      consentLedger: s.consentLedger.map((c) => ({
        ...c,
        revokedAt: c.revokedAt ?? new Date().toISOString(),
      })),
    })),
  addDecoyNote: (title, body) =>
    set((s) => ({
      decoyNotes: [
        {
          id: `decoy-${Date.now()}`,
          title: title.trim() || 'Untitled note',
          body: body.trim(),
          updatedAt: 'Just now',
        },
        ...s.decoyNotes,
      ],
    })),
  deleteDecoyNote: (id) =>
    set((s) => ({ decoyNotes: s.decoyNotes.filter((n) => n.id !== id) })),

  /**
   * Duress PIN clears sensitive in-memory survivor arrays and shows only decoy notes.
   * Biometric is explicitly disabled on duress.
   */
  enterDuressDecoy: () =>
    set({
      mode: 'decoy',
      sessionCases: [],
      consentLedger: [],
      trustedContact: null,
      biometricOptIn: false,
      aboutTapCount: 0,
    }),

  setRecoveryDashboardEnabled: (recoveryDashboardEnabled) =>
    set({ recoveryDashboardEnabled }),

  wipeSensitiveMemory: () =>
    set({
      mode: 'decoy',
      hasCompletedOnboarding: false,
      pinHash: null,
      duressPinHash: null,
      pinSalt: null,
      biometricOptIn: false,
      optInEncryptedStorage: false,
      aboutTapCount: 0,
      trustedContact: null,
      sessionCases: [],
      consentLedger: [],
      recoveryDashboardEnabled: false,
    }),
}));
