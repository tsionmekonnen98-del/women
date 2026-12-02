import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

export type LangCode = 'am' | 'om' | 'ti' | 'en';

export const LANG_LIST: Array<{
  code: LangCode;
  nativeLabel: string;
  englishLabel: string;
  draftNotice: string | null;
}> = [
  { code: 'am', nativeLabel: 'አማርኛ', englishLabel: 'Amharic', draftNotice: 'needs native-speaker review' },
  { code: 'om', nativeLabel: 'Afaan Oromoo', englishLabel: 'Afaan Oromoo', draftNotice: 'needs native-speaker review' },
  { code: 'ti', nativeLabel: 'ትግርኛ', englishLabel: 'Tigrinya', draftNotice: 'needs native-speaker review' },
  { code: 'en', nativeLabel: 'English', englishLabel: 'English', draftNotice: null },
];

export const resources = {
  en: {
    translation: {
      hope: {
        notAlone: 'You are not alone.',
        safetyFirst: 'Your safety comes first.',
        yourChoice: 'You decide what is shared.',
      },
      home: {
        title: 'Tesfa / ተስፋ',
        subtitle: 'You are not alone. Everything here is free and in your control.',
        t1: 'I need help now',
        t2: 'Tell what happened',
        t3: 'Help near me',
        t4: 'Lawyer and counsellor',
        t5: 'Money and independence',
        t6: 'Check-in "I\'m safe"',
        quickExit: 'Quick Exit',
        listen: 'Listen',
        mute: 'Mute',
        unmute: 'Unmute',
      },
      bottom: {
        listen: 'Listen',
        lang: 'Language',
        textSize: 'Text Size',
        contrast: 'Contrast',
        mute: 'Mute',
        more: 'More',
      },
      safetyCards: {
        c1Title: 'Your safety comes first',
        c1Body: 'Leave instantly anytime using Quick Exit, Escape, or triple-tapping the header.',
        c2Title: 'What this app cannot hide',
        c2Body: 'No web app can hide browser history (unless you use a Private/Incognito window), an installed app icon and name, shared device accounts, cloud backups, or mobile operator SMS/USSD logs.',
        c3Title: 'You decide what is shared',
        c3Body: 'Reports use taps only with no names or free text. Services only receive what you consent to toggle on.',
      },
    },
  },
  am: {
    translation: {
      hope: {
        notAlone: 'ብቻሽን አይደለሽም።',
        safetyFirst: 'ደህንነትሽ ይቀድማል።',
        yourChoice: 'የሚጋራውን አንቺ ትወስኛለሽ።',
      },
      home: {
        title: 'ተስፋ · Tesfa',
        subtitle: 'ብቻሽን አይደለሽም። ሁሉም ነገር ነጻና በቁጥጥርሽ ስር ነው። (needs native-speaker review)',
        t1: 'አሁን እርዳታ እፈልጋለሁ',
        t2: 'የሆነውን ንገሪን',
        t3: 'በአቅራቢያዬ ያለ እርዳታ',
        t4: 'ጠበቃና አማካሪ',
        t5: 'ገንዘብና ነፃነት',
        t6: 'ደህና ነኝ',
        quickExit: 'ውጣ',
        listen: 'አዳምጪ',
        mute: 'ድምፅ ዝጋ',
        unmute: 'ድምፅ ክፈት',
      },
      bottom: {
        listen: 'አዳምጪ',
        lang: 'ቋንቋ',
        textSize: 'ጽሑፍ',
        contrast: 'ንፅፅር',
        mute: 'ዝጋ',
        more: 'ተጨማሪ',
      },
      safetyCards: {
        c1Title: 'ደህንነትሽ ይቀድማል',
        c1Body: 'በማንኛውም ጊዜ ውጣ፣ Esc ወይም ራስጌውን 3 ጊዜ በመንካት ወዲያውኑ መውጣት ትችያለሽ።',
        c2Title: 'ይህ መተግበሪያ መደበቅ የማይችለው',
        c2Body: 'የአሳሽ ታሪክ (የግል መስኮት ካልተጠቀምሽ)፣ የተጫነ አዶና ስም፣ የጋራ መለያ፣ ደመና ምትኬ እና የቴሌኮም SMS/USSD መዝገብ።',
        c3Title: 'የሚጋራውን አንቺ ትወስኛለሽ',
        c3Body: 'ሪፖርቶች በመንካት ብቻ ናቸው። ስም ወይም ጽሑፍ አይሰበሰብም።',
      },
    },
  },
  om: {
    translation: {
      hope: {
        notAlone: 'Kophaa kee miti.',
        safetyFirst: 'Nageenyi kee dursa.',
        yourChoice: 'Waan qoodamu si’atu murteessa.',
      },
      home: {
        title: 'Tesfa',
        subtitle: 'Kophaa kee miti. Hundi bilisaa fi to’annoo kee jala jira. (needs native-speaker review)',
        t1: 'Amma gargaarsa nan barbaada',
        t2: 'Waan ta’e himi',
        t3: 'Gargaarsa dhiyoo',
        t4: 'Abukaatoo fi gorsaa',
        t5: 'Maallaqaa fi bilisummaa',
        t6: 'Ani nagaa dha',
        quickExit: 'Bahi',
        listen: 'Dhaggeeffadhu',
        mute: 'Sagalee cufi',
        unmute: 'Sagalee bani',
      },
      bottom: {
        listen: 'Dhaggeeffadhu',
        lang: 'Afaan',
        textSize: 'Barruu',
        contrast: 'Ifa',
        mute: 'Cufi',
        more: 'Dabalata',
      },
      safetyCards: {
        c1Title: 'Nageenyi kee dursa',
        c1Body: 'Yeroo barbaaddetti Bahi cuqaasuun hatattamaan bahuu dandeessa.',
        c2Title: 'Waan appiin kun dhoksuu hin dandeenye',
        c2Body: 'Seenaa biraawuzarii, mallattoo fe’ame, kuusaa duumessaa fi galmee SMS/USSD.',
        c3Title: 'Waan qoodamu si’atu murteessa',
        c3Body: 'Gabaasni tuquudhaan qofa. Maqaa fi barruun hin sassaabamu.',
      },
    },
  },
  ti: {
    translation: {
      hope: {
        notAlone: 'በይንኺ ኣይኮንክን።',
        safetyFirst: 'ድሕንነትኪ ይቅድም።',
        yourChoice: 'ዝካፈል ንስኺ ትውስኒ።',
      },
      home: {
        title: 'Tesfa · ተስፋ',
        subtitle: 'በይንኺ ኣይኮንክን። ኩሉ ነጻን ኣብ ትሕቲ ቁጽጽርክን እዩ። (needs native-speaker review)',
        t1: 'ሕጂ ሓገዝ የድልየኒ',
        t2: 'ዘጋጠመ ንገሪ',
        t3: 'ኣብ ጥቃይ ዘሎ ሓገዝ',
        t4: 'ጠበቃን ኣማኻርን',
        t5: 'ገንዘብን ነጻነትን',
        t6: 'ደሓን እየ',
        quickExit: 'ውጻእ',
        listen: 'ስምዒ',
        mute: 'ድምጺ ዕጸው',
        unmute: 'ድምጺ ክፈት',
      },
      bottom: {
        listen: 'ስምዒ',
        lang: 'ቋንቋ',
        textSize: 'ጽሑፍ',
        contrast: 'ንጽጽር',
        mute: 'ዕጸው',
        more: 'ተወሳኺ',
      },
      safetyCards: {
        c1Title: 'ድሕንነትኪ ይቅድም',
        c1Body: 'ኣብ ዝኾነ ግዜ ውጻእ ወይ Esc ብምጥዋቅ ብቅጽበት ክትወጽኢ ትኽእሊ።',
        c2Title: 'እዚ መተግበሪ ክሓብኦ ዘይክእል',
        c2Body: 'ታሪኽ መርበብ፣ ዝተጻዕነ ምልክት፣ ናይ ሓባር ደመና ምትካእን መዝገብ SMS/USSDን።',
        c3Title: 'ዝካፈል ንስኺ ትውስኒ',
        c3Body: 'ጸብጻብ ብምጥዋቅ ጥራይ እዩ። ስም ወይ ጽሑፍ ኣይእከብን።',
      },
    },
  },
};

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  });
}

export default i18n;
