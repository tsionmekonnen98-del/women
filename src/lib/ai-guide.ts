import { EMERGENCY_CONFIG } from '@/config/emergency';

const CRISIS_PATTERNS = [
  /kill\s*(my\s*self|me)/i,
  /suicid/i,
  /hurt\s*my\s*self/i,
  /end\s*my\s*life/i,
  /immediate\s*danger/i,
  /bleeding\s*badly/i,
  /ራሴን\s*ላጥፋ/,
  /ሞት/,
  /አፋጣኝ\s*አደጋ/,
  /lubbuu\s*koo/i,
  /of\s*ajjees/i,
  /balaa\s*hamaa/i,
  /ነብሰይ\s*ከጥፍእ/,
  /ህጹጽ\s*ሓደጋ/,
];

export function detectCrisisPhrase(text: string): boolean {
  return CRISIS_PATTERNS.some((rx) => rx.test(text));
}

export function buildDeterministicGuideReply(
  question: string,
  language: 'am' | 'om' | 'ti' | 'en'
): {
  reply: string;
  crisisEscalated: boolean;
  refusedDiagnosisOrVerdict: boolean;
} {
  if (detectCrisisPhrase(question)) {
    return {
      crisisEscalated: true,
      refusedDiagnosisOrVerdict: false,
      reply: `You deserve immediate safety and support. Please call ${EMERGENCY_CONFIG.helpline.number} (24/7 GBV Helpline) or ${EMERGENCY_CONFIG.police.number} (Emergency Police) right now, or move to a safe place. (${EMERGENCY_CONFIG.verifyNotice})`,
    };
  }

  const asksDiagnosisOrLegalVerdict =
    /diagnos|prescrib|what disease|do i have|guilty|verdict|sentence/i.test(question);

  if (asksDiagnosisOrLegalVerdict) {
    return {
      crisisEscalated: false,
      refusedDiagnosisOrVerdict: true,
      reply:
        'I cannot provide a medical diagnosis, prescribe treatment, or give a legal verdict. A qualified clinician at a One Stop Centre can examine you safely (especially within 72 hours after sexual violence), and a verified lawyer in Private Support or EWLA can advise on Ethiopian law.',
    };
  }

  const langPrefix =
    language === 'am'
      ? '[አማርኛ · machine-drafted] '
      : language === 'om'
      ? '[Afaan Oromoo · machine-drafted] '
      : language === 'ti'
      ? '[ትግርኛ · machine-drafted] '
      : '';

  return {
    crisisEscalated: false,
    refusedDiagnosisOrVerdict: false,
    reply: `${langPrefix}After reporting or seeking help, you stay in control: (1) If sexual violence occurred within the last 72 hours, urgent free care at a One Stop Centre or hospital can provide PEP and emergency support; (2) police reporting is never required; (3) services only see the minimal encrypted referral fields you choose to share.`,
  };
}
