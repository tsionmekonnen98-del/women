/**
 * Synthetic DEMO DATA Directory & Partner Registry
 * =============================================================================
 * Every record here is explicitly synthetic DEMO DATA. Never real survivor data.
 * Free / public services MUST ALWAYS rank before paid services.
 * =============================================================================
 */

export type ServiceCategory =
  | 'medical'
  | 'psychosocial'
  | 'legal'
  | 'shelter'
  | 'child_protection';

export type LanguageCode = 'am' | 'om' | 'ti' | 'en';

export interface DirectoryService {
  id: string;
  name: string;
  organization: string;
  region: string;
  city: string;
  serviceTypes: ServiceCategory[];
  languages: LanguageCode[];
  isFree: boolean;
  costLabel: string;
  isChildSafe: boolean;
  accessibleFeatures: ('wheelchair' | 'sign_interpreter' | 'braille_audio' | '24_7')[];
  contactMode: ('in_person' | 'phone' | 'audio_call')[];
  hours: string;
  lat: number;
  lng: number;
  isDemo: true;
  /** Public JWK placeholder for two-layer referral encryption in demo */
  demoKeyId: string;
}

export const ETHIOPIA_REGIONS = [
  'Addis Ababa',
  'Oromia',
  'Amhara',
  'Tigray',
  'Sidama',
  'South Ethiopia',
  'Central Ethiopia',
  'Somali',
  'Afar',
  'Dire Dawa',
] as const;

export const DEMO_DIRECTORY_SERVICES: DirectoryService[] = [
  {
    id: 'partner-osc-gandhi',
    name: 'Gandhi Memorial One Stop Centre (DEMO)',
    organization: 'Public Hospital & Ministry of Health Partner',
    region: 'Addis Ababa',
    city: 'Addis Ababa',
    serviceTypes: ['medical', 'psychosocial', 'legal'],
    languages: ['am', 'om', 'en'],
    isFree: true,
    costLabel: 'Free (Public Service)',
    isChildSafe: true,
    accessibleFeatures: ['wheelchair', '24_7'],
    contactMode: ['in_person', 'phone'],
    hours: '24/7 (72h post-assault care available)',
    lat: 9.0192,
    lng: 38.7525,
    isDemo: true,
    demoKeyId: 'key-osc-gandhi',
  },
  {
    id: 'partner-ewla-addis',
    name: 'EWLA Free Legal Aid Clinic (DEMO)',
    organization: 'Ethiopian Women Lawyers Association',
    region: 'Addis Ababa',
    city: 'Addis Ababa',
    serviceTypes: ['legal'],
    languages: ['am', 'om', 'ti', 'en'],
    isFree: true,
    costLabel: 'Free Legal Aid',
    isChildSafe: true,
    accessibleFeatures: ['wheelchair', 'sign_interpreter'],
    contactMode: ['in_person', 'audio_call'],
    hours: 'Mon–Fri 08:30–17:00',
    lat: 9.0108,
    lng: 38.7612,
    isDemo: true,
    demoKeyId: 'key-ewla',
  },
  {
    id: 'partner-awsad-shelter',
    name: 'AWSAD Safe House & Rehabilitation (DEMO)',
    organization: 'Association for Women’s Sanctuary & Development',
    region: 'Addis Ababa',
    city: 'Addis Ababa',
    serviceTypes: ['shelter', 'psychosocial', 'child_protection'],
    languages: ['am', 'om', 'en'],
    isFree: true,
    costLabel: 'Free Emergency Shelter',
    isChildSafe: true,
    accessibleFeatures: ['24_7', 'braille_audio'],
    contactMode: ['phone', 'in_person'],
    hours: '24/7 confidential intake',
    lat: 9.035,
    lng: 38.74,
    isDemo: true,
    demoKeyId: 'key-awsad',
  },
  {
    id: 'partner-child-protection',
    name: 'Child & Youth Safe Protection Desk (DEMO)',
    organization: 'Women & Social Affairs Child Unit',
    region: 'Addis Ababa',
    city: 'Addis Ababa',
    serviceTypes: ['child_protection', 'psychosocial', 'medical'],
    languages: ['am', 'om', 'ti', 'en'],
    isFree: true,
    costLabel: 'Free Child Protection',
    isChildSafe: true,
    accessibleFeatures: ['wheelchair', 'sign_interpreter', '24_7'],
    contactMode: ['in_person', 'phone'],
    hours: '24/7',
    lat: 9.026,
    lng: 38.748,
    isDemo: true,
    demoKeyId: 'key-cpu',
  },
  {
    id: 'partner-adama-osc',
    name: 'Adama Referral Hospital One Stop Centre (DEMO)',
    organization: 'Oromia Regional Health Bureau',
    region: 'Oromia',
    city: 'Adama',
    serviceTypes: ['medical', 'psychosocial'],
    languages: ['om', 'am'],
    isFree: true,
    costLabel: 'Free (Public Service)',
    isChildSafe: true,
    accessibleFeatures: ['wheelchair', '24_7'],
    contactMode: ['in_person'],
    hours: '24/7',
    lat: 8.54,
    lng: 39.27,
    isDemo: true,
    demoKeyId: 'key-adama',
  },
  {
    id: 'partner-bahirdar-legal',
    name: 'Bahir Dar Women Support & Legal Hub (DEMO)',
    organization: 'Amhara Regional Legal Aid Network',
    region: 'Amhara',
    city: 'Bahir Dar',
    serviceTypes: ['legal', 'psychosocial', 'shelter'],
    languages: ['am', 'en'],
    isFree: true,
    costLabel: 'Free NGO Service',
    isChildSafe: true,
    accessibleFeatures: ['wheelchair'],
    contactMode: ['in_person', 'audio_call'],
    hours: 'Mon–Sat 08:30–17:30',
    lat: 11.5742,
    lng: 37.3614,
    isDemo: true,
    demoKeyId: 'key-bahirdar',
  },
  {
    id: 'partner-mekelle-care',
    name: 'Mekelle Ayder Survivor Care Desk (DEMO)',
    organization: 'Tigray Health & Legal Relief',
    region: 'Tigray',
    city: 'Mekelle',
    serviceTypes: ['medical', 'psychosocial', 'legal'],
    languages: ['ti', 'am', 'en'],
    isFree: true,
    costLabel: 'Free Public & NGO Care',
    isChildSafe: true,
    accessibleFeatures: ['24_7', 'braille_audio'],
    contactMode: ['in_person', 'phone'],
    hours: '24/7',
    lat: 13.4967,
    lng: 39.4753,
    isDemo: true,
    demoKeyId: 'key-mekelle',
  },
  {
    id: 'partner-hawassa-clinic',
    name: 'Hawassa Healing & Counselling Clinic (DEMO)',
    organization: 'Private Trauma-Informed Practice',
    region: 'Sidama',
    city: 'Hawassa',
    serviceTypes: ['psychosocial'],
    languages: ['am', 'om', 'en'],
    isFree: false,
    costLabel: 'Sliding Scale (350–800 ETB)',
    isChildSafe: false,
    accessibleFeatures: ['wheelchair'],
    contactMode: ['audio_call', 'in_person'],
    hours: 'Mon–Fri 09:00–18:00',
    lat: 7.0621,
    lng: 38.4763,
    isDemo: true,
    demoKeyId: 'key-hawassa',
  },
];

/**
 * HARD RULE (Section 2 & Section 10):
 * Free / public options MUST ALWAYS rank strictly before paid options.
 * Platform fees never affect ranking or visibility.
 */
export function sortDirectoryServicesFreeFirst(
  services: DirectoryService[]
): DirectoryService[] {
  return [...services].sort((a, b) => {
    if (a.isFree !== b.isFree) {
      return a.isFree ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });
}

export function filterDirectoryServices(
  services: DirectoryService[],
  filters: {
    serviceType?: ServiceCategory | 'all';
    language?: LanguageCode | 'all';
    region?: string | 'all';
    freeOnly?: boolean;
    accessibleOnly?: boolean;
    isMinor?: boolean;
  }
): DirectoryService[] {
  const filtered = services.filter((item) => {
    if (
      filters.serviceType &&
      filters.serviceType !== 'all' &&
      !item.serviceTypes.includes(filters.serviceType)
    ) {
      return false;
    }
    if (
      filters.language &&
      filters.language !== 'all' &&
      !item.languages.includes(filters.language)
    ) {
      return false;
    }
    if (
      filters.region &&
      filters.region !== 'all' &&
      item.region !== filters.region
    ) {
      return false;
    }
    if (filters.freeOnly && !item.isFree) {
      return false;
    }
    if (filters.accessibleOnly && item.accessibleFeatures.length === 0) {
      return false;
    }
    if (filters.isMinor && !item.isChildSafe) {
      return false;
    }
    return true;
  });

  return sortDirectoryServicesFreeFirst(filtered);
}
