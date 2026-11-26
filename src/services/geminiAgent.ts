import { GoogleGenAI, Type } from '@google/genai';
import {
  GoalCategory,
  Language,
  MultiAgentResult,
  PipelineStepState,
  Track,
  UploadedImage,
} from '../types';

export const CUSTOM_API_KEY_STORAGE = 'aka_custom_gemini_key';

export const PRIMARY_MODEL = 'gemini-2.5-flash-lite';
const MODEL_CANDIDATES = [
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash',
];
let cachedWorkingModel: string | null = null;

export function getStoredCustomApiKey(): string {
  try {
    return localStorage.getItem(CUSTOM_API_KEY_STORAGE)?.trim() || '';
  } catch {
    return '';
  }
}

export function saveCustomApiKey(key: string): void {
  const cleaned = key.trim();
  try {
    if (cleaned) {
      localStorage.setItem(CUSTOM_API_KEY_STORAGE, cleaned);
    } else {
      localStorage.removeItem(CUSTOM_API_KEY_STORAGE);
    }
  } catch {
    // ignore storage errors
  }
  cachedWorkingModel = null;
}

export function clearCustomApiKey(): void {
  try {
    localStorage.removeItem(CUSTOM_API_KEY_STORAGE);
  } catch {
    // ignore
  }
  cachedWorkingModel = null;
}

export function getActiveApiKey(): { key: string; source: 'custom' | 'env' | 'none' } {
  const custom = getStoredCustomApiKey();
  if (custom) return { key: custom, source: 'custom' };
  const envKey = import.meta.env.VITE_GEMINI_API_KEY?.trim() || '';
  if (envKey) return { key: envKey, source: 'env' };
  return { key: '', source: 'none' };
}

function getClient(): GoogleGenAI | null {
  const { key } = getActiveApiKey();
  if (!key) return null;
  return new GoogleGenAI({ apiKey: key });
}

function extractReadableError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const start = raw.indexOf('{');
    if (start !== -1) {
      const parsed = JSON.parse(raw.slice(start));
      if (parsed?.error?.message) {
        const code = parsed.error.code ? `[${parsed.error.code} ${parsed.error.status || ''}] `.trim() + ' ' : '';
        return `${code}${parsed.error.message}`;
      }
    }
  } catch {
    // keep raw message
  }
  return raw;
}

async function generateStructuredJson(
  client: GoogleGenAI,
  parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }>,
  temperature: number
): Promise<{ rawText: string; modelUsed: string }> {
  let lastError: unknown = null;
  const order = cachedWorkingModel
    ? [cachedWorkingModel, ...MODEL_CANDIDATES.filter((m) => m !== cachedWorkingModel)]
    : MODEL_CANDIDATES;

  for (const model of order) {
    try {
      const response = await client.models.generateContent({
        model,
        contents: [{ role: 'user', parts }],
        config: {
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          temperature,
        },
      });

      const rawText = response.text;
      if (rawText) {
        cachedWorkingModel = model;
        return { rawText, modelUsed: model };
      }
      lastError = new Error(`Empty response from ${model}`);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isRetryableModelErr =
        msg.includes('404') ||
        msg.includes('503') ||
        msg.includes('429') ||
        msg.includes('NOT_FOUND') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('no longer available') ||
        msg.includes('not found');
      if (!isRetryableModelErr) {
        throw new Error(extractReadableError(err));
      }
    }
  }

  throw new Error(extractReadableError(lastError));
}

export function createInitialPipeline(hasImage: boolean): PipelineStepState[] {
  return [
    {
      id: 1,
      name: 'Agent 1 — Triage & Language Agent',
      role: 'Identifies user goal, track (Academy vs. NextGen), and language (EN/UR/RomanUR)',
      status: 'queued',
      detail: 'Waiting to classify request...',
    },
    {
      id: 2,
      name: 'Agent 2 — Vision & Context Reader Agent',
      role: hasImage
        ? 'Extracts text, numbers, formulas & visual details from uploaded photo'
        : 'Extracts key facts, numbers, formulas & context from your prompt',
      status: 'queued',
      detail: hasImage ? 'Ready to inspect uploaded image...' : 'Ready to parse notes & context...',
    },
    {
      id: 3,
      name: 'Agent 3 — Action & Deliverable Builder Agent',
      role: 'Builds structured flip-cards, 5-Q quizzes, checklists, roadmaps or draft letters',
      status: 'queued',
      detail: 'Standing by to synthesize deliverables...',
    },
    {
      id: 4,
      name: 'Agent 4 — Accessibility & Simplifier Agent',
      role: 'Formats plain-language summary, safety check & voice-ready script',
      status: 'queued',
      detail: 'Standing by for simplification & safety review...',
    },
  ];
}

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    agent1: {
      type: Type.OBJECT,
      properties: {
        goal: {
          type: Type.STRING,
          description: 'One of: study, bill, form, engineering, creative, career',
        },
        recommendedTrack: {
          type: Type.STRING,
          description: 'Either academy or nextgen',
        },
        languageLabel: { type: Type.STRING },
        summary: { type: Type.STRING },
      },
      required: ['goal', 'recommendedTrack', 'languageLabel', 'summary'],
    },
    agent2: {
      type: Type.OBJECT,
      properties: {
        extractedSummary: { type: Type.STRING },
        keyFigures: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              value: { type: Type.STRING },
              flag: { type: Type.STRING, description: 'ok, warning, or danger' },
            },
            required: ['label', 'value', 'flag'],
          },
        },
        detectedItems: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ['extractedSummary', 'keyFigures', 'detectedItems'],
    },
    agent3: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        simpleSummary: { type: Type.STRING },
        keyTakeaways: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        flashcards: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              front: { type: Type.STRING },
              back: { type: Type.STRING },
              hint: { type: Type.STRING },
            },
            required: ['front', 'back'],
          },
        },
        quiz: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
            },
            required: ['question', 'options', 'correctIndex', 'explanation'],
          },
        },
        roadmap30Days: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              week: { type: Type.STRING },
              focus: { type: Type.STRING },
              milestone: { type: Type.STRING },
              tasks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['week', 'focus', 'milestone', 'tasks'],
          },
        },
        safetyHazards: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              severity: { type: Type.STRING, description: 'low, medium, or high' },
              title: { type: Type.STRING },
              detail: { type: Type.STRING },
            },
            required: ['severity', 'title', 'detail'],
          },
        },
        actionChecklist: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              step: { type: Type.STRING },
              tip: { type: Type.STRING },
            },
            required: ['step'],
          },
        },
        draftLetter: {
          type: Type.OBJECT,
          nullable: true,
          properties: {
            title: { type: Type.STRING },
            recipient: { type: Type.STRING },
            subject: { type: Type.STRING },
            body: { type: Type.STRING },
          },
          required: ['title', 'recipient', 'subject', 'body'],
        },
      },
      required: [
        'title',
        'simpleSummary',
        'keyTakeaways',
        'flashcards',
        'quiz',
        'roadmap30Days',
        'safetyHazards',
        'actionChecklist',
      ],
    },
    agent4: {
      type: Type.OBJECT,
      properties: {
        plainLanguageSummary: { type: Type.STRING },
        safetyCheckPassed: { type: Type.BOOLEAN },
        safetyNote: { type: Type.STRING },
        voiceReadyScript: { type: Type.STRING },
      },
      required: [
        'plainLanguageSummary',
        'safetyCheckPassed',
        'safetyNote',
        'voiceReadyScript',
      ],
    },
  },
  required: ['agent1', 'agent2', 'agent3', 'agent4'],
};

function languageInstruction(language: Language): string {
  if (language === 'ur') {
    return 'Respond in clear, natural, everyday Urdu script (اردو). Keep technical formulas/numbers legible (e.g., F = ma, Rs. 23,450, 3kW).';
  }
  if (language === 'roman_ur') {
    return 'Respond in warm, natural Pakistani Roman Urdu (English script, e.g. "Yeh bohat asaan concept hai..."). Keep formulas and numbers clear.';
  }
  return 'Respond in warm, encouraging, zero-jargon plain English suitable for Pakistani students and everyday families.';
}

function buildSystemPrompt(
  track: Track,
  language: Language,
  sourceModule: 'home' | 'study' | 'scanner'
): string {
  const moduleFocus =
    sourceModule === 'study'
      ? `The user is inside the STUDY & SKILL STUDIO (AKA Academy Track). You MUST generate ALL FOUR rich study deliverables:
- simpleSummary & 3-5 keyTakeaways
- flashcards: 4 to 6 crisp flip-flashcards (front, back, helpful hint)
- quiz: EXACTLY 5 high-quality multiple-choice questions, each with 4 options, valid correctIndex (0-3), and a friendly explanation
- roadmap30Days: EXACTLY 4 weeks (Week 1, Week 2, Week 3, Week 4) with practical milestone and 2-3 actionable low-bandwidth tasks each
- safetyHazards & actionChecklist can be empty arrays unless relevant.`
      : sourceModule === 'scanner'
      ? `The user is inside the SMART SCANNER & ACTION SOLVER (NextGen & Daily Life Track). You MUST generate ALL practical scanner deliverables:
- agent2.keyFigures: 3 to 6 extracted key numbers, amounts, dates, specs, or form fields (flag each as "ok", "warning", or "danger")
- safetyHazards: 1 to 4 flagged mistakes, billing errors, missing form signatures, or electrical/DIY safety hazards
- actionChecklist: 4 to 6 concrete step-by-step action items with practical tips
- draftLetter: A complete, ready-to-print formal letter, complaint application, or filled-out action summary sheet
- flashcards, quiz, and roadmap30Days can be empty arrays unless specifically asked.`
      : `The user is in the HOME MULTI-AGENT HUB on the ${
          track === 'academy' ? 'AKA Academy (Students & Arts)' : 'NextGen & Everyday Action'
        } track.
- If the request is about learning, exams, notes, arts, or career: generate rich simpleSummary, 4 flashcards, 5 quiz MCQs, and a 4-week roadmap (plus checklist if helpful).
- If the request is about utility bills, scholarship/admission forms, engineering, solar/UPS, appliances, or DIY: generate extracted keyFigures, safetyHazards, step-by-step actionChecklist, and a ready-to-use draftLetter (plus flashcards if helpful).`;

  return `You are AKA AI ("Your Multi-Agent Mentor & Everyday Action Hub"), an encouraging, zero-jargon 4-Agent AI system serving Pakistani students, creatives, engineers, and everyday families.

${languageInstruction(language)}

Act as 4 coordinated agents and fill out the structured JSON cleanly:
1. Agent 1 (Triage & Language Agent): Classify goal (study | bill | form | engineering | creative | career), recommendedTrack (academy | nextgen), languageLabel, and a 1-sentence triage summary.
2. Agent 2 (Vision & Context Reader Agent): Carefully read any uploaded image (bills, handwritten notes, textbook pages, forms, appliance plates, circuit diagrams) OR parse the user's text to extract exact text, figures, formulas, and key items. Never invent numbers if an image clearly shows different ones.
3. Agent 3 (Action & Deliverable Builder Agent): Build structured, immediately usable artifacts.
4. Agent 4 (Accessibility & Simplifier Agent): Write a super clear 2-sentence plainLanguageSummary, a safetyCheckPassed boolean + safetyNote, and a natural 2-4 sentence voiceReadyScript optimized for text-to-speech Read Aloud (no markdown bullets or asterisks).

${moduleFocus}`;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeGoal(goal: string | undefined, track: Track): GoalCategory {
  const valid: GoalCategory[] = ['study', 'bill', 'form', 'engineering', 'creative', 'career'];
  const cleaned = (goal || '').toLowerCase().trim() as GoalCategory;
  if (valid.includes(cleaned)) return cleaned;
  return track === 'academy' ? 'study' : 'engineering';
}

function buildSmartFallbackResult(
  prompt: string,
  track: Track,
  language: Language,
  sourceModule: 'home' | 'study' | 'scanner',
  image: UploadedImage | undefined,
  errorReason: string
): MultiAgentResult {
  const isNextGen = sourceModule === 'scanner' || (sourceModule === 'home' && track === 'nextgen');
  const langLabel =
    language === 'ur' ? 'Urdu (اردو)' : language === 'roman_ur' ? 'Roman Urdu' : 'English (EN)';
  const topicSnippet = prompt.trim().slice(0, 68) || (image ? image.name : 'Your Request');

  if (!isNextGen) {
    const title =
      language === 'ur'
        ? `آسان اسٹڈی پیک: ${topicSnippet}`
        : language === 'roman_ur'
        ? `Asaan Study Pack: ${topicSnippet}`
        : `Zero-Jargon Study Pack: ${topicSnippet}`;

    return {
      id: `aka-${Date.now()}`,
      createdAt: new Date().toISOString(),
      sourceModule,
      prompt: prompt || (image ? `Uploaded image: ${image.name}` : 'Study request'),
      track,
      language,
      imagePreview: image?.dataUrl,
      usedFallback: true,
      fallbackReason: errorReason,
      agent1: {
        goal: 'study',
        recommendedTrack: 'academy',
        languageLabel: langLabel,
        summary: `Triaged as Study & Skill request in ${langLabel} (Offline-Resilient Mode).`,
      },
      agent2: {
        hadImage: Boolean(image),
        extractedSummary: image
          ? `Read uploaded material (${image.name}) alongside your notes for key concepts.`
          : `Parsed your notes on "${topicSnippet}" and extracted core learning objectives.`,
        keyFigures: [
          { label: 'Focus Topic', value: topicSnippet.slice(0, 32), flag: 'ok' },
          { label: 'Deliverables', value: '4 Cards • 5 MCQs • 30-Day Plan', flag: 'ok' },
        ],
        detectedItems: ['Core Definitions', 'Real-Life Analogy', 'Exam Practice'],
      },
      agent3: {
        title,
        simpleSummary:
          language === 'ur'
            ? `یہ موضوع آسان حصوں میں بانٹ کر سیکھنا سب سے بہتر ہے: پہلے بنیادی تصور سمجھیں، پھر روزمرہ کی مثال جوڑیں، اور آخر میں فلیش کارڈز اور 5 سوالوں کے کوئز سے خود کو چیک کریں۔`
            : language === 'roman_ur'
            ? `Is topic ("${topicSnippet}") ko 3 asaan hisson mein seekhein: pehle core rule samjhein, phir daily life example jorein, aur flashcards + 5-MCQ quiz se apni tayyari pakki karein.`
            : `To master "${topicSnippet}" without stress, break it into three simple layers: understand the core rule in plain words, connect it to an everyday example, and lock it into memory with active recall flashcards and a 5-question quiz.`,
        keyTakeaways: [
          language === 'ur'
            ? 'پہلے مشکل اصطلاح کو سادہ روزمرہ لفظ میں تبدیل کریں۔'
            : 'Translate technical jargon into one clear everyday analogy first.',
          language === 'ur'
            ? 'روزانہ 10 منٹ فلیش کارڈز دہرانا رٹے سے 3 گنا بہتر ہے۔'
            : '10 minutes of active flashcard recall beats 1 hour of passive rereading.',
          language === 'ur'
            ? 'اس پیک کو آف لائن والٹ میں محفوظ کر کے بغیر انٹرنیٹ دہرائیں۔'
            : 'Save this pack to your Offline Vault to revise anytime on zero bandwidth.',
        ],
        flashcards: [
          {
            id: 'fb-1',
            front: 'Step 1: What is the core idea behind this topic?',
            back: `Focus on the main cause-and-effect rule in "${topicSnippet}" before memorizing secondary formulas or dates.`,
            hint: 'Ask: "Why does this happen in real life?"',
          },
          {
            id: 'fb-2',
            front: 'Step 2: How do you remember tricky definitions in exams?',
            back: 'Link each term to a Pakistani daily-life visual (cricket, traffic, kitchen, or mobile battery).',
            hint: 'Visual analogies stick 3x longer.',
          },
          {
            id: 'fb-3',
            front: 'Step 3: What is the #1 mistake students make on this topic?',
            back: 'Skipping units, diagrams, or step-by-step reasoning when answering short questions.',
            hint: 'Always label units and draw a quick sketch.',
          },
          {
            id: 'fb-4',
            front: 'Step 4: How do you test true mastery?',
            back: 'Close your notes and explain the concept aloud in 60 seconds as if teaching a younger sibling.',
            hint: 'Feynman Technique!',
          },
        ],
        quiz: [
          {
            id: 'fq-1',
            question: 'Which study strategy helps you remember concepts longest before board or university exams?',
            options: [
              'Highlighting every line in the book',
              'Active recall with flashcards and self-quizzing',
              'Reading silently once the night before',
              'Copying paragraphs word-for-word',
            ],
            correctIndex: 1,
            explanation: 'Active recall forces your brain to retrieve answers, strengthening exam memory.',
          },
          {
            id: 'fq-2',
            question: 'When solving a numerical or structured question, what earns guaranteed partial credit?',
            options: [
              'Writing only the final guessed number',
              'Listing given data, formula, clear substitution, and final unit',
              'Skipping the formula to save time',
              'Leaving units blank',
            ],
            correctIndex: 1,
            explanation: 'Examiners award marks step-by-step for given values, formula, and SI units.',
          },
          {
            id: 'fq-3',
            question: 'What is the best way to simplify a jargon-heavy textbook paragraph?',
            options: [
              'Memorize it without understanding',
              'Rewrite it in 2 simple sentences using an everyday analogy',
              'Skip the paragraph completely',
              'Read faster',
            ],
            correctIndex: 1,
            explanation: 'Putting ideas into your own plain words proves genuine understanding.',
          },
          {
            id: 'fq-4',
            question: 'How should you schedule revision across a 30-day roadmap?',
            options: [
              'Study 10 hours on Day 29 only',
              'Short 25-minute focused blocks with weekly review quizzes',
              'Never revisit earlier chapters',
              'Wait until results come out',
            ],
            correctIndex: 1,
            explanation: 'Spaced repetition across Weeks 1–4 prevents burnout and boosts retention.',
          },
          {
            id: 'fq-5',
            question: 'Why is saving flashcards to the Offline Vault useful?',
            options: [
              'It uses extra mobile data',
              'You can revise anywhere even during load-shedding or low internet',
              'It deletes your quiz scores',
              'It only works on desktops',
            ],
            correctIndex: 1,
            explanation: 'LocalStorage keeps your study materials accessible offline on any phone.',
          },
        ],
        roadmap30Days: [
          {
            week: 'Week 1',
            focus: 'Zero-Jargon Foundation',
            milestone: 'Understand every key term and build your first flashcard deck.',
            tasks: [
              'Read the simple summary & listen via Read Aloud once daily',
              'Flip through all flashcards until 100% mastered',
            ],
          },
          {
            week: 'Week 2',
            focus: 'Guided Practice & Visuals',
            milestone: 'Apply the concept to 5 practical examples or diagrams.',
            tasks: [
              'Sketch a clean 1-page mind map of the topic',
              'Retake the 5-question practice quiz aiming for 5/5',
            ],
          },
          {
            week: 'Week 3',
            focus: 'Real-World Project / Past Papers',
            milestone: 'Complete 2 timed practice sets or a mini portfolio piece.',
            tasks: [
              'Time yourself for 20 minutes without checking notes',
              'Ask AKA AI to simplify any tricky sub-topic',
            ],
          },
          {
            week: 'Week 4',
            focus: 'Confidence & Portfolio Polish',
            milestone: 'Teach the topic aloud in 3 minutes and archive notes in Vault.',
            tasks: [
              'Do one final full mock check',
              'Save your mastered card pack offline for exam morning',
            ],
          },
        ],
        safetyHazards: [],
        actionChecklist: [],
        draftLetter: null,
      },
      agent4: {
        plainLanguageSummary:
          language === 'ur'
            ? 'آسان خلاصہ، فلیش کارڈز، 5 سوالوں کا کوئز اور 30 دن کا پلان تیار ہے۔ نیچے موجود بٹنوں سے مشق شروع کریں۔'
            : 'Your simple breakdown, flip-flashcards, 5-question quiz, and 30-day roadmap are ready. Start with the flashcards below!',
        safetyCheckPassed: true,
        safetyNote: 'Safe educational response prepared (fallback active due to API response status).',
        voiceReadyScript:
          'Your study pack is ready! Start by reading the simple summary, flip through the four study cards, and test yourself with the five-question quiz.',
      },
    };
  }

  return {
    id: `aka-${Date.now()}`,
    createdAt: new Date().toISOString(),
    sourceModule,
    prompt: prompt || (image ? `Scanned image: ${image.name}` : 'Action solver request'),
    track,
    language,
    imagePreview: image?.dataUrl,
    usedFallback: true,
    fallbackReason: errorReason,
    agent1: {
      goal: prompt.toLowerCase().includes('bill')
        ? 'bill'
        : prompt.toLowerCase().includes('form') || prompt.toLowerCase().includes('scholarship')
        ? 'form'
        : 'engineering',
      recommendedTrack: 'nextgen',
      languageLabel: langLabel,
      summary: `Triaged as NextGen & Everyday Action task in ${langLabel} (Offline-Resilient Mode).`,
    },
    agent2: {
      hadImage: Boolean(image),
      extractedSummary: image
        ? `Analyzed uploaded document/photo (${image.name}) for key figures, dates, and safety markers.`
        : `Extracted action details and verification points from "${topicSnippet}".`,
      keyFigures: [
        { label: 'Task Category', value: 'Everyday Action / Safety', flag: 'ok' },
        { label: 'Verification Needed', value: 'Cross-check exact printed figures', flag: 'warning' },
        { label: 'Safety Status', value: 'Review hazards before acting', flag: 'danger' },
      ],
      detectedItems: ['Reference / Model Details', 'Safety Thresholds', 'Required Attachments'],
    },
    agent3: {
      title: `Action Plan & Safety Card: ${topicSnippet}`,
      simpleSummary:
        'Verify every printed number or electrical rating before taking action, resolve the flagged hazards first, follow the 4-step checklist in order, and print or save your prepared draft letter below.',
      keyTakeaways: [
        'Always verify physical readings/ratings against printed labels or bills.',
        'Fix high-severity safety hazards or missing signatures before submission.',
        'Keep a photographed/stamped copy of every form or complaint you submit.',
      ],
      flashcards: [],
      quiz: [],
      roadmap30Days: [],
      safetyHazards: [
        {
          severity: 'high',
          title: 'Electrical / Physical Safety Check',
          detail:
            'If working around AC mains, solar DC panels, or batteries, switch off main breakers and never open sealed utility meters.',
        },
        {
          severity: 'medium',
          title: 'Documentation & Deadline Risk',
          detail:
            'Double-check CNIC expiry, attestation stamps, and due dates at least 48 hours before submitting.',
        },
      ],
      actionChecklist: [
        {
          id: 'sc-1',
          step: 'Verify all numbers, reference IDs, or voltage/current ratings against the original item',
          tip: 'Take a clear daylight photo as evidence.',
        },
        {
          id: 'sc-2',
          step: 'Address any High/Medium safety hazards or missing signatures flagged above',
          tip: 'Consult a certified technician for live 230V AC or high-voltage DC wiring.',
        },
        {
          id: 'sc-3',
          step: 'Review and customize the bracketed fields in the draft letter below',
          tip: 'Add your full name, reference number, and phone number.',
        },
        {
          id: 'sc-4',
          step: 'Click Print / Save Card so you have an offline copy ready',
          tip: 'Stored safely in your Vault for low-bandwidth access.',
        },
      ],
      draftLetter: {
        title: 'Ready-to-Use Formal Action / Review Application',
        recipient: 'The Concerned Officer / Coordinator',
        subject: `Request for Verification & Action Regarding: ${topicSnippet}`,
        body: `Respected Sir/Madam,\n\nI am submitting this application regarding "${topicSnippet}". After reviewing the relevant figures and supporting records, I kindly request your office to verify the details and process the required correction or approval at the earliest.\n\nSupporting photographs and identification documents are attached for your ready reference.\n\nThank you for your time and assistance.\n\nSincerely,\n[Your Full Name]\nCNIC / Ref No: [Insert Number]\nPhone: [Insert Mobile Number]`,
      },
    },
    agent4: {
      plainLanguageSummary:
        'Check the flagged warnings first, tick off the 4 steps in order, and print or save your ready-made draft card.',
      safetyCheckPassed: true,
      safetyNote: 'Safety reminders included; fallback template used while Gemini API reconnects.',
      voiceReadyScript:
        'Your action plan is ready. First check the safety alerts, then follow the four checklist steps in order, and customize the prepared draft letter before printing or saving.',
    },
  };
}

export interface RunPipelineCallbacks {
  onPipelineUpdate: (steps: PipelineStepState[]) => void;
}

export async function runMultiAgentPipeline(
  params: {
    prompt: string;
    track: Track;
    language: Language;
    sourceModule: 'home' | 'study' | 'scanner';
    image?: UploadedImage;
  },
  callbacks: RunPipelineCallbacks
): Promise<MultiAgentResult> {
  const { prompt, track, language, sourceModule, image } = params;
  const steps = createInitialPipeline(Boolean(image));

  const emit = () => callbacks.onPipelineUpdate(steps.map((s) => ({ ...s })));

  // Step 1 starts live immediately
  steps[0] = {
    ...steps[0],
    status: 'running',
    detail: 'Classifying intent, track & language...',
  };
  emit();

  const client = getClient();

  const apiPromise = (async () => {
    if (!client) {
      throw new Error('VITE_GEMINI_API_KEY is missing in .env');
    }

    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [];

    if (image) {
      parts.push({
        inlineData: {
          mimeType: image.mimeType,
          data: image.base64,
        },
      });
    }

    const userText =
      prompt.trim() ||
      (image
        ? 'Please thoroughly analyze this uploaded image, extract all visible text/numbers/formulas, identify any mistakes or hazards, and build the complete deliverables.'
        : 'Give me a helpful guide.');

    parts.push({
      text: `${buildSystemPrompt(track, language, sourceModule)}\n\nUSER INPUT:\n${userText}`,
    });

    const { rawText, modelUsed } = await generateStructuredJson(client, parts, 0.45);
    return { parsed: JSON.parse(rawText) as Record<string, unknown>, modelUsed };
  })();

  // Smooth, realistic staged progression while Gemini computes
  await delay(420);
  steps[0] = {
    ...steps[0],
    status: 'done',
    detail: `Routed to ${track === 'academy' ? 'AKA Academy' : 'NextGen & Everyday'} • ${
      language === 'ur' ? 'اردو (RTL)' : language === 'roman_ur' ? 'Roman Urdu' : 'English'
    }`,
    badges: [
      track === 'academy' ? 'AKA Academy' : 'NextGen',
      language === 'ur' ? 'UR' : language === 'roman_ur' ? 'RomanUR' : 'EN',
    ],
  };
  steps[1] = {
    ...steps[1],
    status: 'running',
    detail: image
      ? `Scanning "${image.name}" for numbers, formulas & text...`
      : 'Extracting key concepts, figures & context...',
  };
  emit();

  let parsed: Record<string, unknown> | null = null;
  let modelUsed = PRIMARY_MODEL;
  let errorMessage = '';

  try {
    const apiOut = await apiPromise;
    parsed = apiOut.parsed;
    modelUsed = apiOut.modelUsed;
  } catch (err) {
    errorMessage = extractReadableError(err);
  }

  if (!parsed) {
    // Finish animated steps cleanly even in fallback mode so UX stays coherent
    const fallback = buildSmartFallbackResult(
      prompt,
      track,
      language,
      sourceModule,
      image,
      errorMessage
    );

    steps[0] = {
      ...steps[0],
      status: 'done',
      detail: fallback.agent1.summary,
      badges: [fallback.agent1.goal.toUpperCase(), fallback.agent1.languageLabel],
    };
    steps[1] = {
      ...steps[1],
      status: 'done',
      detail: fallback.agent2.extractedSummary,
      badges: [`${fallback.agent2.keyFigures.length} figures`],
    };
    emit();
    await delay(280);

    steps[2] = {
      ...steps[2],
      status: 'running',
      detail: 'Building structured cards, quiz & action artifacts...',
    };
    emit();
    await delay(320);

    steps[2] = {
      ...steps[2],
      status: 'done',
      detail: `Generated "${fallback.agent3.title}"`,
    };
    steps[3] = {
      ...steps[3],
      status: 'running',
      detail: 'Running plain-language & safety pass...',
    };
    emit();
    await delay(280);

    steps[3] = {
      ...steps[3],
      status: 'done',
      detail: fallback.agent4.safetyNote,
      badges: ['Voice Ready', 'Offline Fallback'],
    };
    emit();

    return fallback;
  }

  // Populate real Gemini 2.5 Flash outputs across Agents 1 → 4 sequentially
  const a1 = parsed.agent1 as MultiAgentResult['agent1'];
  const a2 = parsed.agent2 as Omit<MultiAgentResult['agent2'], 'hadImage'>;
  const a3 = parsed.agent3 as {
    title: string;
    simpleSummary: string;
    keyTakeaways: string[];
    flashcards: Array<{ front: string; back: string; hint?: string }>;
    quiz: Array<{
      question: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    }>;
    roadmap30Days: Array<{
      week: string;
      focus: string;
      milestone: string;
      tasks: string[];
    }>;
    safetyHazards: Array<{ severity: string; title: string; detail: string }>;
    actionChecklist: Array<{ step: string; tip?: string }>;
    draftLetter?: { title: string; recipient: string; subject: string; body: string } | null;
  };
  const a4 = parsed.agent4 as MultiAgentResult['agent4'];

  const goalNorm = normalizeGoal(a1?.goal, track);
  const recTrack: Track = a1?.recommendedTrack === 'nextgen' ? 'nextgen' : 'academy';

  steps[0] = {
    ...steps[0],
    status: 'done',
    detail: a1?.summary || `Goal: ${goalNorm} • Track: ${recTrack}`,
    badges: [goalNorm.toUpperCase(), recTrack === 'academy' ? 'Academy' : 'NextGen', a1?.languageLabel || language.toUpperCase()],
  };
  steps[1] = {
    ...steps[1],
    status: 'done',
    detail: a2?.extractedSummary || 'Context & key figures extracted.',
    badges: [
      `${a2?.keyFigures?.length || 0} figures`,
      `${a2?.detectedItems?.length || 0} items`,
    ],
  };
  steps[2] = {
    ...steps[2],
    status: 'running',
    detail: 'Assembling structured interactive deliverables...',
  };
  emit();

  await delay(320);

  const builtParts: string[] = [];
  if (a3?.flashcards?.length) builtParts.push(`${a3.flashcards.length} Flashcards`);
  if (a3?.quiz?.length) builtParts.push(`${a3.quiz.length}-Q Quiz`);
  if (a3?.roadmap30Days?.length) builtParts.push('30-Day Roadmap');
  if (a3?.actionChecklist?.length) builtParts.push(`${a3.actionChecklist.length}-Step Checklist`);
  if (a3?.draftLetter) builtParts.push('Draft Letter');

  steps[2] = {
    ...steps[2],
    status: 'done',
    detail: builtParts.length
      ? `Built: ${builtParts.join(' • ')}`
      : `Built structured response: ${a3?.title || 'Deliverable'}`,
    badges: builtParts.slice(0, 3),
  };
  steps[3] = {
    ...steps[3],
    status: 'running',
    detail: 'Formatting plain-language summary, safety check & voice script...',
  };
  emit();

  await delay(300);

  steps[3] = {
    ...steps[3],
    status: 'done',
    detail: a4?.safetyNote || 'Plain-language & safety verification complete.',
    badges: [a4?.safetyCheckPassed !== false ? 'Safety Checked' : 'Caution Flagged', 'Voice Ready'],
  };
  emit();

  const uid = `aka-${Date.now()}`;

  return {
    id: uid,
    createdAt: new Date().toISOString(),
    sourceModule,
    prompt: prompt || (image ? `Uploaded image: ${image.name}` : 'Prompt'),
    track,
    language,
    imagePreview: image?.dataUrl,
    modelUsed,
    usedFallback: false,
    agent1: {
      goal: goalNorm,
      recommendedTrack: recTrack,
      languageLabel: a1?.languageLabel || language.toUpperCase(),
      summary: a1?.summary || 'Triaged successfully.',
    },
    agent2: {
      hadImage: Boolean(image),
      extractedSummary: a2?.extractedSummary || 'Extracted key details.',
      keyFigures: (a2?.keyFigures || []).map((f) => ({
        label: f.label,
        value: f.value,
        flag: f.flag === 'danger' || f.flag === 'warning' ? f.flag : 'ok',
      })),
      detectedItems: a2?.detectedItems || [],
    },
    agent3: {
      title: a3?.title || 'AKA AI Action Plan',
      simpleSummary: a3?.simpleSummary || '',
      keyTakeaways: a3?.keyTakeaways || [],
      flashcards: (a3?.flashcards || []).map((c, idx) => ({
        id: `${uid}-fc-${idx}`,
        front: c.front,
        back: c.back,
        hint: c.hint,
      })),
      quiz: (a3?.quiz || []).map((q, idx) => ({
        id: `${uid}-q-${idx}`,
        question: q.question,
        options: Array.isArray(q.options) && q.options.length >= 2 ? q.options : ['Yes', 'No'],
        correctIndex:
          typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < (q.options?.length || 4)
            ? q.correctIndex
            : 0,
        explanation: q.explanation || '',
      })),
      roadmap30Days: a3?.roadmap30Days || [],
      safetyHazards: (a3?.safetyHazards || []).map((h) => ({
        severity: h.severity === 'high' || h.severity === 'medium' ? h.severity : 'low',
        title: h.title,
        detail: h.detail,
      })),
      actionChecklist: (a3?.actionChecklist || []).map((c, idx) => ({
        id: `${uid}-chk-${idx}`,
        step: c.step,
        tip: c.tip,
      })),
      draftLetter: a3?.draftLetter || null,
    },
    agent4: {
      plainLanguageSummary: a4?.plainLanguageSummary || a3?.simpleSummary || '',
      safetyCheckPassed: a4?.safetyCheckPassed !== false,
      safetyNote: a4?.safetyNote || 'Verified for clarity and everyday safety.',
      voiceReadyScript: a4?.voiceReadyScript || a4?.plainLanguageSummary || a3?.simpleSummary || '',
    },
  };
}

export async function runQuickTransform(
  current: MultiAgentResult,
  mode: 'simpler' | 'urdu'
): Promise<{ result: MultiAgentResult; error?: string }> {
  const client = getClient();
  if (!client) {
    return {
      result: current,
      error: 'No Gemini API key configured. Click "API Key" in the top bar to add one.',
    };
  }

  const instruction =
    mode === 'simpler'
      ? `Rewrite the following AKA AI result so a 12-year-old student can understand it effortlessly in 100% zero-jargon language with super warm everyday Pakistani analogies. Keep the exact same JSON structure and language (${current.language}).`
      : `Translate ALL user-facing text inside the following AKA AI result into natural, crystal-clear Urdu script (اردو). Keep formulas, numbers, currency (Rs.), and technical units accurate. Return the exact same JSON structure.`;

  try {
    const { rawText: raw, modelUsed } = await generateStructuredJson(
      client,
      [
        {
          text: `${instruction}\n\nSOURCE JSON:\n${JSON.stringify({
            agent1: current.agent1,
            agent2: {
              extractedSummary: current.agent2.extractedSummary,
              keyFigures: current.agent2.keyFigures,
              detectedItems: current.agent2.detectedItems,
            },
            agent3: current.agent3,
            agent4: current.agent4,
          })}`,
        },
      ],
      0.35
    );
    const parsed = JSON.parse(raw);

    const uid = `${current.id}-${mode}-${Date.now()}`;
    return {
      result: {
        ...current,
        id: uid,
        language: mode === 'urdu' ? 'ur' : current.language,
        modelUsed,
        usedFallback: false,
        fallbackReason: undefined,
        agent1: {
          ...current.agent1,
          ...(parsed.agent1 || {}),
          languageLabel: mode === 'urdu' ? 'Urdu (اردو)' : current.agent1.languageLabel,
        },
        agent2: {
          hadImage: current.agent2.hadImage,
          extractedSummary: parsed.agent2?.extractedSummary || current.agent2.extractedSummary,
          keyFigures: parsed.agent2?.keyFigures || current.agent2.keyFigures,
          detectedItems: parsed.agent2?.detectedItems || current.agent2.detectedItems,
        },
        agent3: {
          title: parsed.agent3?.title || current.agent3.title,
          simpleSummary: parsed.agent3?.simpleSummary || current.agent3.simpleSummary,
          keyTakeaways: parsed.agent3?.keyTakeaways || current.agent3.keyTakeaways,
          flashcards: (parsed.agent3?.flashcards || current.agent3.flashcards).map(
            (c: { front: string; back: string; hint?: string }, i: number) => ({
              id: `${uid}-fc-${i}`,
              front: c.front,
              back: c.back,
              hint: c.hint,
            })
          ),
          quiz: (parsed.agent3?.quiz || current.agent3.quiz).map(
            (
              q: { question: string; options: string[]; correctIndex: number; explanation: string },
              i: number
            ) => ({
              id: `${uid}-q-${i}`,
              question: q.question,
              options: q.options,
              correctIndex: q.correctIndex,
              explanation: q.explanation,
            })
          ),
          roadmap30Days: parsed.agent3?.roadmap30Days || current.agent3.roadmap30Days,
          safetyHazards: parsed.agent3?.safetyHazards || current.agent3.safetyHazards,
          actionChecklist: (parsed.agent3?.actionChecklist || current.agent3.actionChecklist).map(
            (c: { step: string; tip?: string }, i: number) => ({
              id: `${uid}-chk-${i}`,
              step: c.step,
              tip: c.tip,
            })
          ),
          draftLetter:
            parsed.agent3?.draftLetter !== undefined
              ? parsed.agent3.draftLetter
              : current.agent3.draftLetter,
        },
        agent4: {
          plainLanguageSummary:
            parsed.agent4?.plainLanguageSummary || current.agent4.plainLanguageSummary,
          safetyCheckPassed:
            parsed.agent4?.safetyCheckPassed ?? current.agent4.safetyCheckPassed,
          safetyNote: parsed.agent4?.safetyNote || current.agent4.safetyNote,
          voiceReadyScript: parsed.agent4?.voiceReadyScript || current.agent4.voiceReadyScript,
        },
      },
    };
  } catch (err) {
    return {
      result: current,
      error: extractReadableError(err),
    };
  }
}
