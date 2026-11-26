export type Track = 'academy' | 'nextgen';

export type Language = 'en' | 'ur' | 'roman_ur';

export type NavTab = 'home' | 'study' | 'scanner' | 'vault';

export type AgentStatus = 'idle' | 'queued' | 'running' | 'done' | 'error';

export type GoalCategory = 'study' | 'bill' | 'form' | 'engineering' | 'creative' | 'career';

export interface PipelineStepState {
  id: 1 | 2 | 3 | 4;
  name: string;
  role: string;
  status: AgentStatus;
  detail: string;
  badges?: string[];
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  hint?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface RoadmapWeek {
  week: string;
  focus: string;
  milestone: string;
  tasks: string[];
}

export interface ExtractedFigure {
  label: string;
  value: string;
  flag?: 'ok' | 'warning' | 'danger';
}

export interface ChecklistItem {
  id: string;
  step: string;
  tip?: string;
  done?: boolean;
}

export interface DraftLetter {
  title: string;
  recipient: string;
  subject: string;
  body: string;
}

export interface SafetyHazard {
  severity: 'low' | 'medium' | 'high';
  title: string;
  detail: string;
}

export interface Agent1TriageOutput {
  goal: GoalCategory;
  recommendedTrack: Track;
  languageLabel: string;
  summary: string;
}

export interface Agent2VisionOutput {
  hadImage: boolean;
  extractedSummary: string;
  keyFigures: ExtractedFigure[];
  detectedItems: string[];
}

export interface Agent3DeliverablesOutput {
  title: string;
  simpleSummary: string;
  keyTakeaways: string[];
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
  roadmap30Days: RoadmapWeek[];
  safetyHazards: SafetyHazard[];
  actionChecklist: ChecklistItem[];
  draftLetter?: DraftLetter | null;
}

export interface Agent4AccessibilityOutput {
  plainLanguageSummary: string;
  safetyCheckPassed: boolean;
  safetyNote: string;
  voiceReadyScript: string;
}

export interface MultiAgentResult {
  id: string;
  createdAt: string;
  sourceModule: 'home' | 'study' | 'scanner';
  prompt: string;
  track: Track;
  language: Language;
  imagePreview?: string;
  modelUsed?: string;
  usedFallback?: boolean;
  fallbackReason?: string;
  agent1: Agent1TriageOutput;
  agent2: Agent2VisionOutput;
  agent3: Agent3DeliverablesOutput;
  agent4: Agent4AccessibilityOutput;
}

export interface UploadedImage {
  dataUrl: string;
  base64: string;
  mimeType: string;
  name: string;
}

export interface VaultItem extends MultiAgentResult {
  savedAt: string;
  isStarter?: boolean;
  masteredCardIds?: string[];
  completedChecklistIds?: string[];
  completedRoadmapTasks?: string[];
}
