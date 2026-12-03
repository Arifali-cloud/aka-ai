import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  CheckCircle2,
  Download,
  Languages,
  Layers,
  ListChecks,
  Loader2,
  Printer,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  HelpCircle,
} from 'lucide-react';
import { Language, MultiAgentResult } from '../types';
import { UI_COPY } from '../i18n';
import { MascotAvatar } from './MascotAvatar';
import { buildResponseSpeechText, speakText, stopSpeech } from '../utils/speech';
import { downloadOfflineStudyPack } from '../utils/offlinePack';
import {
  FlashcardDeck,
  PracticeQuiz,
  Roadmap30Days,
  ScannerActionView,
} from './InteractiveDeliverables';

type DeliverableTab = 'summary' | 'flashcards' | 'quiz' | 'roadmap' | 'action';

interface ResponseCardProps {
  result: MultiAgentResult;
  uiLanguage: Language;
  isSaved: boolean;
  isTransforming: 'simpler' | 'urdu' | null;
  onSaveToVault: (res: MultiAgentResult) => void;
  onExplainSimpler: () => void;
  onTranslateUrdu: () => void;
  onOpenApiKeyModal?: () => void;
  onPackDownloaded?: (filename: string) => void;
  initialMasteredIds?: string[];
  initialCheckedIds?: string[];
  initialRoadmapDone?: string[];
  onProgressUpdate?: (patch: {
    masteredCardIds?: string[];
    completedChecklistIds?: string[];
    completedRoadmapTasks?: string[];
  }) => void;
}

export const ResponseCard: React.FC<ResponseCardProps> = ({
  result,
  uiLanguage,
  isSaved,
  isTransforming,
  onSaveToVault,
  onExplainSimpler,
  onTranslateUrdu,
  onOpenApiKeyModal,
  onPackDownloaded,
  initialMasteredIds,
  initialCheckedIds,
  initialRoadmapDone,
  onProgressUpdate,
}) => {
  const displayLang = result.language || uiLanguage;
  const copy = UI_COPY[uiLanguage];
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const hasFlashcards = result.agent3.flashcards.length > 0;
  const hasQuiz = result.agent3.quiz.length > 0;
  const hasRoadmap = result.agent3.roadmap30Days.length > 0;
  const hasAction =
    result.agent3.actionChecklist.length > 0 ||
    result.agent3.safetyHazards.length > 0 ||
    Boolean(result.agent3.draftLetter) ||
    result.agent2.keyFigures.length > 0;

  const defaultTab: DeliverableTab =
    result.sourceModule === 'scanner' && hasAction ? 'action' : 'summary';

  const [activeTab, setActiveTab] = useState<DeliverableTab>(defaultTab);

  useEffect(() => {
    setActiveTab(result.sourceModule === 'scanner' && hasAction ? 'action' : 'summary');
  }, [result.id, result.sourceModule, hasAction]);

  // Cleanly stop & reset speech whenever the result, language, translated text, or transform state changes
  useEffect(() => {
    stopSpeech();
    setIsSpeaking(false);
    setSpeechNotice(null);
    return () => stopSpeech();
  }, [
    result.id,
    result.language,
    result.agent3.title,
    result.agent3.simpleSummary,
    result.agent4.plainLanguageSummary,
    isTransforming,
  ]);

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    setSpeechNotice(null);
    const fullText = buildResponseSpeechText(result, displayLang);
    const started = speakText(fullText, displayLang, {
      onEnd: () => setIsSpeaking(false),
      onNotice: (msg) => setSpeechNotice(msg),
    });
    setIsSpeaking(started);
  };

  const tabs: { id: DeliverableTab; label: string; icon: typeof BookOpen; count?: number }[] = [
    { id: 'summary', label: 'Simple Summary', icon: BookOpen },
  ];
  if (hasFlashcards) {
    tabs.push({
      id: 'flashcards',
      label: 'Flip-Cards',
      icon: Layers,
      count: result.agent3.flashcards.length,
    });
  }
  if (hasQuiz) {
    tabs.push({
      id: 'quiz',
      label: '5-Q Quiz',
      icon: HelpCircle,
      count: result.agent3.quiz.length,
    });
  }
  if (hasRoadmap) {
    tabs.push({
      id: 'roadmap',
      label: '30-Day Plan',
      icon: CalendarDays,
    });
  }
  if (hasAction) {
    tabs.push({
      id: 'action',
      label: 'Action & Draft',
      icon: ListChecks,
      count: result.agent3.actionChecklist.length || undefined,
    });
  }

  return (
    <article
      className="space-y-4"
      dir={displayLang === 'ur' ? 'rtl' : 'ltr'}
    >
      {/* Soft Mint AI Response Hero Card */}
      <div className="bg-[#ECFDF5] rounded-3xl border border-emerald-200 p-4 sm:p-6 shadow-xs print-card">
        <div className="flex items-start gap-3 sm:gap-4">
          <MascotAvatar size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-extrabold text-emerald-800 uppercase tracking-wide">
                AKA AI Mentor
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-white text-emerald-700 border border-emerald-200">
                <ShieldCheck className="w-3 h-3" />
                {result.agent4.safetyCheckPassed ? 'Safety Verified' : 'Safety Advisory'}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/80 text-slate-600 border border-emerald-200/80">
                {result.agent1.goal.toUpperCase()} • {result.agent1.languageLabel}
              </span>
              {!result.usedFallback && result.modelUsed && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-600 text-white">
                  Live • {result.modelUsed}
                </span>
              )}
            </div>

            <h2
              className={`text-lg sm:text-xl font-extrabold text-slate-900 leading-snug ${
                displayLang === 'ur' ? 'font-urdu' : ''
              }`}
            >
              {result.agent3.title}
            </h2>

            <p
              className={`mt-2 text-sm sm:text-base text-slate-800 leading-relaxed ${
                displayLang === 'ur' ? 'font-urdu' : ''
              }`}
            >
              {result.agent4.plainLanguageSummary}
            </p>

            {result.agent4.safetyNote && (
              <div className="mt-2.5 text-xs text-emerald-900 bg-white/75 border border-emerald-200 rounded-xl px-3 py-2">
                <span className="font-bold">Agent 4 Safety & Clarity Note: </span>
                {result.agent4.safetyNote}
              </div>
            )}

            {result.usedFallback && (
              <div
                dir="ltr"
                className="mt-2.5 text-xs text-rose-950 bg-rose-50 border border-rose-200 rounded-2xl p-3 space-y-1.5 break-words"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-extrabold text-rose-800">
                    Live Gemini API Request Failed (Fallback Displayed)
                  </span>
                  {onOpenApiKeyModal && (
                    <button
                      type="button"
                      onClick={onOpenApiKeyModal}
                      className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white text-rose-800 border border-rose-300 hover:bg-rose-100 cursor-pointer"
                    >
                      Set Custom API Key
                    </button>
                  )}
                </div>
                <p className="font-mono text-[11px] leading-relaxed text-rose-900 break-all">
                  {result.fallbackReason || 'Unknown API error occurred.'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Accessibility & One-Tap Follow-Up Action Bar */}
        <div
          className="mt-4 pt-4 border-t border-emerald-200/80 flex flex-wrap items-center gap-2 no-print"
          dir="ltr"
        >
          {/* Listen (Read Aloud) */}
          <button
            type="button"
            onClick={handleToggleSpeech}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              isSpeaking
                ? 'bg-rose-500 text-white shadow-xs'
                : 'bg-[#10B981] hover:bg-[#059669] text-white shadow-2xs'
            }`}
          >
            {isSpeaking ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span>{copy.stopListening}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>{copy.listen}</span>
              </>
            )}
          </button>

          {/* Explain Even Simpler */}
          <button
            type="button"
            disabled={isTransforming !== null}
            onClick={onExplainSimpler}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold text-indigo-800 bg-white hover:bg-indigo-50 border border-indigo-200 disabled:opacity-60 transition-all cursor-pointer"
          >
            {isTransforming === 'simpler' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            )}
            <span>{copy.explainSimpler}</span>
          </button>

          {/* Translate to Urdu */}
          <button
            type="button"
            disabled={isTransforming !== null}
            onClick={onTranslateUrdu}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold text-emerald-900 bg-white hover:bg-emerald-100/70 border border-emerald-200 disabled:opacity-60 transition-all cursor-pointer"
          >
            {isTransforming === 'urdu' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Languages className="w-3.5 h-3.5 text-emerald-600" />
            )}
            <span>{copy.translateUrdu}</span>
          </button>

          {/* Download Offline Study Pack (.html) + Keep Saved in Vault */}
          <button
            type="button"
            onClick={() => {
              onSaveToVault(result);
              const file = downloadOfflineStudyPack(result, displayLang);
              onPackDownloaded?.(file);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold text-indigo-900 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-indigo-600" />
            <span>{copy.downloadOfflinePack}</span>
          </button>

          {/* Save to Vault */}
          <button
            type="button"
            onClick={() => onSaveToVault(result)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ms-auto ${
              isSaved
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-white text-slate-800 border-[#E2ECE8] hover:border-emerald-400 hover:text-emerald-800'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4" />
                <span>{copy.savedInVault}</span>
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4" />
                <span>{copy.saveToVault}</span>
              </>
            )}
          </button>

          {hasAction && (
            <button
              type="button"
              onClick={() => {
                onSaveToVault(result);
                window.print();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-[#E2ECE8] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{copy.printSaveCard}</span>
            </button>
          )}
        </div>

        {speechNotice && (
          <div
            dir="ltr"
            role="status"
            className="mt-3 flex items-start justify-between gap-2 rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-950 no-print"
          >
            <span className="leading-relaxed">{speechNotice}</span>
            <button
              type="button"
              onClick={() => setSpeechNotice(null)}
              className="text-[11px] font-bold text-amber-800 hover:underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* Deliverable Switcher Tabs */}
      {tabs.length > 1 && (
        <div
          className="flex flex-wrap items-center gap-2 pb-1 no-print max-w-full"
          dir="ltr"
          role="tablist"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#10B981] text-white border-[#10B981] shadow-xs'
                    : 'bg-white text-slate-700 border-[#E2ECE8] hover:border-emerald-300 hover:bg-emerald-50/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.count ? (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}

      {/* Active Deliverable Body */}
      {activeTab === 'summary' && (
        <div className="bg-white rounded-3xl border border-[#E2ECE8] p-4 sm:p-6 space-y-4 shadow-2xs print-card">
          {result.imagePreview && (
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F7FAF9] border border-[#E2ECE8]">
              <img
                src={result.imagePreview}
                alt="Uploaded reference"
                className="w-16 h-16 rounded-xl object-cover border border-[#E2ECE8]"
              />
              <div className="text-xs text-slate-600">
                <div className="font-bold text-slate-900">Agent 2 Vision Readout</div>
                <p className="mt-0.5">{result.agent2.extractedSummary}</p>
              </div>
            </div>
          )}

          <div className={displayLang === 'ur' ? 'font-urdu' : ''}>
            <h3 className="text-sm font-extrabold text-slate-900 mb-2">
              Zero-Jargon Breakdown
            </h3>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
              {result.agent3.simpleSummary}
            </p>
          </div>

          {result.agent3.keyTakeaways.length > 0 && (
            <div className={displayLang === 'ur' ? 'font-urdu' : ''}>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-2">
                Key Takeaways
              </h4>
              <ul className="space-y-2">
                {result.agent3.keyTakeaways.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-800 bg-[#F7FAF9] rounded-2xl px-3.5 py-2.5 border border-[#E2ECE8]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.agent2.detectedItems.length > 0 && (
            <div className="pt-2 border-t border-[#E2ECE8] flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500 me-1">Extracted Topics:</span>
              {result.agent2.detectedItems.map((tag, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'flashcards' && (
        <FlashcardDeck
          cards={result.agent3.flashcards}
          language={displayLang}
          initialMastered={initialMasteredIds}
          onMasteredChange={(ids) => onProgressUpdate?.({ masteredCardIds: ids })}
        />
      )}

      {activeTab === 'quiz' && (
        <PracticeQuiz questions={result.agent3.quiz} language={displayLang} />
      )}

      {activeTab === 'roadmap' && (
        <Roadmap30Days
          weeks={result.agent3.roadmap30Days}
          language={displayLang}
          initialCompleted={initialRoadmapDone}
          onCompletedChange={(keys) => onProgressUpdate?.({ completedRoadmapTasks: keys })}
        />
      )}

      {activeTab === 'action' && (
        <ScannerActionView
          keyFigures={result.agent2.keyFigures}
          hazards={result.agent3.safetyHazards}
          checklist={result.agent3.actionChecklist}
          draftLetter={result.agent3.draftLetter}
          language={displayLang}
          initialCheckedIds={initialCheckedIds}
          onCheckedChange={(ids) => onProgressUpdate?.({ completedChecklistIds: ids })}
          onPrintAndSave={() => onSaveToVault(result)}
        />
      )}
    </article>
  );
};
