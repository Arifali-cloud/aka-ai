import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Download,
  HelpCircle,
  Layers,
  ListChecks,
  Search,
  Trash2,
  WifiOff,
} from 'lucide-react';
import { Language, VaultItem } from '../types';
import { UI_COPY } from '../i18n';
import { ResponseCard } from './ResponseCard';
import { downloadOfflineStudyPack } from '../utils/offlinePack';

type VaultFilter = 'all' | 'flashcards' | 'quiz' | 'scanner' | 'roadmap';

interface VaultViewProps {
  items: VaultItem[];
  language: Language;
  isTransforming: 'simpler' | 'urdu' | null;
  onDelete: (id: string) => void;
  onUpdateItem: (updated: VaultItem) => void;
  onExplainSimpler: (item: VaultItem) => void;
  onTranslateUrdu: (item: VaultItem) => void;
  onPackDownloaded?: (filename: string) => void;
}

export const VaultView: React.FC<VaultViewProps> = ({
  items,
  language,
  isTransforming,
  onDelete,
  onUpdateItem,
  onExplainSimpler,
  onTranslateUrdu,
  onPackDownloaded,
}) => {
  const copy = UI_COPY[language];
  const [filter, setFilter] = useState<VaultFilter>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedId) || null,
    [items, selectedId]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'flashcards' && item.agent3.flashcards.length === 0) return false;
      if (filter === 'quiz' && item.agent3.quiz.length === 0) return false;
      if (filter === 'roadmap' && item.agent3.roadmap30Days.length === 0) return false;
      if (
        filter === 'scanner' &&
        item.agent3.actionChecklist.length === 0 &&
        !item.agent3.draftLetter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.agent3.title.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q) ||
        item.agent3.simpleSummary.toLowerCase().includes(q)
      );
    });
  }, [items, filter, query]);

  if (selectedItem) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSelectedId(null)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-slate-700 bg-white border border-[#E2ECE8] hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer no-print"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Saved Vault ({items.length})
        </button>

        <ResponseCard
          result={selectedItem}
          uiLanguage={language}
          isSaved={true}
          isTransforming={isTransforming}
          onSaveToVault={() => undefined}
          onExplainSimpler={() => onExplainSimpler(selectedItem)}
          onTranslateUrdu={() => onTranslateUrdu(selectedItem)}
          onPackDownloaded={onPackDownloaded}
          initialMasteredIds={selectedItem.masteredCardIds}
          initialCheckedIds={selectedItem.completedChecklistIds}
          initialRoadmapDone={selectedItem.completedRoadmapTasks}
          onProgressUpdate={(patch) =>
            onUpdateItem({
              ...selectedItem,
              ...patch,
            })
          }
        />
      </div>
    );
  }

  const filterChips: { id: VaultFilter; label: string }[] = [
    { id: 'all', label: `All (${items.length})` },
    { id: 'flashcards', label: 'Flashcards' },
    { id: 'quiz', label: 'Quizzes' },
    { id: 'scanner', label: 'Bills & Forms' },
    { id: 'roadmap', label: 'Roadmaps' },
  ];

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div
        dir={language === 'ur' ? 'rtl' : 'ltr'}
        className="bg-white rounded-3xl border border-[#E2ECE8] p-5 shadow-2xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className={`text-xl font-extrabold text-slate-900 ${language === 'ur' ? 'font-urdu' : ''}`}>
              {copy.vaultTitle}
            </h1>
            <p className={`text-xs sm:text-sm text-slate-600 mt-1 ${language === 'ur' ? 'font-urdu' : ''}`}>
              {copy.vaultSub}
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">
            <WifiOff className="w-3.5 h-3.5" />
            {copy.offlineBadge}
          </span>
        </div>

        {/* Search + Filters */}
        <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search saved flashcards, quizzes, bills, checklists..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#F7FAF9] border border-[#E2ECE8] focus:border-emerald-400 focus:bg-white focus:outline-none text-sm text-slate-900"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {filterChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilter(chip.id)}
                className={`px-3 py-2 rounded-2xl text-xs font-bold whitespace-nowrap border transition-all cursor-pointer ${
                  filter === chip.id
                    ? 'bg-[#10B981] text-white border-[#10B981]'
                    : 'bg-[#F7FAF9] text-slate-600 border-[#E2ECE8] hover:bg-emerald-50'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Vault List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E2ECE8] p-10 text-center">
          <BookOpen className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
          <h3 className="text-base font-extrabold text-slate-900">No saved items match</h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Generate a study pack or scan a document and tap “Save to Vault” to keep it offline.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-[#E2ECE8] hover:border-emerald-300 p-4 shadow-2xs transition-all flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        item.track === 'academy'
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {item.track === 'academy' ? 'AKA Academy' : 'NextGen'}
                    </span>
                    {item.isStarter && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Offline Starter
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label="Delete saved item"
                    className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h3
                  dir={item.language === 'ur' ? 'rtl' : 'ltr'}
                  className={`text-sm sm:text-base font-extrabold text-slate-900 line-clamp-2 ${
                    item.language === 'ur' ? 'font-urdu text-right' : ''
                  }`}
                >
                  {item.agent3.title}
                </h3>

                <p
                  dir={item.language === 'ur' ? 'rtl' : 'ltr'}
                  className={`text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed ${
                    item.language === 'ur' ? 'font-urdu text-right' : ''
                  }`}
                >
                  {item.agent4.plainLanguageSummary}
                </p>

                {/* Deliverable Pills */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {item.agent3.flashcards.length > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700">
                      <Layers className="w-3 h-3" />
                      {item.agent3.flashcards.length} Cards
                    </span>
                  )}
                  {item.agent3.quiz.length > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                      <HelpCircle className="w-3 h-3" />
                      {item.agent3.quiz.length}-Q Quiz
                    </span>
                  )}
                  {item.agent3.roadmap30Days.length > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800">
                      <CalendarDays className="w-3 h-3" />
                      30-Day Plan
                    </span>
                  )}
                  {item.agent3.actionChecklist.length > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700">
                      <ListChecks className="w-3 h-3" />
                      {item.agent3.actionChecklist.length} Steps
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className="flex-1 py-2.5 rounded-2xl text-xs font-extrabold text-emerald-800 bg-[#ECFDF5] hover:bg-emerald-500 hover:text-white border border-emerald-200 transition-all cursor-pointer"
                >
                  Open Offline Pack →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const file = downloadOfflineStudyPack(item, item.language || language);
                    onPackDownloaded?.(file);
                  }}
                  title={copy.downloadOfflinePack}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-2xl text-xs font-bold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-all cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>.html</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
