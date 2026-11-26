import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileText,
  Printer,
  RotateCcw,
  ShieldAlert,
  Shuffle,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  ChecklistItem,
  DraftLetter,
  ExtractedFigure,
  Flashcard,
  Language,
  QuizQuestion,
  RoadmapWeek,
  SafetyHazard,
} from '../types';
import { UI_COPY } from '../i18n';

/* ==================== 1. INTERACTIVE FLIP FLASHCARDS ==================== */
interface FlashcardDeckProps {
  cards: Flashcard[];
  language: Language;
  initialMastered?: string[];
  onMasteredChange?: (ids: string[]) => void;
}

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({
  cards,
  language,
  initialMastered = [],
  onMasteredChange,
}) => {
  const [deck, setDeck] = useState<Flashcard[]>(cards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<string[]>(initialMastered);

  React.useEffect(() => {
    setDeck(cards);
    setIndex(0);
    setFlipped(false);
  }, [cards]);

  if (!deck.length) {
    return (
      <div className="p-6 text-center text-sm text-slate-500 bg-[#F7FAF9] rounded-2xl border border-[#E2ECE8]">
        No flashcards in this pack yet.
      </div>
    );
  }

  const card = deck[Math.min(index, deck.length - 1)];
  const isMastered = masteredIds.includes(card.id);

  const toggleMastered = () => {
    const next = isMastered
      ? masteredIds.filter((id) => id !== card.id)
      : [...masteredIds, card.id];
    setMasteredIds(next);
    onMasteredChange?.(next);
  };

  const handleShuffle = () => {
    const copy = [...deck];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setDeck(copy);
    setIndex(0);
    setFlipped(false);
  };

  const goPrev = () => {
    setFlipped(false);
    setIndex((prev) => (prev === 0 ? deck.length - 1 : prev - 1));
  };

  const goNext = () => {
    setFlipped(false);
    setIndex((prev) => (prev === deck.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
          <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
            Card {index + 1} / {deck.length}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            {masteredIds.length} Mastered
          </span>
        </div>

        <button
          type="button"
          onClick={handleShuffle}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 bg-white border border-[#E2ECE8] hover:bg-slate-50 cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          Shuffle
        </button>
      </div>

      {/* 3D Flip Card */}
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? 'Show question side' : 'Flip card to reveal answer'}
        className="w-full text-left perspective-1000 focus:outline-none group cursor-pointer"
      >
        <div
          className={`relative w-full min-h-[220px] sm:min-h-[240px] transition-transform duration-500 transform-style-3d ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Front */}
          <div
            dir={language === 'ur' ? 'rtl' : 'ltr'}
            className={`absolute inset-0 backface-hidden rounded-3xl bg-white border-2 border-indigo-100 group-hover:border-indigo-300 shadow-sm p-6 flex flex-col justify-between ${
              language === 'ur' ? 'font-urdu text-right' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                Question / Concept
              </span>
              <span className="text-xs font-semibold text-slate-400">Tap to flip ↻</span>
            </div>

            <div className="my-4 text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
              {card.front}
            </div>

            {card.hint ? (
              <div className="text-xs text-indigo-700 bg-indigo-50/70 rounded-xl px-3 py-2 border border-indigo-100">
                <span className="font-bold">Hint:</span> {card.hint}
              </div>
            ) : (
              <div className="text-xs text-slate-400">Tap anywhere on the card to reveal the answer</div>
            )}
          </div>

          {/* Back */}
          <div
            dir={language === 'ur' ? 'rtl' : 'ltr'}
            className={`absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-[#ECFDF5] border-2 border-emerald-300 shadow-sm p-6 flex flex-col justify-between ${
              language === 'ur' ? 'font-urdu text-right' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-200/70 px-2.5 py-1 rounded-full">
                Plain-Language Answer
              </span>
              <span className="text-xs font-semibold text-emerald-700">Tap to flip back ↺</span>
            </div>

            <div className="my-4 text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
              {card.back}
            </div>

            <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Active recall strengthens exam memory!
            </div>
          </div>
        </div>
      </button>

      {/* Navigation & Mastered Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-[#E2ECE8] hover:bg-slate-50 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Prev
          </button>
          <button
            type="button"
            onClick={goNext}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-[#E2ECE8] hover:bg-slate-50 cursor-pointer"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={toggleMastered}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
            isMastered
              ? 'bg-emerald-500 text-white border-emerald-500 shadow-xs'
              : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {isMastered ? 'Mastered!' : 'Mark Mastered'}
        </button>
      </div>
    </div>
  );
};

/* ==================== 2. 5-QUESTION PRACTICE QUIZ ==================== */
interface PracticeQuizProps {
  questions: QuizQuestion[];
  language: Language;
}

export const PracticeQuiz: React.FC<PracticeQuizProps> = ({ questions, language }) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});

  React.useEffect(() => {
    setAnswers({});
  }, [questions]);

  if (!questions.length) {
    return (
      <div className="p-6 text-center text-sm text-slate-500 bg-[#F7FAF9] rounded-2xl border border-[#E2ECE8]">
        No quiz questions generated for this item yet.
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );
  const allAnswered = answeredCount === questions.length;

  return (
    <div className="space-y-4" dir={language === 'ur' ? 'rtl' : 'ltr'}>
      {/* Score Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl border border-[#E2ECE8] p-3.5">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </span>
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase">Instant Quiz Score</div>
            <div className="text-base font-extrabold text-slate-900">
              {correctCount} / {questions.length}{' '}
              <span className="text-xs font-semibold text-slate-500">
                ({answeredCount} answered)
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setAnswers({})}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-[#F7FAF9] hover:bg-slate-100 border border-[#E2ECE8] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Retake Quiz
        </button>
      </div>

      {/* Completion Banner */}
      {allAnswered && (
        <div className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white p-4 flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <div>
            <div className="text-sm font-extrabold">
              {correctCount >= Math.ceil(questions.length * 0.8)
                ? 'Shabash! Outstanding mastery!'
                : correctCount >= Math.ceil(questions.length * 0.5)
                ? 'Great effort! Review the green explanations below.'
                : 'Good practice! Flip through the flashcards and retry.'}
            </div>
            <div className="text-xs text-emerald-50">
              Final Score: {Math.round((correctCount / questions.length) * 100)}% ({correctCount}/{questions.length})
            </div>
          </div>
        </div>
      )}

      {/* Question Cards */}
      <div className="space-y-3.5">
        {questions.map((q, qIdx) => {
          const picked = answers[q.id];
          const hasPicked = typeof picked === 'number';
          const isCorrect = picked === q.correctIndex;

          return (
            <div
              key={q.id}
              className={`bg-white rounded-3xl border border-[#E2ECE8] p-4 sm:p-5 shadow-2xs ${
                language === 'ur' ? 'font-urdu' : ''
              }`}
            >
              <div className="flex items-start gap-2.5 mb-3">
                <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                  {qIdx + 1}
                </span>
                <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                  {q.question}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {q.options.map((opt, optIdx) => {
                  const isThisPicked = picked === optIdx;
                  const isThisCorrect = optIdx === q.correctIndex;

                  let style =
                    'bg-[#F7FAF9] border-[#E2ECE8] text-slate-800 hover:bg-indigo-50/70 hover:border-indigo-200';
                  if (hasPicked) {
                    if (isThisCorrect) {
                      style = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold';
                    } else if (isThisPicked && !isThisCorrect) {
                      style = 'bg-rose-50 border-rose-400 text-rose-950 font-semibold';
                    } else {
                      style = 'bg-slate-50 border-slate-200 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={hasPicked}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`w-full text-left px-3.5 py-2.5 rounded-2xl border text-xs sm:text-sm flex items-center justify-between gap-2 transition-all ${
                        hasPicked ? 'cursor-default' : 'cursor-pointer'
                      } ${style}`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-white border border-current/25 text-[11px] font-bold flex items-center justify-center shrink-0">
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{opt}</span>
                      </span>

                      {hasPicked && isThisCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      {hasPicked && isThisPicked && !isThisCorrect && (
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {hasPicked && q.explanation && (
                <div
                  className={`mt-3 rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed border ${
                    isCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  <span className="font-extrabold">
                    {isCorrect ? 'Correct! ' : 'Quick Tip: '}
                  </span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== 3. 30-DAY NO-CODE / CAREER ROADMAP ==================== */
interface Roadmap30DaysProps {
  weeks: RoadmapWeek[];
  language: Language;
  initialCompleted?: string[];
  onCompletedChange?: (keys: string[]) => void;
}

export const Roadmap30Days: React.FC<Roadmap30DaysProps> = ({
  weeks,
  language,
  initialCompleted = [],
  onCompletedChange,
}) => {
  const [completed, setCompleted] = useState<string[]>(initialCompleted);

  if (!weeks.length) {
    return (
      <div className="p-6 text-center text-sm text-slate-500 bg-[#F7FAF9] rounded-2xl border border-[#E2ECE8]">
        No roadmap generated for this item yet.
      </div>
    );
  }

  const totalTasks = weeks.reduce((acc, w) => acc + (w.tasks?.length || 0), 0);
  const pct = totalTasks ? Math.round((completed.length / totalTasks) * 100) : 0;

  const toggleTask = (key: string) => {
    const next = completed.includes(key)
      ? completed.filter((k) => k !== key)
      : [...completed, key];
    setCompleted(next);
    onCompletedChange?.(next);
  };

  return (
    <div className="space-y-4" dir={language === 'ur' ? 'rtl' : 'ltr'}>
      <div className="bg-white rounded-2xl border border-[#E2ECE8] p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
            <CalendarDays className="w-5 h-5" />
          </span>
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase">30-Day Progress</div>
            <div className="text-sm font-extrabold text-slate-900">
              {completed.length} / {totalTasks} tasks completed ({pct}%)
            </div>
          </div>
        </div>
        <div className="w-24 sm:w-32 h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 rounded-full transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {weeks.map((week, wIdx) => (
          <div
            key={wIdx}
            className={`bg-white rounded-3xl border border-[#E2ECE8] p-4 shadow-2xs flex flex-col gap-2.5 ${
              language === 'ur' ? 'font-urdu' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200">
                {week.week}
              </span>
              <span className="text-xs font-bold text-emerald-700 truncate">{week.focus}</span>
            </div>

            <div className="text-xs font-semibold text-slate-700 bg-[#ECFDF5] border border-emerald-200 rounded-xl px-3 py-2">
              <span className="font-extrabold text-emerald-800">Milestone: </span>
              {week.milestone}
            </div>

            <div className="space-y-2 mt-1">
              {week.tasks.map((task, tIdx) => {
                const key = `${wIdx}-${tIdx}`;
                const checked = completed.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleTask(key)}
                    className={`w-full text-left flex items-start gap-2.5 p-2 rounded-xl border text-xs transition-all cursor-pointer ${
                      checked
                        ? 'bg-emerald-50/70 border-emerald-200 text-slate-500 line-through'
                        : 'bg-[#F7FAF9] border-[#E2ECE8] text-slate-800 hover:border-indigo-200'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 mt-0.5 border ${
                        checked
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'bg-white border-slate-300'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <span className="leading-relaxed">{task}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ==================== 4. SMART SCANNER & ACTION DELIVERABLES ==================== */
interface ScannerActionViewProps {
  keyFigures: ExtractedFigure[];
  hazards: SafetyHazard[];
  checklist: ChecklistItem[];
  draftLetter?: DraftLetter | null;
  language: Language;
  initialCheckedIds?: string[];
  onCheckedChange?: (ids: string[]) => void;
  onPrintAndSave?: () => void;
}

export const ScannerActionView: React.FC<ScannerActionViewProps> = ({
  keyFigures,
  hazards,
  checklist,
  draftLetter,
  language,
  initialCheckedIds = [],
  onCheckedChange,
  onPrintAndSave,
}) => {
  const copy = UI_COPY[language];
  const [checkedIds, setCheckedIds] = useState<string[]>(initialCheckedIds);
  const [editedLetter, setEditedLetter] = useState(draftLetter?.body || '');
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    setEditedLetter(draftLetter?.body || '');
  }, [draftLetter]);

  const toggleCheck = (id: string) => {
    const next = checkedIds.includes(id)
      ? checkedIds.filter((c) => c !== id)
      : [...checkedIds, id];
    setCheckedIds(next);
    onCheckedChange?.(next);
  };

  const handleCopyLetter = async () => {
    if (!draftLetter) return;
    const full = `To: ${draftLetter.recipient}\nSubject: ${draftLetter.subject}\n\n${editedLetter}`;
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4" dir={language === 'ur' ? 'rtl' : 'ltr'}>
      {/* Extracted Key Figures */}
      {keyFigures.length > 0 && (
        <div className="bg-white rounded-3xl border border-[#E2ECE8] p-4 sm:p-5 print-card">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
            Extracted Key Figures & Specs
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {keyFigures.map((fig, idx) => {
              const badgeStyle =
                fig.flag === 'danger'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : fig.flag === 'warning'
                  ? 'bg-amber-50 border-amber-200 text-amber-950'
                  : 'bg-[#F7FAF9] border-[#E2ECE8] text-slate-900';

              return (
                <div key={idx} className={`rounded-2xl border p-3 ${badgeStyle}`}>
                  <div className="text-[11px] font-semibold opacity-75">{fig.label}</div>
                  <div className="text-sm font-extrabold mt-0.5 break-words">{fig.value}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Safety Hazards & Mistakes Flagged */}
      {hazards.length > 0 && (
        <div className="bg-rose-50/85 rounded-3xl border border-rose-200 p-4 sm:p-5 print-card">
          <div className="flex items-center gap-2 mb-3">
            <ShieldAlert className="w-5 h-5 text-rose-600" />
            <h4 className="text-sm font-extrabold text-rose-950">
              Mistakes & Safety Hazards Flagged ({hazards.length})
            </h4>
          </div>

          <div className="space-y-2.5">
            {hazards.map((h, i) => (
              <div
                key={i}
                className="bg-white/90 rounded-2xl border border-rose-200 p-3.5 flex items-start gap-3"
              >
                <AlertTriangle
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    h.severity === 'high'
                      ? 'text-rose-600'
                      : h.severity === 'medium'
                      ? 'text-amber-600'
                      : 'text-sky-600'
                  }`}
                />
                <div className={`min-w-0 ${language === 'ur' ? 'font-urdu' : ''}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs sm:text-sm font-bold text-slate-900">{h.title}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        h.severity === 'high'
                          ? 'bg-rose-100 text-rose-800'
                          : h.severity === 'medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      {h.severity} risk
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 mt-1 leading-relaxed">{h.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step-by-Step Action Checklist */}
      {checklist.length > 0 && (
        <div className="bg-white rounded-3xl border border-[#E2ECE8] p-4 sm:p-5 print-card">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h4 className="text-sm font-extrabold text-slate-900">
              Step-by-Step Action Checklist
            </h4>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              {checkedIds.length} / {checklist.length} done
            </span>
          </div>

          <div className="space-y-2">
            {checklist.map((item, idx) => {
              const done = checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleCheck(item.id)}
                  className={`w-full text-left flex items-start gap-3 p-3 rounded-2xl border transition-all cursor-pointer ${
                    done
                      ? 'bg-[#ECFDF5] border-emerald-200 text-slate-500'
                      : 'bg-[#F7FAF9] border-[#E2ECE8] text-slate-900 hover:border-emerald-300'
                  } ${language === 'ur' ? 'font-urdu' : ''}`}
                >
                  <span
                    className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border text-[11px] font-bold ${
                      done
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'bg-white border-slate-300 text-slate-500'
                    }`}
                  >
                    {done ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className={`text-xs sm:text-sm font-bold ${done ? 'line-through' : ''}`}>
                      {item.step}
                    </div>
                    {item.tip && (
                      <div className="text-[11px] text-slate-500 mt-0.5">{item.tip}</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Filled-Out Draft Letter / Action Card */}
      {draftLetter && (
        <div className="bg-white rounded-3xl border border-[#E2ECE8] p-4 sm:p-5 shadow-xs print-card">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </span>
              <div>
                <h4 className="text-sm font-extrabold text-slate-900">{draftLetter.title}</h4>
                <p className="text-[11px] text-slate-500">Editable draft — customize bracketed details</p>
              </div>
            </div>

            <div className="flex items-center gap-2 no-print">
              <button
                type="button"
                onClick={handleCopyLetter}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-[#F7FAF9] hover:bg-slate-100 border border-[#E2ECE8] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">{copy.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copy.copyText}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onPrintAndSave?.();
                  window.print();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-[#10B981] hover:bg-[#059669] shadow-2xs cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{copy.printSaveCard}</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F7FAF9] border border-[#E2ECE8] p-3.5 space-y-2 text-xs sm:text-sm">
            <div>
              <span className="font-bold text-slate-500">To: </span>
              <span className="font-semibold text-slate-900">{draftLetter.recipient}</span>
            </div>
            <div>
              <span className="font-bold text-slate-500">Subject: </span>
              <span className="font-bold text-slate-900">{draftLetter.subject}</span>
            </div>
            <textarea
              value={editedLetter}
              onChange={(e) => setEditedLetter(e.target.value)}
              rows={8}
              dir={language === 'ur' ? 'rtl' : 'ltr'}
              className={`w-full mt-2 rounded-xl bg-white border border-[#E2ECE8] focus:border-emerald-400 focus:outline-none p-3 text-xs sm:text-sm text-slate-800 leading-relaxed ${
                language === 'ur' ? 'font-urdu text-right' : ''
              }`}
            />
          </div>
        </div>
      )}
    </div>
  );
};
