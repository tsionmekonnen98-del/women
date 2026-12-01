import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

export const LANGUAGE_META = [
  {
    code: 'am' as const,
    label: 'አማርኛ',
    englishName: 'Amharic',
    reviewNotice: 'Machine-drafted — needs native-speaker review',
    speechLang: 'am-ET',
  },
  {
    code: 'om' as const,
    label: 'Afaan Oromoo',
    englishName: 'Afaan Oromoo',
    reviewNotice: 'Machine-drafted — needs native-speaker review',
    speechLang: 'om-ET',
  },
  {
    code: 'ti' as const,
    label: 'ትግርኛ',
    englishName: 'Tigrinya',
    reviewNotice: 'Machine-drafted — needs native-speaker review',
    speechLang: 'ti-ET',
  },
  {
    code: 'en' as const,
    label: 'English',
    englishName: 'English',
    reviewNotice: null,
    speechLang: 'en-US',
  },
];

export const resources = {
  en: {
    translation: {
      app: {
        disguiseTitle: 'Daily Notes',
        quickExit: 'Quick Exit',
        safeModeBanner: 'Private Mode · Memory-only by default',
        machineDraftNote: '',
      },
      nav: {
        home: 'Home',
        getHelp: 'Get Help',
        report: 'Report',
        checkin: 'Check-in',
        myPlan: 'My Plan',
        settings: 'Settings & Privacy',
      },
      home: {
        greeting: 'You are in control here.',
        subtitle: 'Everything is private, every step is optional, and free help always comes first.',
        cards: {
          helpNow: 'I need help now',
          helpNowDesc: '24/7 helplines & urgent triage',
          findHelp: 'Find help that fits me',
          findHelpDesc: 'Free medical, shelter & legal services first',
          makeReport: 'Make a report',
          makeReportDesc: 'Encrypted on your phone; police never required',
          checkin: 'Check-in',
          checkinDesc: 'Safe-return timer & trusted contact',
          privateSupport: 'Private support',
          privateSupportDesc: 'Verified lawyers & counsellors (free options first)',
          myCase: 'My case & plan',
          myCaseDesc: 'Check status with code + secret phrase',
        },
      },
      onboarding: {
        chooseLanguage: 'Choose your language',
        listen: 'Listen',
        skip: 'Skip',
        next: 'Continue',
        card1Title: 'Your safety comes first',
        card1Body: 'You can leave this space instantly at any time with Quick Exit, triple-tap, or the Escape key.',
        card2Title: 'What this app cannot hide',
        card2Body: 'No web app can hide browser history (unless you use a private/incognito window), an installed home-screen icon, shared Google/iCloud backups, or mobile operator logs for SMS/USSD.',
        card3Title: 'You decide what is shared',
        card3Body: 'Your full report stays encrypted on your device. Services only see what you explicitly toggle on. Police reporting is never required.',
        pinTitle: 'Create your secret PIN',
        pinBody: 'Your PIN locks your private space. Optional: add a Duress PIN that opens harmless Daily Notes with zero real data if someone forces you to unlock.',
      },
      triage: {
        title: 'Urgent safety check',
        immediateDanger: 'If you are in immediate physical danger, call 7711 (GBV Helpline) or 991 (Police) or move to a safe place now.',
        skipQuestion: 'Skip this question',
      },
      report: {
        title: 'Confidential Report',
        subtitle: 'Encrypted with AES-256-GCM before anything leaves your phone. No perpetrator names or photos are ever collected.',
        minorNotice: 'Youth Protection Mode (<18): We use plain, age-appropriate steps and collect only the minimum details. Note: mandatory child-protection reporting laws may apply in Ethiopia (legal review pending).',
      },
      privacy: {
        title: 'Privacy Promise, Responsible Data & AI',
      },
    },
  },
  am: {
    translation: {
      app: {
        disguiseTitle: 'Daily Notes',
        quickExit: 'ፈጣን መውጫ',
        safeModeBanner: 'የግል ሁኔታ · በማህደረ ትውስታ ብቻ',
        machineDraftNote: 'በማሽን የተተረጎመ — የአፍ መፍቻ ቋንቋ ግምገማ ያስፈልገዋል (needs native-speaker review)',
      },
      nav: {
        home: 'መነሻ',
        getHelp: 'እርዳታ ያግኙ',
        report: 'ሪፖርት',
        checkin: 'ቼክ-ኢን',
        myPlan: 'የእኔ እቅድ',
        settings: 'ቅንብሮች እና ግላዊነት',
      },
      home: {
        greeting: 'እዚህ ሙሉ ቁጥጥር አለዎት።',
        subtitle: 'ሁሉም ነገር ሚስጥራዊ ነው፤ እያንዳንዱ ጥያቄ መዝለል ይቻላል፤ ነጻ እርዳታ ሁልጊዜ ይቀድማል።',
        cards: {
          helpNow: 'አሁን እርዳታ እፈልጋለሁ',
          helpNowDesc: 'የ24/7 የእርዳታ ስልክ እና ፈጣን ምዘና',
          findHelp: 'ለእኔ የሚስማማ እርዳታ',
          findHelpDesc: 'ነጻ ህክምና፣ መጠለያ እና የህግ እርዳታ ይቀድማል',
          makeReport: 'ሪፖርት አድርግ',
          makeReportDesc: 'በስልክዎ ላይ የተመሰጠረ፤ ፖሊስ አይገደድም',
          checkin: 'የደህንነት ቼክ-ኢን',
          checkinDesc: 'የመመለሻ ሰዓት እና ታማኝ ሰው',
          privateSupport: 'የግል ባለሙያ እርዳታ',
          privateSupportDesc: 'የተረጋገጡ ጠበቆች እና አማካሪዎች (ነጻ ይቀድማል)',
          myCase: 'ጉዳዬ እና እቅዴ',
          myCaseDesc: 'በኮድ እና ሚስጥር ቃል ሁኔታን ይፈትሹ',
        },
      },
      onboarding: {
        chooseLanguage: 'ቋንቋዎን ይምረጡ',
        listen: 'ያዳምጡ',
        skip: 'ዝለል',
        next: 'ቀጥል',
        card1Title: 'ደህንነትዎ ይቀድማል',
        card1Body: 'በፈለጉት ጊዜ በፈጣን መውጫ ወይም Esc በመጫን ወዲያውኑ መውጣት ይችላሉ።',
        card2Title: 'ይህ መተግበሪያ መደበቅ የማይችለው ነገር',
        card2Body: 'የአሳሽ ታሪክ (የግል መስኮት ካልተጠቀሙ)፣ የተጫነ አዶ፣ የጋራ ደመና ምትኬ እና የቴሌኮም SMS/USSD መዝገብ መደበቅ አይቻልም።',
        card3Title: 'የሚጋራውን እርስዎ ይወስናሉ',
        card3Body: 'ሙሉ ሪፖርትዎ በስልክዎ ላይ ተመስጠሮ ይቆያል። ወደ ፖሊስ ማመልከት በፍጹም አይገደድም።',
        pinTitle: 'ሚስጥራዊ PIN ይፍጠሩ',
        pinBody: 'የግል ቦታዎን በPIN ይቆልፉ። አማራጭ፡ የማስገደጃ (Duress) PIN ባዶ ማስታወሻ ይከፍታል።',
      },
      triage: {
        title: 'ፈጣን የደህንነት ምርመራ',
        immediateDanger: 'አፋጣኝ አደጋ ውስጥ ከሆኑ 7711 ወይም 991 ይደውሉ ወይም አሁን ወደ ደህንነቱ የተጠበቀ ቦታ ይሂዱ።',
        skipQuestion: 'ይህን ጥያቄ ዝለል',
      },
      report: {
        title: 'ሚስጥራዊ ሪፖርት',
        subtitle: 'ከመላኩ በፊት በAES-256-GCM ይመሰጠራል። የተጠርጣሪ ስም ወይም ፎቶ አይሰበሰብም።',
        minorNotice: 'ከ18 ዓመት በታች ጥበቃ፡ ቀላል ቋንቋ እንጠቀማለን እና አነስተኛ መረጃ ብቻ እንሰበስባለን።',
      },
      privacy: {
        title: 'የግላዊነት ቃል ኪዳን እና ኃላፊነት የሚሰማው መረጃ',
      },
    },
  },
  om: {
    translation: {
      app: {
        disguiseTitle: 'Daily Notes',
        quickExit: 'Bahiinsa Ariifataa',
        safeModeBanner: 'Haala Dhuunfaa · Kuusaa yaadannoo keessatti qofa',
        machineDraftNote: 'Maashinaan kan hiikame — gulaallii afaan dhalootaa barbaachisa (needs native-speaker review)',
      },
      nav: {
        home: 'Fuula Duraa',
        getHelp: 'Gargaarsa Argadhu',
        report: 'Gabaasi',
        checkin: 'Sakatta’iinsa',
        myPlan: 'Karoora Koo',
        settings: 'Qindaa’inaa fi Iccitii',
      },
      home: {
        greeting: 'Asitti to’annoo guutuu qabda.',
        subtitle: 'Wanti hundi iccitiidha, gaaffii kamiyyuu darbuu dandeessa, gargaarsi bilisaa yeroo hunda dursa.',
        cards: {
          helpNow: 'Amma gargaarsa nan barbaada',
          helpNowDesc: 'Sarara gargaarsaa 24/7 fi qorannoo ariifataa',
          findHelp: 'Gargaarsa naaf ta’u argadhu',
          findHelpDesc: 'Yaala, bakka qubsumaa fi seera bilisaa dursa',
          makeReport: 'Gabaasa godhi',
          makeReportDesc: 'Bilbila kee irratti icciteeffama; poolisiin dirqama miti',
          checkin: 'Sakatta’iinsa nageenyaa',
          checkinDesc: 'Sa’aatii deebii fi nama amanamaa',
          privateSupport: 'Deeggarsa ogeessaa dhuunfaa',
          privateSupportDesc: 'Abukaatotaa fi gorsitoota mirkanaa’an (bilisaa dursa)',
          myCase: 'Dhimma koo fi karoora',
          myCaseDesc: 'Koodii fi jecha iccitiitiin haala ilaali',
        },
      },
      onboarding: {
        chooseLanguage: 'Afaan kee filadhu',
        listen: 'Dhaggeeffadhu',
        skip: 'Darbi',
        next: 'Itti fufi',
        card1Title: 'Nageenyi kee dursa',
        card1Body: 'Yeroo barbaaddetti Bahiinsa Ariifataa ykn Esc cuqaasuun hatattamaan bahuu dandeessa.',
        card2Title: 'Waan appiin kun dhoksuu hin dandeenye',
        card2Body: 'Seenaa biraawuzarii (yoo foddaa dhuunfaa hin fayyadamne), mallattoo fe’ame, kuusaa duumessaa fi galmee SMS/USSD.',
        card3Title: 'Waan qoodamu si’atu murteessa',
        card3Body: 'Gabaasni guutuun bilbila kee irratti icciteeffama. Poolisiitti himachuun gonkumaa dirqama miti.',
        pinTitle: 'PIN iccitii uumi',
        pinBody: 'Bakka dhuunfaa kee PIN’n cufi. Filannoo: PIN dirqisiisaa (Duress) yaadannoo duwwaa bana.',
      },
      triage: {
        title: 'Sakatta’iinsa nageenyaa ariifataa',
        immediateDanger: 'Balaa qaamaa hatattamaa keessa yoo jiraatte 7711 ykn 991 bilbili ykn amma bakka nagaatti deemi.',
        skipQuestion: 'Gaaffii kana darbi',
      },
      report: {
        title: 'Gabaasa Iccitii',
        subtitle: 'Osooo hin ergamin AES-256-GCM’n icciteeffama. Maqaa ykn suuraa shakkamaa hin sassaabu.',
        minorNotice: 'Eegumsa Dargaggoo (<18): Afaan salphaa fayyadamna, odeeffannoo xiqqaa qofa sassaabna.',
      },
      privacy: {
        title: 'Waadaa Iccitii fi Daataa Itti Gaafatamummaa',
      },
    },
  },
  ti: {
    translation: {
      app: {
        disguiseTitle: 'Daily Notes',
        quickExit: 'ቅልጡፍ መውጽኢ',
        safeModeBanner: 'ውልቃዊ ኩነታት · ኣብ ሜሞሪ ጥራይ',
        machineDraftNote: 'ብማሽን ዝተተርጎመ — ብተዛራባይ ቋንቋ ክረአ የድሊ (needs native-speaker review)',
      },
      nav: {
        home: 'መበገሲ',
        getHelp: 'ሓገዝ ርኸቢ',
        report: 'ጸብጻብ',
        checkin: 'ምርግጋጽ',
        myPlan: 'መደበይ',
        settings: 'ቅጥዕታትን ምስጢርን',
      },
      home: {
        greeting: 'ኣብዚ ሙሉእ ቁጽጽር ኣለኪ።',
        subtitle: 'ኩሉ ምስጢራዊ እዩ፣ ዝኾነ ሕቶ ክትዘልሊ ትኽእሊ፣ ነጻ ሓገዝ ኩሉ ግዜ ይቅድም።',
        cards: {
          helpNow: 'ሕጂ ሓገዝ የድልየኒ',
          helpNowDesc: '24/7 መስመር ሓገዝን ቅልጡፍ ምዘናን',
          findHelp: 'ዝሰማምዓኒ ሓገዝ ርኸቢ',
          findHelpDesc: 'ነጻ ሕክምና፣ መዕቆቢ እና ሕጋዊ ሓገዝ ይቅድም',
          makeReport: 'ጸብጻብ ግበሪ',
          makeReportDesc: 'ኣብ ስልክኺ ዝተመስጠረ፤ ፖሊስ ኣይግደድን',
          checkin: 'ምርግጋጽ ድሕንነት',
          checkinDesc: 'ሰዓት መመለሲ እና እሙን ሰብ',
          privateSupport: 'ውልቃዊ ደገፍ ክኢላ',
          privateSupportDesc: 'ዝተረጋገጹ ጠበቃታትን ኣማኸርትን (ነጻ ይቅድም)',
          myCase: 'ጉዳየይን መደበይን',
          myCaseDesc: 'ብኮድን ምስጢር ቃልን ኩነታት ርኣዪ',
        },
      },
      onboarding: {
        chooseLanguage: 'ቋንቋኺ ምረጺ',
        listen: 'ስምዒ',
        skip: 'ዝለሊ',
        next: 'ቀጽሊ',
        card1Title: 'ድሕንነትኪ ይቅድም',
        card1Body: 'ኣብ ዝኾነ ግዜ ብቅልጡፍ መውጽኢ ወይ Esc ብምጥዋቅ ብቅጽበት ክትወጽኢ ትኽእሊ።',
        card2Title: 'እዚ መተግበሪ ክሓብኦ ዘይክእል',
        card2Body: 'ታሪኽ መርበብ (ውልቃዊ መስኮት እንተዘይተጠቂምኪ)፣ ዝተጻዕነ ምልክት፣ ናይ ሓባር ደመና ምትካእን መዝገብ SMS/USSDን።',
        card3Title: 'ዝካፈል ንስኺ ትውስኒ',
        card3Body: 'ሙሉእ ጸብጻብኪ ኣብ ስልክኺ ተመስጢሩ ይጸንሕ። ናብ ፖሊስ ምምልካት ፈጺሙ ኣይግደድን።',
        pinTitle: 'ምስጢራዊ PIN ፍጠሪ',
        pinBody: 'ውልቃዊ ቦታኺ ብPIN ዕጸዊ። ኣማራጺ፡ ናይ ምግዳድ (Duress) PIN ባዶ መዘከርታ ይኸፍት።',
      },
      triage: {
        title: 'ቅልጡፍ ምርመራ ድሕንነት',
        immediateDanger: 'ኣብ ቅልጡፍ ኣካላዊ ሓደጋ እንተሃሊኺ 7711 ወይ 991 ደውሊ ወይ ሕጂ ናብ ውሑስ ቦታ ኪዲ።',
        skipQuestion: 'ነዚ ሕቶ ዝለሊ',
      },
      report: {
        title: 'ምስጢራዊ ጸብጻብ',
        subtitle: 'ቅድሚ ምልኣኹ ብAES-256-GCM ይምስጠር። ስም ወይ ስእሊ ተጠርጣሪ ኣይእከብን።',
        minorNotice: 'ሓለዋ ትሕቲ 18 ዓመት፡ ቀሊል ቋንቋ ንጥቀም፣ ዝወሓደ ሓበሬታ ጥራይ ንእክብ።',
      },
      privacy: {
        title: 'ቃል ኪዳን ምስጢርን ሓላፍነታዊ ዳታን',
      },
    },
  },
};

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });
}

export default i18n;
