import { VaultItem } from '../types';

const VAULT_STORAGE_KEY = 'aka_ai_saved_vault_v1';

const STARTER_VAULT_ITEMS: VaultItem[] = [
  {
    id: 'starter-academy-physics',
    createdAt: '2026-11-26T09:00:00.000Z',
    savedAt: '2026-11-26T09:00:00.000Z',
    isStarter: true,
    sourceModule: 'study',
    prompt: "Newton's Laws of Motion — Quick Exam Revision Pack",
    track: 'academy',
    language: 'en',
    agent1: {
      goal: 'study',
      recommendedTrack: 'academy',
      languageLabel: 'English (EN)',
      summary: 'Detected FSc Physics exam prep goal on AKA Academy track.',
    },
    agent2: {
      hadImage: false,
      extractedSummary: 'Extracted 3 foundational laws, SI units (Newton, kg·m/s²), and F = ma formula.',
      keyFigures: [
        { label: 'Core Formula', value: 'F = m × a', flag: 'ok' },
        { label: 'SI Unit of Force', value: '1 Newton (N)', flag: 'ok' },
      ],
      detectedItems: ['Inertia', 'Momentum', 'Action-Reaction Pairs'],
    },
    agent3: {
      title: "Newton's 3 Laws of Motion — Zero-Jargon Study Pack",
      simpleSummary:
        'Newton’s laws explain why everything moves or stays still: objects are lazy and resist change (1st Law), heavier objects need more push to speed up (2nd Law: F = ma), and every push creates an equal push back (3rd Law).',
      keyTakeaways: [
        '1st Law (Inertia): Passengers lean forward when a bus brakes suddenly.',
        '2nd Law (F = ma): A cricket ball speeds up faster when hit harder.',
        '3rd Law (Action-Reaction): Rocket exhaust pushes down, rocket flies up.',
      ],
      flashcards: [
        {
          id: 'fc-1',
          front: 'What is Inertia (Newton’s 1st Law)?',
          back: 'An object keeps resting or moving at steady speed unless an outside force pushes or pulls it.',
          hint: 'Think of standing inside a bus when it stops suddenly.',
        },
        {
          id: 'fc-2',
          front: 'What does F = m × a mean in plain words?',
          back: 'Force equals Mass times Acceleration. More force = faster speedup; heavier mass = harder to accelerate.',
          hint: 'Pushing an empty shopping cart vs. a full one.',
        },
        {
          id: 'fc-3',
          front: 'Why don’t Action & Reaction forces cancel each other?',
          back: 'Because they act on TWO DIFFERENT objects! Your foot pushes the ground backward; the ground pushes YOU forward.',
          hint: 'Two different bodies!',
        },
      ],
      quiz: [
        {
          id: 'q-1',
          question: 'When a rikshaw brakes suddenly, passengers lurch forward due to:',
          options: ['Gravity', 'Inertia (1st Law)', 'Friction only', 'Magnetism'],
          correctIndex: 1,
          explanation: 'Your body wants to keep moving forward at the same speed — that is Inertia.',
        },
        {
          id: 'q-2',
          question: 'A 2 kg ball accelerates at 5 m/s². What net force acted on it?',
          options: ['2.5 N', '7 N', '10 N', '25 N'],
          correctIndex: 2,
          explanation: 'Using F = m × a: 2 kg × 5 m/s² = 10 Newtons.',
        },
        {
          id: 'q-3',
          question: 'Which law explains why a balloon flies forward when air rushes out the back?',
          options: ['1st Law', '2nd Law', '3rd Law', 'Law of Cooling'],
          correctIndex: 2,
          explanation: 'Air pushed backward (action) creates an equal push forward on the balloon (reaction).',
        },
        {
          id: 'q-4',
          question: 'If net force on a moving object in space becomes zero, the object will:',
          options: [
            'Stop immediately',
            'Keep moving at constant velocity',
            'Speed up forever',
            'Fall downward',
          ],
          correctIndex: 1,
          explanation: 'With zero net force, velocity does not change.',
        },
        {
          id: 'q-5',
          question: 'What is the SI unit of Force?',
          options: ['Joule', 'Watt', 'Newton', 'Pascal'],
          correctIndex: 2,
          explanation: 'Force is measured in Newtons (1 N = 1 kg·m/s²).',
        },
      ],
      roadmap30Days: [
        {
          week: 'Week 1',
          focus: 'Core Intuition & Visual Examples',
          milestone: 'Explain all 3 laws using daily life examples without looking at the textbook.',
          tasks: [
            'Review 3 flashcards daily for 10 minutes',
            'Draw free-body force arrows for 5 everyday objects',
          ],
        },
        {
          week: 'Week 2',
          focus: 'Numericals & Units Mastery',
          milestone: 'Solve 15 F = ma and tension/pulley numericals accurately.',
          tasks: [
            'Practice SI unit conversions (g → kg, cm → m)',
            'Score 5/5 on the practice quiz twice',
          ],
        },
        {
          week: 'Week 3',
          focus: 'Past Papers & Common Exam Traps',
          milestone: 'Finish 3 board past-paper short-question sets under 20 minutes.',
          tasks: [
            'Highlight difference between mass and weight',
            'Practice action-reaction conceptual MCQs',
          ],
        },
        {
          week: 'Week 4',
          focus: 'Mock Test & Teaching Someone Else',
          milestone: 'Teach the chapter aloud in 5 minutes to lock in memory.',
          tasks: [
            'Take a timed 25-mark mock quiz',
            'Review weak flashcards offline from Saved Vault',
          ],
        },
      ],
      safetyHazards: [],
      actionChecklist: [],
      draftLetter: null,
    },
    agent4: {
      plainLanguageSummary:
        'Remember 3 words: Laziness (1st Law), Push Power (2nd Law, F=ma), and Push Back (3rd Law).',
      safetyCheckPassed: true,
      safetyNote: 'Safe educational content verified for FSc/Matric syllabus alignment.',
      voiceReadyScript:
        'Newton has three simple laws of motion. First, objects keep doing what they are already doing unless pushed. Second, force equals mass times acceleration. Third, every push creates an equal push back. Tap the flashcards to practice!',
    },
    masteredCardIds: [],
    completedChecklistIds: [],
    completedRoadmapTasks: [],
  },
  {
    id: 'starter-nextgen-bill',
    createdAt: '2026-11-26T09:05:00.000Z',
    savedAt: '2026-11-26T09:05:00.000Z',
    isStarter: true,
    sourceModule: 'scanner',
    prompt: 'Utility Bill Spike Verification & SDO Complaint Template (Offline Guide)',
    track: 'nextgen',
    language: 'en',
    agent1: {
      goal: 'bill',
      recommendedTrack: 'nextgen',
      languageLabel: 'English (EN)',
      summary: 'Identified electricity utility bill dispute on NextGen & Everyday track.',
    },
    agent2: {
      hadImage: false,
      extractedSummary: 'Key items to verify: Reference No., Meter Snapshot Reading, Slab Jump (200-unit boundary).',
      keyFigures: [
        { label: 'Protected Slab Limit', value: '≤ 200 Units', flag: 'warning' },
        { label: 'Late Surcharge', value: '~8–10% after due date', flag: 'danger' },
      ],
      detectedItems: ['Reference Number', 'Meter Reading Photo', 'Fuel Price Adjustment'],
    },
    agent3: {
      title: 'Electricity Bill Overcharge Check & SDO Dispute Action Card',
      simpleSummary:
        'Crossing 200 units removes the Protected Consumer slab and can more than double your bill. Always match the printed meter photo on your bill against the physical meter on your wall before paying.',
      keyTakeaways: [
        'Take a clear photo of your physical meter with today’s newspaper/date.',
        'Visit the SDO office or submit online via Roshni/DISCO portal BEFORE the due date.',
        'Ask for an installment or corrected bill stamp so your meter is not disconnected.',
      ],
      flashcards: [],
      quiz: [],
      roadmap30Days: [],
      safetyHazards: [
        {
          severity: 'high',
          title: 'Never touch or open the sealed utility meter box',
          detail: 'Inspect readings visually from outside only — live terminals carry lethal 230V AC and breaking seals causes legal penalties.',
        },
        {
          severity: 'medium',
          title: 'Due-date penalty trap',
          detail: 'Submit your correction application at least 2 working days before the due date to avoid late payment surcharge.',
        },
      ],
      actionChecklist: [
        {
          id: 'chk-1',
          step: 'Take a clear daylight photo of your physical electric meter display (kWh reading)',
          tip: 'Make sure the meter serial number is visible in the frame.',
        },
        {
          id: 'chk-2',
          step: 'Compare physical reading with "Present Reading" printed on your bill',
          tip: 'If the bill reading is higher than your physical meter, it is an over-reading error.',
        },
        {
          id: 'chk-3',
          step: 'Attach CNIC copy, previous 3 months bills, and print the draft letter below',
          tip: 'Keep a stamped receiving copy for your record.',
        },
      ],
      draftLetter: {
        title: 'Formal Application for Electricity Bill Correction',
        recipient: 'The Sub-Divisional Officer (SDO), Electricity Supply Division',
        subject: 'Request for Correction of Over-Billed Electricity Reading (Ref No: [INSERT REF NO])',
        body: `Respected Sir/Madam,\n\nI am writing to respectfully request a review and correction of my electricity bill for Reference Number [INSERT REF NO]. My usual monthly consumption stays under 200 units, however the current bill reflects an unusually high meter reading that does not match my actual physical meter.\n\nI have attached a clear photograph of my current meter reading along with copies of my previous three paid bills and CNIC for verification.\n\nKindly inspect the meter reading and issue a corrected bill before the due date so I can make timely payment.\n\nSincerely,\n[Your Full Name]\nPhone: [Your Mobile Number]\nAddress: [Your Home Address]`,
      },
    },
    agent4: {
      plainLanguageSummary:
        'Check your physical meter from outside, take a clear photo, and submit this letter to the SDO office before the due date.',
      safetyCheckPassed: true,
      safetyNote: 'Includes electrical safety warning against opening sealed meter boxes.',
      voiceReadyScript:
        'Before paying a sudden high electricity bill, compare the number on your physical meter with the bill photo without touching any wires. Take a clear photo and submit the prepared letter to your SDO office before the due date.',
    },
    masteredCardIds: [],
    completedChecklistIds: [],
    completedRoadmapTasks: [],
  },
];

export function loadVaultItems(): VaultItem[] {
  try {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(STARTER_VAULT_ITEMS));
      return STARTER_VAULT_ITEMS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : STARTER_VAULT_ITEMS;
  } catch {
    return STARTER_VAULT_ITEMS;
  }
}

export function saveVaultItems(items: VaultItem[]): void {
  try {
    localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Handle storage quota gracefully by stripping large base64 previews from older items
    try {
      const compact = items.map((item, idx) =>
        idx > 2 ? { ...item, imagePreview: undefined } : item
      );
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // ignore
    }
  }
}
