ru/**
 * Multilingual Voice Command Parser (English, Amharic, Afaan Oromoo, Tigrinya)
 * Turns natural spoken responses from blind or non-typing users into simple actions.
 */

export type VoiceAction =
  | { type: 'number'; value: number }
  | { type: 'digits'; value: string }
  | { type: 'yes' }
  | { type: 'no' }
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'skip' }
  | { type: 'repeat' }
  | { type: 'help_now' }
  | { type: 'report' }
  | { type: 'near_me' }
  | { type: 'lawyer' }
  | { type: 'money' }
  | { type: 'checkin' }
  | { type: 'quick_exit' }
  | { type: 'unknown'; raw: string };

const NUMBER_WORDS: Record<string, number> = {
  '0': 0, zero: 0, ዜሮ: 0, zeeroo: 0,
  '1': 1, one: 1, አንድ: 1, tokko: 1, ሓደ: 1,
  '2': 2, two: 2, ሁለት: 2, lama: 2, ክልተ: 2,
  '3': 3, three: 3, ሶስት: 3, ሦስት: 3, sadii: 3, ሰለስተ: 3,
  '4': 4, four: 4, አራት: 4, afur: 4, ኣርባዕተ: 4,
  '5': 5, five: 5, አምስት: 5, shan: 5, ሓሙሽተ: 5,
  '6': 6, six: 6, ስድስት: 6, jaha: 6, ሽዱሽተ: 6,
  '7': 7, seven: 7, ሰባት: 7, torba: 7, ሸውዓተ: 7,
  '8': 8, eight: 8, ስምንት: 8, saddeet: 8, ሸሞንተ: 8,
  '9': 9, nine: 9, ዘጠኝ: 9, sagal: 9, ትሽዓተ: 9,
};

export function parseVoiceCommand(transcript: string): VoiceAction {
  const clean = transcript.trim().toLowerCase();
  if (!clean) return { type: 'unknown', raw: transcript };

  // Quick exit keywords
  if (/(quick\s*exit|exit|close|ውጣ|ውጪ|ውጻእ|bahi)/i.test(clean)) {
    return { type: 'quick_exit' };
  }

  // Spoken 4-digit PIN (e.g. "2 4 6 8" or "2468")
  const compactDigits = clean.replace(/\s+/g, '');
  if (/^\d{4}$/.test(compactDigits)) {
    return { type: 'digits', value: compactDigits };
  }

  // Extract individual number words if user spoke multiple digits like "two four six eight"
  const tokens = clean.split(/\s+/);
  if (tokens.length >= 4 && tokens.every((t) => NUMBER_WORDS[t] !== undefined)) {
    const joined = tokens
      .slice(0, 4)
      .map((t) => String(NUMBER_WORDS[t]))
      .join('');
    return { type: 'digits', value: joined };
  }

  // Single number selection ("1", "one", "አንድ", "tokko", "ሓደ")
  for (const t of tokens) {
    if (NUMBER_WORDS[t] !== undefined) {
      return { type: 'number', value: NUMBER_WORDS[t] };
    }
  }

  // Navigation & confirmation intents
  if (/(yes|yeah|ok|safe|አዎ|እሺ|eeyyee|እወ)/i.test(clean)) {
    return { type: 'yes' };
  }
  if (/(no|not safe|danger|አይ|አይደለሁም|miti|ኣይፋል)/i.test(clean)) {
    return { type: 'no' };
  }
  if (/(next|continue|ቀጥል|ቀጥዪ|itti\s*fufi|ቀጽሊ)/i.test(clean)) {
    return { type: 'next' };
  }
  if (/(back|previous|ተመለስ|ተመለሺ|deebi)/i.test(clean)) {
    return { type: 'back' };
  }
  if (/(skip|ዝለል|ዝለሊ|darbi)/i.test(clean)) {
    return { type: 'skip' };
  }
  if (/(repeat|again|listen|ድገም|አዳምጪ|dhaggeeffadhu|ስምዒ)/i.test(clean)) {
    return { type: 'repeat' };
  }

  // Direct route shortcuts
  if (/(help\s*now|urgent|7711|991|አፋጣኝ|እርዳታ|gargaarsa|ሓገዝ)/i.test(clean)) {
    return { type: 'help_now' };
  }
  if (/(report|tell|ሪፖርት|ንገሪን|gabaas|ጸብጻብ)/i.test(clean)) {
    return { type: 'report' };
  }
  if (/(near|clinic|hospital|shelter|አቅራቢያ|መጠለያ|hawaasa)/i.test(clean)) {
    return { type: 'near_me' };
  }
  if (/(lawyer|counsellor|legal|ጠበቃ|አማካሪ|abukaatoo)/i.test(clean)) {
    return { type: 'lawyer' };
  }
  if (/(money|bank|enat|ገንዘብ|ባንክ|maallaqa)/i.test(clean)) {
    return { type: 'money' };
  }
  if (/(check\s*in|timer|ደህና|sakatta)/i.test(clean)) {
    return { type: 'checkin' };
  }

  return { type: 'unknown', raw: transcript };
}
