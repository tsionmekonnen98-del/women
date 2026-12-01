import { create } from 'zustand';
import type { LanguageCode, ServiceCategory } from './directory-data';

export type AppMode = 'calculator' | 'decoy' | 'pin_lock' | 'onboarding' | 'safe';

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
  audioFirstMode: boolean;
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

// Precomputed SHA-256 hash for demo default "1+1="; duress default computed lazily via sha256Hex("2+2=")
export const DEFAULT_SECRET_FORMULA_HASH =
  '477d64453f1634425ff37e77980a30dcd72f53d0687ad8ecf00406cc2a1408d5';
export const DEFAULT_DURESS_FORMULA_HASH = '';

export interface SafeAppState {
  // Security & Disguise
  mode: AppMode;
  hasCompletedOnboarding: boolean;
  pinHash: string | null;
  duressPinHash: string | null;
  pinSalt: string | null;
  secretFormulaHash: string;
  duressFormulaHash: string;
  biometricOptIn: boolean;
  optInEncryptedStorage: boolean;
  inactivityTimeoutMs: number;
  lastActivityAt: number;
  aboutTapCount: number;

  // Decoy Notes (duress screen for 2+2=)
  decoyNotes: DecoyNote[];

  // Survivor preferences (memory-only)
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
  setFormulas: (secretHash: string, duressHash?: string) => void;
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
    title: 'Weekly shopping list',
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
  audioFirstMode: false,
};

function readNeutralPref(key: string): string | null {
  try {
    if (
      typeof window !== 'undefined' &&
      typeof window.localStorage?.getItem === 'function'
    ) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // ignore
  }
  return null;
}

function writeNeutralPref(key: string, val: string): void {
  try {
    if (
      typeof window !== 'undefined' &&
      typeof window.localStorage?.setItem === 'function'
    ) {
      window.localStorage.setItem(key, val);
    }
  } catch {
    // ignore
  }
}

export const useSafeStore = create<SafeAppState>((set, get) => ({
  mode: 'calculator',
  hasCompletedOnboarding: false,
  pinHash: null,
  duressPinHash: null,
  pinSalt: null,
  secretFormulaHash: readNeutralPref('calc_mem_a') || DEFAULT_SECRET_FORMULA_HASH,
  duressFormulaHash: readNeutralPref('calc_mem_b') || DEFAULT_DURESS_FORMULA_HASH,
  biometricOptIn: false,
  optInEncryptedStorage: false,
  inactivityTimeoutMs: 60_000, // 60 seconds auto-lock
  lastActivityAt: Date.now(),
  aboutTapCount: 0,

  decoyNotes: DEFAULT_DECOY_NOTES,

  language: (readNeutralPref('calc_pref_lang') as LanguageCode) || 'en',
  accessibility: {
    ...DEFAULT_ACCESSIBILITY,
    highContrast: readNeutralPref('calc_pref_hc') === '1',
    fontScale:
      (readNeutralPref('calc_pref_size') as AccessibilityPrefs['fontScale']) ||
      'normal',
  },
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
        mode: hasPin ? 'pin_lock' : 'safe',
        lastActivityAt: Date.now(),
      });
      return true;
    }
    set({ aboutTapCount: next });
    return false;
  },

  setMode: (mode) => set({ mode, lastActivityAt: Date.now() }),
  touchActivity: () => set({ lastActivityAt: Date.now() }),
  setLanguage: (language) => {
    writeNeutralPref('calc_pref_lang', language);
    set({ language, lastActivityAt: Date.now() });
  },
  updateAccessibility: (patch) =>
    set((s) => {
      const next = { ...s.accessibility, ...patch };
      if (patch.highContrast !== undefined) {
        writeNeutralPref('calc_pref_hc', patch.highContrast ? '1' : '0');
      }
      if (patch.fontScale !== undefined) {
        writeNeutralPref('calc_pref_size', patch.fontScale);
      }
      return { accessibility: next, lastActivityAt: Date.now() };
    }),
  setPins: (pinHash, pinSalt, duressPinHash) =>
    set({ pinHash, pinSalt, duressPinHash, lastActivityAt: Date.now() }),
  setFormulas: (secretHash, duressHash) => {
    writeNeutralPref('calc_mem_a', secretHash);
    if (duressHash) writeNeutralPref('calc_mem_b', duressHash);
    set((s) => ({
      secretFormulaHash: secretHash,
      duressFormulaHash: duressHash ?? s.duressFormulaHash,
    }));
  },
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
      mode: 'calculator',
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
