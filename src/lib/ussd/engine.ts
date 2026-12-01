/**
 * Pure TypeScript USSD Engine (Framework-Agnostic State Machine)
 * =============================================================================
 * Designed so it can run inside Next.js API routes OR be extracted directly
 * into a standalone Node/Express telecom gateway service.
 *
 * Constraints (Section 5B):
 * - Every screen <= 160 characters
 * - 5 numbered options or fewer per screen (plus 0 Exit)
 * - Handles timeout, back (*), 0 Exit
 * - NO free-text narrative (codes only)
 * - Free options always listed BEFORE paid options
 * =============================================================================
 */

import { EMERGENCY_CONFIG } from '@/config/emergency';
import { ETHIOPIA_REGIONS } from '@/lib/directory-data';

export type UssdLang = 'am' | 'om' | 'ti' | 'en';

export interface UssdSessionState {
  sessionId: string;
  phoneHmac: string;
  lang: UssdLang;
  step:
    | 'LANG'
    | 'PIN_SETUP'
    | 'MENU'
    | 'URGENT'
    | 'SERVICES'
    | 'REPORT_TYPE'
    | 'REPORT_REGION'
    | 'REPORT_SERVICE'
    | 'REPORT_DONE'
    | 'CHECKIN_MENU'
    | 'CHECKIN_TIMER'
    | 'PRIVATE_SUPPORT'
    | 'MONEY_INDEPENDENCE'
    | 'TIPS';
  history: string[];
  pin?: string;
  draftReport?: {
    incidentCode?: string;
    region?: string;
    serviceCode?: string;
  };
  lastActivityMs: number;
  expiresAtMs: number;
}

export interface UssdResponse {
  action: 'CON' | 'END';
  message: string;
  session: UssdSessionState;
}

export const USSD_SESSION_TTL_MS = 180_000; // 3 minutes idle timeout
export const USSD_MAX_CHARS = 160;

const COPY: Record<
  UssdLang,
  {
    pinPrompt: string;
    menu: string;
    urgent: string;
    services: string;
    reportType: string;
    reportRegion: string;
    reportService: string;
    checkinMenu: string;
    checkinTimer: string;
    privateSupport: string;
    money: string;
    tips: string;
    bye: string;
    timeout: string;
  }
> = {
  en: {
    pinPrompt: 'Carrier logs USSD. Create 4-digit PIN (0 Exit):',
    menu: '1 Urgent help\n2 Find help\n3 Report\n4 Check-in\n5 Care 6 Money\n0 Exit',
    urgent: `Urgent:\nCall ${EMERGENCY_CONFIG.helpline.number} (24/7)\nPolice ${EMERGENCY_CONFIG.police.number}\n* Back 0 Exit`,
    services: 'Free first:\n1 Gandhi OSC\n2 EWLA Legal\n3 AWSAD Shelter\n* Back 0 Exit',
    reportType: 'Code only:\n1 Physical\n2 Sexual\n3 Threats\n4 Other\n* Back 0 Exit',
    reportRegion: 'Region:\n1 Addis\n2 Oromia\n3 Amhara\n4 Tigray\n5 Other\n* Back',
    reportService: 'Support:\n1 Medical\n2 Shelter\n3 Legal\n4 None\n* Back',
    checkinMenu: 'Check-in:\n1 I am safe\n2 Timer\n3 Need help\n* Back 0 Exit',
    checkinTimer: 'Timer:\n1 30 min\n2 1 hour\n3 2 hours\n* Back 0 Exit',
    privateSupport: 'Free first:\n1 Free EWLA\n2 Lawyer (paid)\n3 Counsellor\n* Back',
    money: 'Enat Bank (Proposed partner): Ask branch in person about women savings. Never share PIN. Free help 1st.\n* Back 0 Exit',
    tips: 'Safety: Keep phone charged, trusted code word, call 7711.\n* Back 0 Exit',
    bye: 'Session closed safely.',
    timeout: 'Session timed out for safety. Dial *123# again.',
  },
  am: {
    pinPrompt: 'USSD ይመዘገባል። ባለ 4 አሃዝ PIN ይፍጠሩ (0 መውጫ):',
    menu: '1 አፋጣኝ እርዳታ\n2 አገልግሎት\n3 ሪፖርት\n4 ቼክ-ኢን\n5 እርዳታ 6 ገንዘብ\n0 መውጫ',
    urgent: `ይደውሉ ${EMERGENCY_CONFIG.helpline.number} ወይም ${EMERGENCY_CONFIG.police.number}\n* ተመለስ 0 መውጫ`,
    services: 'ነጻ ይቀድማል:\n1 ጋንዲ OSC\n2 EWLA ህግ\n3 AWSAD መጠለያ\n* ተመለስ',
    reportType: 'ዓይነት:\n1 አካላዊ\n2 ወሲባዊ\n3 ማስፈራሪያ\n4 ሌላ\n* ተመለስ',
    checkinMenu: '1 ደህና ነኝ\n2 ሰዓት ጀምር\n3 እርዳታ እፈልጋለሁ\n* ተመለስ',
    reportRegion: 'ክልል:\n1 አዲስ አበባ\n2 ኦሮሚያ\n3 አማራ\n4 ትግራይ\n5 ሌላ',
    reportService: 'እርዳታ:\n1 ህክምና\n2 መጠለያ\n3 ህግ\n4 አያስፈልግም',
 
    checkinTimer: 'ሰዓት:\n1 30 ደቂቃ\n2 1 ሰዓት\n3 2 ሰዓት\n* ተመለስ',
    privateSupport: 'ነጻ ይቀድማል:\n1 ነጻ ህግ\n2 ጠበቃ\n3 አማካሪ\n* ተመለስ',
    money: 'እናት ባንክ (የታቀደ አጋር): በቅርንጫፍ ስለ ሴቶች ቁጠባ ይጠይቁ። * ተመለስ 0 መውጫ',
    tips: 'ምክር: 7711 ይደውሉ። * ተመለስ 0 መውጫ',
    bye: 'ክፍለ ጊዜው በደህና ተዘግቷል።',
    timeout: 'ጊዜው አልቋል። እንደገና *123# ይደውሉ።',
  },
  om: {
    pinPrompt: 'USSD ni galmaa’a. PIN dijiitii 4 uumi (0 Bahi):',
    menu: '1 Ariifataa\n2 Tajaajila\n3 Gabaasa\n4 Sakatta’iinsa\n5 Ogeessa\n0 Bahi',
    urgent: `Bilbili ${EMERGENCY_CONFIG.helpline.number} ykn ${EMERGENCY_CONFIG.police.number}\n* Deebi’i 0 Bahi`,
    services: 'Bilisaa dursa:\n1 Gandhi OSC\n2 EWLA Seera\n3 AWSAD\n* Deebi’i',
    reportType: 'Gosa:\n1 Qaamaa\n2 Saalaa\n3 Doorsisa\n4 Kan biraa\n* Deebi’i',
    reportRegion: 'Naannoo:\n1 Finfinnee\n2 Oromiyaa\n3 Amaaraa\n4 Tigraay\n5 Biraa',
    reportService: 'Deeggarsa:\n1 Yaala\n2 Qubsuma\n3 Seera\n4 Hin barbaadu',
    checkinMenu: '1 Nagaa dha\n2 Sa’aatii\n3 Gargaarsa\n* Deebi’i 0 Bahi',
    checkinTimer: 'Sa’aatii:\n1 Daq 30\n2 Sa’a 1\n3 Sa’a 2\n* Deebi’i',
    privateSupport: 'Bilisaa dursa:\n1 Seera bilisaa\n2 Abukaatoo\n3 Gorsaa\n* Deebi’i',
    money: 'Enat Bank (proposed): Damee biratti qusannoo dubartootaa gaafadhu. * Deebi’i',
    tips: '7711 bilbili. * Deebi’i 0 Bahi',
    bye: 'Nagaatti cufameera.',
    timeout: 'Yeroon dhumateera. *123# irra deebi’i.',
  },
  ti: {
    pinPrompt: 'USSD ይምዝገብ። 4-ቁጽሪ PIN ፍጠሪ (0 ውጻእ):',
    menu: '1 ህጹጽ ሓገዝ\n2 ኣገልግሎት\n3 ጸብጻብ\n4 ምርግጋጽ\n5 ክኢላ\n0 ውጻእ',
    urgent: `ደውሊ ${EMERGENCY_CONFIG.helpline.number} ወይ ${EMERGENCY_CONFIG.police.number}\n* ተመለስ 0 ውጻእ`,
    services: 'ነጻ ይቅድም:\n1 ጋንዲ OSC\n2 EWLA ሕጊ\n3 AWSAD\n* ተመለስ',
    reportType: 'ዓይነት:\n1 ኣካላዊ\n2 ጾታዊ\n3 ምፍርራሕ\n4 ካልእ\n* ተመለስ',
    reportRegion: 'ክልል:\n1 ኣዲስ\n2 ኦሮሚያ\n3 ኣምሓራ\n4 ትግራይ\n5 ካልእ',
    reportService: 'ሓገዝ:\n1 ሕክምና\n2 መዕቆቢ\n3 ሕጊ\n4 ኣየድልን',
    checkinMenu: '1 ደሓን እየ\n2 ሰዓት\n3 ሓገዝ\n* ተመለስ 0 ውጻእ',
    checkinTimer: 'ሰዓት:\n1 30 ደ\n2 1 ሰ\n3 2 ሰ\n* ተመለስ',
    privateSupport: 'ነጻ ይቅድም:\n1 ነጻ ሕጊ\n2 ጠበቃ\n3 ኣማኻሪ\n* ተመለስ',
    money: 'Enat Bank (proposed): ብኣካል ንጨንፈር ሕተቲ። * ተመለስ 0 ውጻእ',
    tips: '7711 ደውሊ። * ተመለስ 0 ውጻእ',
    bye: 'ብሰላም ተዓጽዩ።',
    timeout: 'ግዜ ኣብቂዑ። *123# ደውሊ።',
  },
};

function clampScreen(msg: string): string {
  return msg.length <= USSD_MAX_CHARS
    ? msg
    : msg.slice(0, USSD_MAX_CHARS - 3) + '...';
}

export function createInitialUssdSession(
  sessionId: string,
  phoneHmac: string,
  nowMs: number = Date.now()
): UssdSessionState {
  return {
    sessionId,
    phoneHmac,
    lang: 'en',
    step: 'LANG',
    history: [],
    lastActivityMs: nowMs,
    expiresAtMs: nowMs + USSD_SESSION_TTL_MS,
  };
}

export function handleSmsFallbackKeyword(keyword: string): string {
  const norm = keyword.trim().toUpperCase();
  if (norm === 'HELP') {
    return clampScreen(
      `SIMULATED SMS: Urgent help -> Call ${EMERGENCY_CONFIG.helpline.number} (24/7) or ${EMERGENCY_CONFIG.police.number}. Dial *123# anytime.`
    );
  }
  if (norm === 'SAFE') {
    return clampScreen(
      'SIMULATED SMS: Your safe check-in was noted. No alerts sent.'
    );
  }
  return clampScreen('SIMULATED SMS: Send HELP for helpline or SAFE to check in.');
}

export function processUssdInput(
  session: UssdSessionState,
  rawText: string,
  nowMs: number = Date.now()
): UssdResponse {
  const c = COPY[session.lang];

  if (nowMs > session.expiresAtMs) {
    return {
      action: 'END',
      message: clampScreen(c.timeout),
      session,
    };
  }

  const input = rawText.trim();
  const nextSession: UssdSessionState = {
    ...session,
    lastActivityMs: nowMs,
    expiresAtMs: nowMs + USSD_SESSION_TTL_MS,
    draftReport: { ...(session.draftReport ?? {}) },
  };

  // Global Exit
  if (input === '0') {
    return {
      action: 'END',
      message: clampScreen(c.bye),
      session: nextSession,
    };
  }

  // Global Back
  if (input === '*' && nextSession.step !== 'LANG') {
    nextSession.step = 'MENU';
    return {
      action: 'CON',
      message: clampScreen(COPY[nextSession.lang].menu),
      session: nextSession,
    };
  }

  // Initial dial (*123# or empty text)
  if (session.step === 'LANG' && (input === '' || input === '*123#')) {
    return {
      action: 'CON',
      message: clampScreen(
        'WomenSafe:\n1 አማርኛ\n2 Afaan Oromoo\n3 ትግርኛ\n4 English\n0 Exit'
      ),
      session: nextSession,
    };
  }

  switch (session.step) {
    case 'LANG': {
      const langMap: Record<string, UssdLang> = {
        '1': 'am',
        '2': 'om',
        '3': 'ti',
        '4': 'en',
      };
      nextSession.lang = langMap[input] ?? 'en';
      nextSession.step = 'PIN_SETUP';
      return {
        action: 'CON',
        message: clampScreen(COPY[nextSession.lang].pinPrompt),
        session: nextSession,
      };
    }

    case 'PIN_SETUP': {
      if (!/^\d{4}$/.test(input)) {
        return {
          action: 'CON',
          message: clampScreen(COPY[nextSession.lang].pinPrompt),
          session: nextSession,
        };
      }
      nextSession.pin = input;
      nextSession.step = 'MENU';
      return {
        action: 'CON',
        message: clampScreen(COPY[nextSession.lang].menu),
        session: nextSession,
      };
    }

    case 'MENU': {
      if (input === '1') {
        nextSession.step = 'URGENT';
        return { action: 'CON', message: clampScreen(c.urgent), session: nextSession };
      }
      if (input === '2') {
        nextSession.step = 'SERVICES';
        return { action: 'CON', message: clampScreen(c.services), session: nextSession };
      }
      if (input === '3') {
        nextSession.step = 'REPORT_TYPE';
        return { action: 'CON', message: clampScreen(c.reportType), session: nextSession };
      }
      if (input === '4') {
        nextSession.step = 'CHECKIN_MENU';
        return { action: 'CON', message: clampScreen(c.checkinMenu), session: nextSession };
      }
      if (input === '5') {
        nextSession.step = 'PRIVATE_SUPPORT';
        return { action: 'CON', message: clampScreen(c.privateSupport), session: nextSession };
      }
      if (input === '6') {
        nextSession.step = 'MONEY_INDEPENDENCE';
        return { action: 'CON', message: clampScreen(c.money), session: nextSession };
      }
      if (input === '7') {
        nextSession.step = 'TIPS';
        return { action: 'CON', message: clampScreen(c.tips), session: nextSession };
      }
      return { action: 'CON', message: clampScreen(c.menu), session: nextSession };
    }

    case 'REPORT_TYPE': {
      const map: Record<string, string> = {
        '1': 'physical',
        '2': 'sexual',
        '3': 'emotional',
        '4': 'other',
      };
      nextSession.draftReport!.incidentCode = map[input] ?? 'other';
      nextSession.step = 'REPORT_REGION';
      return { action: 'CON', message: clampScreen(c.reportRegion), session: nextSession };
    }

    case 'REPORT_REGION': {
      const idx = Math.max(0, Math.min(ETHIOPIA_REGIONS.length - 1, Number(input) - 1));
      nextSession.draftReport!.region = ETHIOPIA_REGIONS[idx] ?? 'Addis Ababa';
      nextSession.step = 'REPORT_SERVICE';
      return { action: 'CON', message: clampScreen(c.reportService), session: nextSession };
    }

    case 'REPORT_SERVICE': {
      const svcMap: Record<string, string> = {
        '1': 'medical',
        '2': 'shelter',
        '3': 'legal',
        '4': 'none',
      };
      nextSession.draftReport!.serviceCode = svcMap[input] ?? 'none';
      const caseCode = `WS-USSD-${Math.floor(1000 + Math.random() * 9000)}`;
      nextSession.step = 'REPORT_DONE';
      return {
        action: 'END',
        message: clampScreen(
          `SIMULATED Saved (${nextSession.draftReport!.region}). Code: ${caseCode}. PIN: ${nextSession.pin ?? 'set'}. Call 7711 anytime.`
        ),
        session: nextSession,
      };
    }

    case 'CHECKIN_MENU': {
      if (input === '1') {
        return {
          action: 'END',
          message: clampScreen('SIMULATED: Safe check-in recorded.'),
          session: nextSession,
        };
      }
      if (input === '2') {
        nextSession.step = 'CHECKIN_TIMER';
        return { action: 'CON', message: clampScreen(c.checkinTimer), session: nextSession };
      }
      if (input === '3') {
        return {
          action: 'END',
          message: clampScreen(
            `SIMULATED Alert flagged. Call ${EMERGENCY_CONFIG.helpline.number} or ${EMERGENCY_CONFIG.police.number} now.`
          ),
          session: nextSession,
        };
      }
      return { action: 'CON', message: clampScreen(c.checkinMenu), session: nextSession };
    }

    case 'CHECKIN_TIMER': {
      const dur = input === '1' ? '30m' : input === '2' ? '1h' : '2h';
      return {
        action: 'END',
        message: clampScreen(`SIMULATED: ${dur} safe-return timer started.`),
        session: nextSession,
      };
    }

    case 'PRIVATE_SUPPORT': {
      const choice =
        input === '1'
          ? 'Free EWLA Legal Aid queued'
          : input === '2'
          ? 'Verified Lawyer (sliding/free first)'
          : 'Verified Counsellor (free first)';
      return {
        action: 'END',
        message: clampScreen(`SIMULATED: ${choice}. Zero survivor fee.`),
        session: nextSession,
      };
    }

    default:
      return { action: 'CON', message: clampScreen(c.menu), session: nextSession };
  }
}
