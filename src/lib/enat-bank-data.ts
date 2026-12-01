/**
 * Enat Bank — Money & Independence Information Module (Section 4.7)
 * =============================================================================
 * HARD RULES:
 * - Labelled "Proposed partner" (NOT integrated)
 * - NO account linking, balances, payments, or bank logins inside the app
 * - Bank receives ZERO report data
 * - Text only (NO Enat Bank logo without written permission)
 * - Product names marked "to be confirmed with Enat Bank"
 * - Free help always shown first
 * =============================================================================
 */

export interface EnatBranchDemo {
  id: string;
  name: string;
  region: string;
  area: string;
  note: string;
  isDemo: true;
}

export const ENAT_BANK_DISCLOSURE =
  'Enat Bank — proposed partner, services to be confirmed. No bank login, account balance, or report sharing happens here. Free public/NGO help always comes first.';

export const DEMO_ENAT_BRANCHES: EnatBranchDemo[] = [
  {
    id: 'enat-bole',
    name: 'Enat Bank — Bole Branch (DEMO DATA)',
    region: 'Addis Ababa',
    area: 'Bole Medhanialem area',
    note: 'Proposed safe first-contact point (not confirmed)',
    isDemo: true,
  },
  {
    id: 'enat-piassa',
    name: 'Enat Bank — Piassa Branch (DEMO DATA)',
    region: 'Addis Ababa',
    area: 'Central Piassa',
    note: 'Proposed safe first-contact point (not confirmed)',
    isDemo: true,
  },
  {
    id: 'enat-adama',
    name: 'Enat Bank — Adama Branch (DEMO DATA)',
    region: 'Oromia',
    area: 'Adama Main Road',
    note: 'Proposed safe first-contact point (not confirmed)',
    isDemo: true,
  },
  {
    id: 'enat-hawassa',
    name: 'Enat Bank — Hawassa Branch (DEMO DATA)',
    region: 'Sidama',
    area: 'Hawassa Piazza',
    note: 'Proposed safe first-contact point (not confirmed)',
    isDemo: true,
  },
];
