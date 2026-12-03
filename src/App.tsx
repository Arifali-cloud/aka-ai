import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpenCheck,
  FileWarning,
  GraduationCap,
  ScanLine,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  Language,
  MultiAgentResult,
  NavTab,
  PipelineStepState,
  Track,
  UploadedImage,
  VaultItem,
} from './types';
import { QUICK_STARTS, SCANNER_SAMPLES, STUDIO_SAMPLES, UI_COPY } from './i18n';
import {
  createInitialPipeline,
  runMultiAgentPipeline,
  runQuickTransform,
} from './services/geminiAgent';
import { loadVaultItems, saveVaultItems } from './utils/vault';
import { TopBar } from './components/TopBar';
import { MascotAvatar } from './components/MascotAvatar';
import { PromptComposer } from './components/PromptComposer';
import { AgentPipelineCard } from './components/AgentPipelineCard';
import { ResponseCard } from './components/ResponseCard';
import { BottomNav } from './components/BottomNav';
import { VaultView } from './components/VaultView';

interface ModuleRunState {
  prompt: string;
  image?: UploadedImage;
  pipeline: PipelineStepState[] | null;
  isRunning: boolean;
  result: MultiAgentResult | null;
}

const EMPTY_MODULE_STATE: ModuleRunState = {
  prompt: '',
  image: undefined,
  pipeline: null,
  isRunning: false,
  result: null,
};

export function App() {
  const [track, setTrack] = useState<Track>('academy');
  const [language, setLanguage] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<NavTab>('home');

  const [homeState, setHomeState] = useState<ModuleRunState>({ ...EMPTY_MODULE_STATE });
  const [studyState, setStudyState] = useState<ModuleRunState>({ ...EMPTY_MODULE_STATE });
  const [scannerState, setScannerState] = useState<ModuleRunState>({ ...EMPTY_MODULE_STATE });

  const [vaultItems, setVaultItems] = useState<VaultItem[]>(() => loadVaultItems());
  const [isTransforming, setIsTransforming] = useState<'simpler' | 'urdu' | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [apiErrorBanner, setApiErrorBanner] = useState<string | null>(null);
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);
  const [autoClearOnRun, setAutoClearOnRun] = useState(false);
  const autoClearRef = useRef(false);
  autoClearRef.current = autoClearOnRun;

  useEffect(() => {
    saveVaultItems(vaultItems);
  }, [vaultItems]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  };

  const handleTabSelect = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab === 'study') setTrack('academy');
    if (tab === 'scanner') setTrack('nextgen');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleTrackSwitch = (newTrack: Track) => {
    setTrack(newTrack);
    if (activeTab === 'study' && newTrack === 'nextgen') {
      setActiveTab('scanner');
    } else if (activeTab === 'scanner' && newTrack === 'academy') {
      setActiveTab('study');
    }
  };

  const executePipeline = async (
    moduleName: 'home' | 'study' | 'scanner',
    overridePrompt?: string
  ) => {
    const stateMap = {
      home: [homeState, setHomeState] as const,
      study: [studyState, setStudyState] as const,
      scanner: [scannerState, setScannerState] as const,
    };

    const [current, setCurrent] = stateMap[moduleName];
    const finalPrompt = (overridePrompt !== undefined ? overridePrompt : current.prompt).trim();
    const effectiveTrack: Track =
      moduleName === 'study' ? 'academy' : moduleName === 'scanner' ? 'nextgen' : track;

    if (!finalPrompt && !current.image) return;

    setApiErrorBanner(null);
    setCurrent((prev) => ({
      ...prev,
      prompt: overridePrompt !== undefined ? overridePrompt : prev.prompt,
      isRunning: true,
      pipeline: createInitialPipeline(Boolean(prev.image)),
    }));

    const result = await runMultiAgentPipeline(
      {
        prompt: finalPrompt,
        track: effectiveTrack,
        language,
        sourceModule: moduleName,
        image: current.image,
      },
      {
        onPipelineUpdate: (steps) => {
          setCurrent((prev) => ({ ...prev, pipeline: steps }));
        },
      }
    );

    if (result.usedFallback && result.fallbackReason) {
      setApiErrorBanner(result.fallbackReason);
    }

    setCurrent((prev) => ({
      ...prev,
      isRunning: false,
      result,
      prompt: autoClearRef.current ? '' : prev.prompt,
    }));
  };

  const saveResultToVault = (res: MultiAgentResult) => {
    setVaultItems((prev) => {
      if (prev.some((i) => i.id === res.id)) {
        return prev;
      }
      const nextItem: VaultItem = {
        ...res,
        savedAt: new Date().toISOString(),
        masteredCardIds: [],
        completedChecklistIds: [],
        completedRoadmapTasks: [],
      };
      return [nextItem, ...prev];
    });
    showToast('Saved to Offline Vault!');
  };

  const handleTransformActive = async (
    moduleName: 'home' | 'study' | 'scanner',
    mode: 'simpler' | 'urdu'
  ) => {
    const stateMap = {
      home: [homeState, setHomeState] as const,
      study: [studyState, setStudyState] as const,
      scanner: [scannerState, setScannerState] as const,
    };
    const [current, setCurrent] = stateMap[moduleName];
    if (!current.result) return;

    setIsTransforming(mode);
    setApiErrorBanner(null);
    const { result: updated, error } = await runQuickTransform(current.result, mode);
    if (error) {
      setApiErrorBanner(error);
    } else {
      setCurrent((prev) => ({ ...prev, result: updated }));
      showToast(mode === 'urdu' ? 'Translated to Urdu (اردو)!' : 'Simplified for effortless reading!');
    }
    setIsTransforming(null);
  };

  const handleTransformVaultItem = async (item: VaultItem, mode: 'simpler' | 'urdu') => {
    setIsTransforming(mode);
    setApiErrorBanner(null);
    const { result: updated, error } = await runQuickTransform(item, mode);
    if (error) {
      setApiErrorBanner(error);
    } else {
      setVaultItems((prev) =>
        prev.map((v) => (v.id === item.id ? { ...v, ...updated, id: item.id } : v))
      );
      showToast(mode === 'urdu' ? 'Vault item translated to Urdu!' : 'Vault item simplified!');
    }
    setIsTransforming(null);
  };

  const copy = UI_COPY[language];
  const isSaved = (id?: string) => Boolean(id && vaultItems.some((v) => v.id === id));

  return (
    <div className="min-h-screen bg-[#F7FAF9] text-slate-900 pb-24 overflow-x-clip">
      <TopBar
        track={track}
        language={language}
        onTrackChange={handleTrackSwitch}
        onLanguageChange={setLanguage}
        apiKeyModalOpen={apiKeyModalOpen}
        onApiKeyModalChange={setApiKeyModalOpen}
        onApiKeyUpdated={(msg) => {
          setApiErrorBanner(null);
          showToast(msg);
        }}
      />

      {/* Exact Live API Error Banner */}
      {apiErrorBanner && (
        <div className="max-w-5xl mx-auto px-3 sm:px-6 pt-3 no-print">
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 text-xs text-rose-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="min-w-0 space-y-0.5">
              <div className="font-extrabold text-rose-800">Gemini API Error</div>
              <div className="font-mono text-[11px] break-all text-rose-900">{apiErrorBanner}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setApiKeyModalOpen(true)}
                className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-white text-rose-800 border border-rose-300 hover:bg-rose-100 cursor-pointer"
              >
                Update API Key
              </button>
              <button
                type="button"
                onClick={() => setApiErrorBanner(null)}
                className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-28 right-4 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-2xl shadow-lg flex items-center gap-2 no-print">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      <main className="max-w-5xl mx-auto px-3 sm:px-6 pt-4 sm:pt-6 space-y-5">
        {/* ==================== MODULE 1: HOME / MULTI-AGENT HUB ==================== */}
        {activeTab === 'home' && (
          <div className="space-y-4 sm:space-y-5">
            {/* Hero Greeting Card */}
            <section
              dir={language === 'ur' ? 'rtl' : 'ltr'}
              className={`rounded-3xl border p-5 sm:p-6 shadow-xs transition-colors ${
                track === 'academy'
                  ? 'bg-gradient-to-br from-white via-white to-indigo-50/70 border-[#E2ECE8]'
                  : 'bg-gradient-to-br from-white via-white to-rose-50/70 border-[#E2ECE8]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <MascotAvatar size="xl" pulsing />
                <div className="min-w-0 flex-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold mb-2 bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {track === 'academy' ? (
                      <>
                        <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                        <span>AKA Academy • Zero-Jargon Mentor</span>
                      </>
                    ) : (
                      <>
                        <Wrench className="w-3.5 h-3.5 text-rose-500" />
                        <span>NextGen & Everyday • Safe Action Solver</span>
                      </>
                    )}
                  </div>

                  <h1
                    className={`text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight ${
                      language === 'ur' ? 'font-urdu leading-loose' : ''
                    }`}
                  >
                    {track === 'academy' ? copy.heroGreetingAcademy : copy.heroGreetingNextgen}
                  </h1>
                  <p
                    className={`text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed ${
                      language === 'ur' ? 'font-urdu' : ''
                    }`}
                  >
                    {track === 'academy' ? copy.heroSubAcademy : copy.heroSubNextgen}
                  </p>
                </div>
              </div>

              {/* Shortcut Action Tiles */}
              <div className="grid grid-cols-2 gap-2.5 mt-4 pt-4 border-t border-[#E2ECE8]" dir="ltr">
                <button
                  type="button"
                  onClick={() => handleTabSelect('study')}
                  className="flex items-center gap-2.5 p-3 rounded-2xl bg-white hover:bg-indigo-50/70 border border-[#E2ECE8] hover:border-indigo-200 transition-all text-left cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                    <BookOpenCheck className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                      Study Studio
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      Cards, 5-Q Quiz & 30d Plan
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleTabSelect('scanner')}
                  className="flex items-center gap-2.5 p-3 rounded-2xl bg-white hover:bg-rose-50/70 border border-[#E2ECE8] hover:border-rose-200 transition-all text-left cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                    <ScanLine className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                      Smart Scanner
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      Bills, Forms & Safety Check
                    </div>
                  </div>
                </button>
              </div>
            </section>

            {/* Big Prompt Box */}
            <PromptComposer
              value={homeState.prompt}
              onChange={(val) => setHomeState((prev) => ({ ...prev, prompt: val }))}
              image={homeState.image}
              onImageChange={(img) => setHomeState((prev) => ({ ...prev, image: img }))}
              onSubmit={() => executePipeline('home')}
              isLoading={homeState.isRunning}
              language={language}
              placeholder={
                track === 'academy'
                  ? copy.promptPlaceholderAcademy
                  : copy.promptPlaceholderNextgen
              }
              autoClearOnRun={autoClearOnRun}
              onAutoClearChange={setAutoClearOnRun}
            />

            {/* Quick-Start Chips for Pakistani Students & Everyday Users */}
            <section className="space-y-2.5 no-print">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500 px-1">
                <Zap className="w-3.5 h-3.5 text-emerald-600" />
                <span>{copy.quickStarts}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {QUICK_STARTS[track][language].map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={homeState.isRunning}
                    onClick={() => executePipeline('home', chip.prompt)}
                    dir={language === 'ur' ? 'rtl' : 'ltr'}
                    className={`flex items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-white hover:bg-[#ECFDF5] border border-[#E2ECE8] hover:border-emerald-300 text-left transition-all shadow-2xs cursor-pointer disabled:opacity-50 ${
                      language === 'ur' ? 'font-urdu text-right' : ''
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                      {chip.label}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                      {chip.tag}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Live 4-Agent Orchestration Pipeline immediately below prompt box */}
            {homeState.pipeline && (
              <AgentPipelineCard
                steps={homeState.pipeline}
                isRunning={homeState.isRunning}
                language={language}
              />
            )}

            {/* Soft Mint AI Response Card */}
            {homeState.result && (
              <ResponseCard
                result={homeState.result}
                uiLanguage={language}
                isSaved={isSaved(homeState.result.id)}
                isTransforming={isTransforming}
                onSaveToVault={saveResultToVault}
                onExplainSimpler={() => handleTransformActive('home', 'simpler')}
                onTranslateUrdu={() => handleTransformActive('home', 'urdu')}
                onOpenApiKeyModal={() => setApiKeyModalOpen(true)}
                onPackDownloaded={(file) =>
                  showToast(`Downloaded ${file} & saved offline!`)
                }
              />
            )}
          </div>
        )}

        {/* ==================== MODULE 2: STUDY & SKILL STUDIO (AKA ACADEMY) ==================== */}
        {activeTab === 'study' && (
          <div className="space-y-4 sm:space-y-5">
            <section
              dir={language === 'ur' ? 'rtl' : 'ltr'}
              className="bg-gradient-to-br from-white via-white to-indigo-50/70 rounded-3xl border border-[#E2ECE8] p-5 shadow-2xs"
            >
              <div className="flex items-start gap-3.5">
                <MascotAvatar size="lg" />
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-indigo-100 text-indigo-800 mb-1.5">
                    <GraduationCap className="w-3.5 h-3.5" />
                    AKA Academy Track
                  </span>
                  <h1
                    className={`text-xl sm:text-2xl font-extrabold text-slate-900 ${
                      language === 'ur' ? 'font-urdu' : ''
                    }`}
                  >
                    {copy.studyStudioTitle}
                  </h1>
                  <p
                    className={`text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed ${
                      language === 'ur' ? 'font-urdu' : ''
                    }`}
                  >
                    {copy.studyStudioSub}
                  </p>
                </div>
              </div>

              {/* 1-Tap Study Samples */}
              <div className="mt-4 flex flex-wrap items-center gap-2" dir="ltr">
                <span className="text-[11px] font-bold text-slate-500">Load sample notes:</span>
                {STUDIO_SAMPLES.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setStudyState((prev) => ({ ...prev, prompt: sample.text }))
                    }
                    className="px-3 py-1.5 rounded-full text-xs font-bold bg-white hover:bg-indigo-50 text-indigo-800 border border-indigo-200 transition-colors cursor-pointer"
                  >
                    + {sample.label}
                  </button>
                ))}
              </div>
            </section>

            <PromptComposer
              value={studyState.prompt}
              onChange={(val) => setStudyState((prev) => ({ ...prev, prompt: val }))}
              image={studyState.image}
              onImageChange={(img) => setStudyState((prev) => ({ ...prev, image: img }))}
              onSubmit={() => executePipeline('study')}
              isLoading={studyState.isRunning}
              language={language}
              placeholder="Paste your lecture notes, chapter text, or upload a textbook photo to generate Summary + Flip-Cards + 5-Q Quiz + 30-Day Roadmap..."
              submitLabel="Build Complete Study Pack"
              accentHint="Generates 4 deliverables: Simple Summary • Flip-Flashcards • 5-Q Quiz • 30-Day Roadmap"
              autoClearOnRun={autoClearOnRun}
              onAutoClearChange={setAutoClearOnRun}
            />

            {studyState.pipeline && (
              <AgentPipelineCard
                steps={studyState.pipeline}
                isRunning={studyState.isRunning}
                language={language}
              />
            )}

            {studyState.result && (
              <ResponseCard
                result={studyState.result}
                uiLanguage={language}
                isSaved={isSaved(studyState.result.id)}
                isTransforming={isTransforming}
                onSaveToVault={saveResultToVault}
                onExplainSimpler={() => handleTransformActive('study', 'simpler')}
                onTranslateUrdu={() => handleTransformActive('study', 'urdu')}
                onOpenApiKeyModal={() => setApiKeyModalOpen(true)}
                onPackDownloaded={(file) =>
                  showToast(`Downloaded ${file} & saved offline!`)
                }
              />
            )}
          </div>
        )}

        {/* ==================== MODULE 3: SMART SCANNER & ACTION SOLVER ==================== */}
        {activeTab === 'scanner' && (
          <div className="space-y-4 sm:space-y-5">
            <section
              dir={language === 'ur' ? 'rtl' : 'ltr'}
              className="bg-gradient-to-br from-white via-white to-rose-50/70 rounded-3xl border border-[#E2ECE8] p-5 shadow-2xs no-print"
            >
              <div className="flex items-start gap-3.5">
                <MascotAvatar size="lg" />
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-800 mb-1.5">
                    <FileWarning className="w-3.5 h-3.5" />
                    NextGen & Daily Life Track
                  </span>
                  <h1
                    className={`text-xl sm:text-2xl font-extrabold text-slate-900 ${
                      language === 'ur' ? 'font-urdu' : ''
                    }`}
                  >
                    {copy.scannerTitle}
                  </h1>
                  <p
                    className={`text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed ${
                      language === 'ur' ? 'font-urdu' : ''
                    }`}
                  >
                    {copy.scannerSub}
                  </p>
                </div>
              </div>

              {/* 1-Tap Realistic Pakistani Samples */}
              <div className="mt-4 flex flex-wrap items-center gap-2" dir="ltr">
                <span className="text-[11px] font-bold text-slate-500">Try realistic scan:</span>
                {SCANNER_SAMPLES.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setScannerState((prev) => ({ ...prev, prompt: sample.text }))
                    }
                    className="px-3 py-1.5 rounded-full text-xs font-bold bg-white hover:bg-rose-50 text-rose-800 border border-rose-200 transition-colors cursor-pointer"
                  >
                    + {sample.label}
                  </button>
                ))}
              </div>
            </section>

            <div className="no-print">
              <PromptComposer
                value={scannerState.prompt}
                onChange={(val) => setScannerState((prev) => ({ ...prev, prompt: val }))}
                image={scannerState.image}
                onImageChange={(img) => setScannerState((prev) => ({ ...prev, image: img }))}
                onSubmit={() => executePipeline('scanner')}
                isLoading={scannerState.isRunning}
                language={language}
                placeholder="Upload a photo of a utility bill, scholarship/admission form, appliance label, or circuit diagram — or paste the details here..."
                submitLabel="Scan & Build Action Plan"
                accentHint="Extracts Key Figures • Flags Mistakes & Safety Hazards • Builds Checklist + Printable Draft Letter"
                autoClearOnRun={autoClearOnRun}
                onAutoClearChange={setAutoClearOnRun}
              />
            </div>

            {scannerState.pipeline && (
              <AgentPipelineCard
                steps={scannerState.pipeline}
                isRunning={scannerState.isRunning}
                language={language}
              />
            )}

            {scannerState.result && (
              <ResponseCard
                result={scannerState.result}
                uiLanguage={language}
                isSaved={isSaved(scannerState.result.id)}
                isTransforming={isTransforming}
                onSaveToVault={saveResultToVault}
                onExplainSimpler={() => handleTransformActive('scanner', 'simpler')}
                onTranslateUrdu={() => handleTransformActive('scanner', 'urdu')}
                onOpenApiKeyModal={() => setApiKeyModalOpen(true)}
                onPackDownloaded={(file) =>
                  showToast(`Downloaded ${file} & saved offline!`)
                }
              />
            )}
          </div>
        )}

        {/* ==================== MODULE 4: SAVED VAULT (OFFLINE LOCALSTORAGE) ==================== */}
        {activeTab === 'vault' && (
          <VaultView
            items={vaultItems}
            language={language}
            isTransforming={isTransforming}
            onDelete={(id) => {
              setVaultItems((prev) => prev.filter((item) => item.id !== id));
              showToast('Removed from Vault');
            }}
            onUpdateItem={(updated) => {
              setVaultItems((prev) =>
                prev.map((item) => (item.id === updated.id ? updated : item))
              );
            }}
            onExplainSimpler={(item) => handleTransformVaultItem(item, 'simpler')}
            onTranslateUrdu={(item) => handleTransformVaultItem(item, 'urdu')}
            onPackDownloaded={(file) => showToast(`Downloaded ${file} for offline review!`)}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelect={handleTabSelect}
        language={language}
        vaultCount={vaultItems.length}
      />
    </div>
  );
}

export default App;
