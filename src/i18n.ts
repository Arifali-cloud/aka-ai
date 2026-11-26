import { Language, Track } from './types';

export interface UIStrings {
  appName: string;
  tagline: string;
  academyLabel: string;
  academySub: string;
  nextgenLabel: string;
  nextgenSub: string;
  heroGreetingAcademy: string;
  heroGreetingNextgen: string;
  heroSubAcademy: string;
  heroSubNextgen: string;
  promptPlaceholderAcademy: string;
  promptPlaceholderNextgen: string;
  runPipeline: string;
  runningPipeline: string;
  uploadPhoto: string;
  voiceInput: string;
  listening: string;
  quickStarts: string;
  navHome: string;
  navStudy: string;
  navScanner: string;
  navVault: string;
  pipelineTitle: string;
  pipelineSubtitle: string;
  saveToVault: string;
  savedInVault: string;
  downloadOfflinePack: string;
  listen: string;
  stopListening: string;
  explainSimpler: string;
  translateUrdu: string;
  printSaveCard: string;
  copyText: string;
  copied: string;
  studyStudioTitle: string;
  studyStudioSub: string;
  scannerTitle: string;
  scannerSub: string;
  vaultTitle: string;
  vaultSub: string;
  offlineBadge: string;
}

export const UI_COPY: Record<Language, UIStrings> = {
  en: {
    appName: 'AKA AI',
    tagline: 'Your Multi-Agent Mentor & Everyday Action Hub',
    academyLabel: 'AKA Academy',
    academySub: 'Students & Arts',
    nextgenLabel: 'NextGen & Everyday',
    nextgenSub: 'DIY, Bills & Forms',
    heroGreetingAcademy: 'Assalam-o-Alaikum! Ready to learn without jargon?',
    heroGreetingNextgen: 'Assalam-o-Alaikum! Let’s solve real-world tasks safely.',
    heroSubAcademy:
      'Drop lecture notes, textbook photos, or art ideas — 4 specialized AI agents turn them into summaries, flip-cards, quizzes & 30-day roadmaps.',
    heroSubNextgen:
      'Snap a utility bill, scholarship form, appliance label, or circuit diagram — 4 AI agents extract key numbers, spot risks & draft your action plan.',
    promptPlaceholderAcademy:
      'Paste notes, ask an exam topic, or upload a textbook page / art piece for friendly feedback...',
    promptPlaceholderNextgen:
      'Describe a bill issue, solar/UPS problem, scholarship form, or upload a photo to scan...',
    runPipeline: 'Run 4-Agent Hub',
    runningPipeline: 'Agents Working...',
    uploadPhoto: 'Photo / Scan',
    voiceInput: 'Voice Mic',
    listening: 'Listening...',
    quickStarts: 'Quick-Start Templates for Pakistan',
    navHome: 'Hub',
    navStudy: 'Study Studio',
    navScanner: 'Smart Scanner',
    navVault: 'Saved Vault',
    pipelineTitle: 'Live 4-Agent Orchestration Pipeline',
    pipelineSubtitle: 'Transparent multi-agent workflow powered by Gemini Flash Lite',
    saveToVault: 'Save to Vault',
    savedInVault: 'Saved Offline',
    downloadOfflinePack: 'Download Offline Study Pack',
    listen: 'Listen',
    stopListening: 'Stop Audio',
    explainSimpler: 'Explain Even Simpler',
    translateUrdu: 'Translate to Urdu',
    printSaveCard: 'Print / Save Card',
    copyText: 'Copy Draft',
    copied: 'Copied!',
    studyStudioTitle: 'Study & Skill Studio',
    studyStudioSub:
      'Turn pasted notes or textbook photos into Simple Summaries, Flip-Flashcards, a 5-Question Quiz & a 30-Day Career Roadmap.',
    scannerTitle: 'Smart Scanner & Action Solver',
    scannerSub:
      'Upload an engineering diagram, appliance label, LESCO/K-Electric bill, or scholarship form to extract figures, flag hazards & draft letters.',
    vaultTitle: 'Offline Saved Vault',
    vaultSub:
      'All your saved flashcards, practice quizzes, solved bills, and checklists stay right on your device for zero-bandwidth study.',
    offlineBadge: 'Offline Ready • LocalStorage',
  },
  ur: {
    appName: 'AKA AI',
    tagline: 'آپ کا ملٹی ایجنٹ مینٹر اور روزمرہ ایکشن ہب',
    academyLabel: 'AKA اکیڈمی',
    academySub: 'طلبہ اور آرٹس',
    nextgenLabel: 'نیکسٹ جین اور روزمرہ',
    nextgenSub: 'انجینئرنگ، بل اور فارم',
    heroGreetingAcademy: 'السلام علیکم! آسان زبان میں سیکھنے کے لیے تیار ہیں؟',
    heroGreetingNextgen: 'السلام علیکم! آئیے روزمرہ مسائل محفوظ طریقے سے حل کریں۔',
    heroSubAcademy:
      'اپنے نوٹس، کتاب کی تصویر یا آرٹ آئیڈیا دیں — 4 AI ایجنٹس فوری خلاصہ، فلیش کارڈز، کوئز اور 30 دن کا روڈ میپ بنائیں گے۔',
    heroSubNextgen:
      'بجلی کا بل، اسکالرشپ فارم، مشین کا لیبل یا ڈایاگرام اپلوڈ کریں — 4 AI ایجنٹس نمبر نکالیں گے، خطرات بتائیں گے اور درخواست لکھیں گے۔',
    promptPlaceholderAcademy:
      'نوٹس پیسٹ کریں، کوئی سبق پوچھیں، یا کتاب کے صفحے کی تصویر اپلوڈ کریں...',
    promptPlaceholderNextgen:
      'بجلی کے بل، سولر/UPS، اسکالرشپ فارم کا مسئلہ لکھیں یا تصویر اپلوڈ کریں...',
    runPipeline: '4 ایجنٹس چلائیں',
    runningPipeline: 'ایجنٹس کام کر رہے ہیں...',
    uploadPhoto: 'تصویر / اسکین',
    voiceInput: 'وائس مائیک',
    listening: 'سن رہا ہے...',
    quickStarts: 'فوری شروعات کے نمونے',
    navHome: 'ہب',
    navStudy: 'اسٹڈی اسٹوڈیو',
    navScanner: 'اسمارٹ اسکینر',
    navVault: 'محفوظ والٹ',
    pipelineTitle: 'لائیو 4-ایجنٹ آرکیسٹریشن پائپ لائن',
    pipelineSubtitle: 'Gemini Flash Lite سے چلنے والا شفاف ملٹی ایجنٹ نظام',
    saveToVault: 'والٹ میں محفوظ کریں',
    savedInVault: 'آف لائن محفوظ',
    downloadOfflinePack: 'آف لائن اسٹڈی پیک ڈاؤن لوڈ کریں',
    listen: 'سنیں',
    stopListening: 'آواز بند کریں',
    explainSimpler: 'مزید آسان سمجھائیں',
    translateUrdu: 'اردو میں ترجمہ کریں',
    printSaveCard: 'پرنٹ / کارڈ محفوظ کریں',
    copyText: 'خط کاپی کریں',
    copied: 'کاپی ہو گیا!',
    studyStudioTitle: 'اسٹڈی اور اسکل اسٹوڈیو',
    studyStudioSub:
      'نوٹس یا کتاب کی تصویر سے آسان خلاصہ، فلیش کارڈز، 5 سوالوں کا کوئز اور 30 دن کا کیریئر روڈ میپ بنائیں۔',
    scannerTitle: 'اسمارٹ اسکینر اور ایکشن سالور',
    scannerSub:
      'بل، اسکالرشپ فارم، آلات کا لیبل یا انجینئرنگ ڈایاگرام اسکین کریں — اہم اعداد، حفاظتی خطرات اور مکمل چیک لسٹ حاصل کریں۔',
    vaultTitle: 'آف لائن محفوظ والٹ',
    vaultSub:
      'آپ کے تمام فلیش کارڈز، کوئز اور چیک لسٹ انٹرنیٹ کے بغیر بھی دوبارہ دیکھنے کے لیے محفوظ رہتے ہیں۔',
    offlineBadge: 'آف لائن دستیاب • لوکل اسٹوریج',
  },
  roman_ur: {
    appName: 'AKA AI',
    tagline: 'Aapka Multi-Agent Mentor aur Rozmarra Action Hub',
    academyLabel: 'AKA Academy',
    academySub: 'Students & Arts',
    nextgenLabel: 'NextGen & Daily Life',
    nextgenSub: 'DIY, Bills & Forms',
    heroGreetingAcademy: 'Assalam-o-Alaikum! Bina mushkil jargon ke seekhein!',
    heroGreetingNextgen: 'Assalam-o-Alaikum! Rozmarra masail safely solve karein.',
    heroSubAcademy:
      'Notes paste karein ya textbook photo upload karein — 4 AI agents foran summary, flip-cards, quiz aur 30-day roadmap bana dein ge.',
    heroSubNextgen:
      'Utility bill, scholarship form, appliance label ya diagram scan karein — 4 AI agents figures nikaalein, hazards batayein aur action plan dein.',
    promptPlaceholderAcademy:
      'Apne notes paste karein, exam topic poochein, ya textbook page / design ki photo upload karein...',
    promptPlaceholderNextgen:
      'Bill ka masla, solar/UPS check, scholarship form ya kisi diagram ki photo upload karein...',
    runPipeline: '4-Agent Hub Chalayein',
    runningPipeline: 'Agents Kaam Kar Rahe Hain...',
    uploadPhoto: 'Photo / Scan',
    voiceInput: 'Voice Mic',
    listening: 'Sun raha hai...',
    quickStarts: 'Pakistani Students & Daily Life Quick-Starts',
    navHome: 'Hub',
    navStudy: 'Study Studio',
    navScanner: 'Smart Scanner',
    navVault: 'Saved Vault',
    pipelineTitle: 'Live 4-Agent Orchestration Pipeline',
    pipelineSubtitle: 'Gemini Flash Lite par chalne wala transparent multi-agent workflow',
    saveToVault: 'Vault Mein Save Karein',
    savedInVault: 'Offline Saved',
    downloadOfflinePack: 'Download Offline Study Pack',
    listen: 'Sunein (Audio)',
    stopListening: 'Audio Band',
    explainSimpler: 'Aur Asaan Samjhayein',
    translateUrdu: 'Urdu Mein Tarjuma',
    printSaveCard: 'Print / Save Card',
    copyText: 'Draft Copy Karein',
    copied: 'Copy Ho Gaya!',
    studyStudioTitle: 'Study & Skill Studio',
    studyStudioSub:
      'Notes ya textbook photo ko Simple Summary, Flip-Flashcards, 5-Question Quiz aur 30-Day Roadmap mein badlein.',
    scannerTitle: 'Smart Scanner & Action Solver',
    scannerSub:
      'LESCO/K-Electric bill, scholarship form, appliance label ya circuit diagram scan karein — numbers, hazards aur letter draft paayein.',
    vaultTitle: 'Offline Saved Vault',
    vaultSub:
      'Aapke tamam flashcards, quizzes, bills aur checklists device par offline save rehte hain — kam internet par bhi access karein.',
    offlineBadge: 'Offline Ready • LocalStorage',
  },
};

export interface QuickStartChip {
  label: string;
  prompt: string;
  tag: string;
}

export const QUICK_STARTS: Record<Track, Record<Language, QuickStartChip[]>> = {
  academy: {
    en: [
      {
        label: "FSc Physics: Newton's Laws → Cards & Quiz",
        tag: 'Exam Prep',
        prompt:
          "Explain Newton's 3 Laws of Motion for Pakistani FSc Part 1 students using cricket and rikshaw examples. Give me flip-flashcards, a 5-question practice quiz, and a 30-day exam mastery roadmap.",
      },
      {
        label: '30-Day No-Code & Freelance Design Roadmap',
        tag: 'Career',
        prompt:
          'I am a university student in Pakistan with a basic laptop and slow internet. Build a zero-jargon 30-day roadmap to learn Canva/Figma + no-code portfolio building, plus flashcards and a self-check quiz.',
      },
      {
        label: 'Matric Biology: Photosynthesis Made Simple',
        tag: 'Science',
        prompt:
          'Break down Photosynthesis (light and dark reactions, chlorophyll, ATP) for Matric Class 9 students in super simple everyday language with flashcards and 5 MCQs.',
      },
      {
        label: 'Creative Poster Design Critique Checklist',
        tag: 'Arts',
        prompt:
          'Teach me the 5 core visual hierarchy rules for designing a clean college event poster (contrast, typography, spacing, color balance) with flashcards and a practice quiz.',
      },
    ],
    ur: [
      {
        label: 'ایف ایس سی فزکس: نیوٹن کے قوانین اور کوئز',
        tag: 'امتحان',
        prompt:
          'پاکستانی FSc طلبہ کے لیے نیوٹن کے حرکت کے تینوں قوانین کرکٹ کی مثالوں سے آسان اردو میں سمجھائیں، اور فلیش کارڈز، 5 سوالوں کا کوئز اور 30 دن کا اسٹڈی پلان بنائیں۔',
      },
      {
        label: '30 دن کا نو-کوڈ اور فری لانس کیریئر روڈ میپ',
        tag: 'کیریئر',
        prompt:
          'پاکستانی یونیورسٹی طلبہ کے لیے 30 دن کا آسان فری لانس ڈیزائن اور نو-کوڈ پورٹ فولیو روڈ میپ بنائیں، ساتھ فلیش کارڈز اور کوئز دیں۔',
      },
      {
        label: 'میٹرک بایولوجی: فوٹو سنتھیسس آسان الفاظ میں',
        tag: 'سائنس',
        prompt:
          'میٹرک کلاس 9 کے لیے فوٹو سنتھیسس کو نہایت آسان اردو میں سمجھائیں اور 5 سوالات کا کوئز اور فلیش کارڈز تیار کریں۔',
      },
    ],
    roman_ur: [
      {
        label: 'FSc Physics: Newton ke Laws (Cricket examples)',
        tag: 'Exam Prep',
        prompt:
          'Pakistani FSc students ke liye Newton ke 3 Laws of Motion cricket aur rikshaw examples ke sath asaan Roman Urdu mein samjhayein. Flip-flashcards, 5-MCQ quiz aur 30-day roadmap bhi dein.',
      },
      {
        label: '30-Day Freelancing & No-Code Roadmap',
        tag: 'Career',
        prompt:
          'Pakistani student ke liye 30 din ka practical No-Code aur Canva/UI design career roadmap banayein, flashcards aur 5-question quiz ke sath.',
      },
      {
        label: 'Matric Biology: Photosynthesis Asaan Notes',
        tag: 'Science',
        prompt:
          'Matric Class 9 Biology ka chapter Photosynthesis bohat asaan Roman Urdu mein samjhayein, flashcards aur practice quiz ke sath.',
      },
    ],
  },
  nextgen: {
    en: [
      {
        label: 'LESCO / K-Electric High Bill Dispute & Letter',
        tag: 'Utility Bill',
        prompt:
          'My monthly electricity bill suddenly jumped from 180 units (Rs. 4,800) to 415 units (Rs. 24,600) with a meter reading photo mismatch and Fuel Price Adjustment charges. Extract the key figures, flag any billing mistakes, give a step-by-step dispute checklist, and draft a formal application letter to the SDO.',
      },
      {
        label: 'HEC / Ehsaas Scholarship Form Mistake Check',
        tag: 'Scholarship',
        prompt:
          'I am filling out a Pakistani university need-based scholarship form (HEC/Ehsaas). List key required figures/documents, flag the top 4 mistakes that cause rejection, give a submission checklist, and draft an income/need support cover letter.',
      },
      {
        label: '3kW Solar Inverter & UPS Wiring Safety Check',
        tag: 'Engineering',
        prompt:
          'We are connecting a 3kW hybrid solar inverter with two 12V 180Ah tubular batteries and a 1.5 ton inverter AC at home. Extract key electrical specs (amps, breaker ratings, wire gauge), flag fire/shock hazards, and give a safe installation verification checklist.',
      },
      {
        label: 'Voltage Fluctuation & Fridge Stabilizer DIY Plan',
        tag: 'DIY Safety',
        prompt:
          'Our home voltage drops to 165V in the evening and our refrigerator compressor clicks repeatedly. Explain what is happening, flag electrical safety hazards, give key safe voltage thresholds, and provide a step-by-step action checklist.',
      },
    ],
    ur: [
      {
        label: 'بجلی کے زیادہ بل کی شکایت اور درخواست',
        tag: 'بجلی بل',
        prompt:
          'میرا لیسکو/کے-الیکٹرک بجلی کا بل 180 یونٹس (4,800 روپے) سے اچانک 415 یونٹس (24,600 روپے) آ گیا ہے۔ اہم اعداد نکالیں، ممکنہ غلطیاں بتائیں، چیک لسٹ دیں اور SDO کے نام درستگی کی درخواست لکھیں۔',
      },
      {
        label: 'اسکالرشپ فارم چیک لسٹ اور غلطیوں سے بچاؤ',
        tag: 'اسکالرشپ',
        prompt:
          'پاکستانی یونیورسٹی اسکالرشپ فارم (HEC / احساس) بھرنے کے لیے ضروری دستاویزات، عام غلطیاں، قدم بہ قدم چیک لسٹ اور درخواست کا مسودہ تیار کریں۔',
      },
      {
        label: '3kW سولر انورٹر اور بیٹری وائرنگ سیفٹی چیک',
        tag: 'انجینئرنگ',
        prompt:
          'گھر میں 3kW ہائبرڈ سولر انورٹر اور دو 12V 180Ah بیٹریوں کی وائرنگ کے لیے محفوظ بریکر، تار کا سائز، حفاظتی خطرات اور سیفٹی چیک لسٹ تیار کریں۔',
      },
    ],
    roman_ur: [
      {
        label: 'LESCO / KE Overbilling Check + SDO Letter',
        tag: 'Utility Bill',
        prompt:
          'Mera bijli ka bill 180 units (Rs. 4,800) se achanak 415 units (Rs. 24,600) aa gaya hai aur meter reading match nahi kar rahi. Key figures nikaalein, mistakes flag karein, step-by-step checklist aur SDO ke naam letter draft karein.',
      },
      {
        label: 'HEC / Ehsaas Scholarship Form Checklist',
        tag: 'Scholarship',
        prompt:
          'HEC / Ehsaas scholarship form bharte waqt kin mistakes ki wajah se form reject hota hai? Key documents, safety/accuracy tips, action checklist aur cover letter draft dein.',
      },
      {
        label: '3kW Solar Inverter & UPS Safety Guide',
        tag: 'Engineering',
        prompt:
          'Ghar mein 3kW solar inverter aur do 12V 180Ah batteries lagani hain. Wire gauge, DC/AC breaker specs, fire/shock hazards aur installation safety checklist batayein.',
      },
    ],
  },
};

export const STUDIO_SAMPLES = [
  {
    label: 'FSc Physics: Work, Energy & Power Notes',
    text: `Chapter 4: Work and Energy (FSc Part 1)
- Work done by a constant force: W = F · d = Fd cos(theta). Unit: Joule (J) = 1 N·m.
- Work is zero when force is perpendicular to displacement (theta = 90°), e.g., carrying a bag horizontally.
- Kinetic Energy: KE = 1/2 mv^2. Potential Energy: PE = mgh.
- Work-Energy Principle: Net work done on a body equals the change in its kinetic energy.
- Power: Rate of doing work, P = W/t = F · v. Unit: Watt (1 W = 1 J/s). 1 kWh = 3.6 MJ.
- Conservation of Energy: Total mechanical energy (KE + PE) remains constant in the absence of friction.`,
  },
  {
    label: 'UI/UX & Graphic Design Basics (Arts Track)',
    text: `Visual Design & Portfolio Foundations for Beginners:
- Contrast & Accessibility: Keep text-to-background contrast ratio at least 4.5:1 so mobile users in sunlight can read easily.
- 60-30-10 Color Rule: 60% calm neutral canvas, 30% supporting surfaces, 10% vibrant primary action accent.
- Typography Hierarchy: Stick to max 2 font families, clear size jumps (H1 28-36px, Body 16px, Caption 13px).
- Grid & Whitespace: Generous padding (16px-24px) makes designs look trustworthy and uncluttered.
- No-Code Tools: Start with Canva/Figma for wireframes, then Framer/Webflow or GitHub Pages to publish 3 real case studies.`,
  },
];

export const SCANNER_SAMPLES = [
  {
    label: 'Sample LESCO Utility Bill (Overcharge)',
    text: `LESCO Electricity Bill — Reference No: 14-11234-0987654-U
Consumer Name: Muhammad Tariq | Tariff: A-1a (Protected → Unprotected jump!)
Previous Reading: 12,410 | Present Reading: 12,825 | Units Billed: 415 kWh (Usually 175–190 units/month)
Cost of Electricity: Rs. 15,890 | FPA (Fuel Price Adj): Rs. 2,410 | GST + Electricity Duty + TV Fee: Rs. 4,150 | Fixed Charges: Rs. 1,000
Payable Within Due Date (18 Dec): Rs. 23,450 | After Due Date: Rs. 25,320
Note: Meter snapshot on bill is blurry and actual physical meter shows 12,605 today.`,
  },
  {
    label: 'Sample 3kW Solar Inverter Label & Setup',
    text: `Appliance Spec Plate — Hybrid Solar Inverter 3.2kW MPPT:
- Rated Output Power: 3200VA / 3000W | AC Output: 230VAC, 50Hz, Max 13A
- Battery Input: 24VDC (2x 12V 180Ah batteries in series), Max DC Current: 125A
- PV Input Max Open Circuit Voltage (Voc): 450VDC | MPPT Range: 120–430VDC
- Current Home Setup: Technician used thin 6mm² wire for battery cables, no DC breaker between solar panels and inverter, and batteries are placed inside a closed wooden cupboard near the kitchen.`,
  },
  {
    label: 'Sample HEC Need-Based Scholarship Form',
    text: `HEC / University Need-Based Scholarship Application Form Draft:
- Applicant: Ayesha Bibi, BS Software Engineering Semester 2, CGPA: 3.45
- Monthly Family Income listed: Rs. 48,000 (Father is self-employed shopkeeper; no salary slip attached)
- Monthly Electricity Bill attached: Rs. 18,500 (Joint family meter shared by 3 uncles)
- Missing items noticed: Income affidavit not attested by Oath Commissioner, CNIC copy of Mother expired last month, Applicant signature missing on Page 4 Declaration. Deadline: 5 days left.`,
  },
];
