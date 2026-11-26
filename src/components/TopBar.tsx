import React, { useState } from 'react';
import { GraduationCap, Wrench, Globe, KeyRound, X, Check, ExternalLink } from 'lucide-react';
import { Language, Track } from '../types';
import { UI_COPY } from '../i18n';
import { MascotAvatar } from './MascotAvatar';
import {
  clearCustomApiKey,
  getActiveApiKey,
  getStoredCustomApiKey,
  saveCustomApiKey,
} from '../services/geminiAgent';

interface TopBarProps {
  track: Track;
  language: Language;
  onTrackChange: (track: Track) => void;
  onLanguageChange: (lang: Language) => void;
  apiKeyModalOpen: boolean;
  onApiKeyModalChange: (open: boolean) => void;
  onApiKeyUpdated?: (msg: string) => void;
}

const LANG_OPTIONS: { id: Language; label: string }[] = [
  { id: 'en', label: 'EN' },
  { id: 'ur', label: 'اردو' },
  { id: 'roman_ur', label: 'Roman UR' },
];

export const TopBar: React.FC<TopBarProps> = ({
  track,
  language,
  onTrackChange,
  onLanguageChange,
  apiKeyModalOpen,
  onApiKeyModalChange,
  onApiKeyUpdated,
}) => {
  const copy = UI_COPY[language];
  const [draftKey, setDraftKey] = useState(() => getStoredCustomApiKey());
  const [hasCustomKey, setHasCustomKey] = useState(() => Boolean(getStoredCustomApiKey()));

  const openModal = () => {
    setDraftKey(getStoredCustomApiKey());
    onApiKeyModalChange(true);
  };

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    saveCustomApiKey(draftKey);
    const active = Boolean(draftKey.trim());
    setHasCustomKey(active);
    onApiKeyModalChange(false);
    onApiKeyUpdated?.(
      active ? 'Custom Gemini API key saved locally!' : 'Switched back to default app key'
    );
  };

  const handleClearKey = () => {
    clearCustomApiKey();
    setDraftKey('');
    setHasCustomKey(false);
    onApiKeyModalChange(false);
    onApiKeyUpdated?.('Cleared custom key — using default .env key');
  };

  const activeInfo = getActiveApiKey();

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#F7FAF9]/92 backdrop-blur-md border-b border-[#E2ECE8] no-print">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col gap-2.5">
          {/* Row 1: Brand + API Key Button + Language Switcher */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <MascotAvatar size="sm" pulsing />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900">
                    {copy.appName}
                  </span>
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    4-Agent Hub
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                  {copy.tagline}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Small API Key Button */}
              <button
                type="button"
                onClick={openModal}
                title="Optional: Save your own free Google AI Studio API key"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                  hasCustomKey
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-white text-slate-600 border-[#E2ECE8] hover:border-emerald-300 hover:text-emerald-800'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden xs:inline sm:inline">API Key</span>
                {hasCustomKey && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
                )}
              </button>

              {/* Language Switcher */}
              <div
                className="inline-flex items-center bg-white border border-[#E2ECE8] rounded-full p-0.5 sm:p-1 shadow-2xs shrink-0"
                role="group"
                aria-label="Language switcher"
              >
                <Globe className="w-3.5 h-3.5 text-slate-400 mx-1.5 hidden sm:block" />
                {LANG_OPTIONS.map((opt) => {
                  const active = language === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onLanguageChange(opt.id)}
                      className={`px-2 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-emerald-500 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      } ${opt.id === 'ur' ? 'font-urdu leading-tight py-0.5' : ''}`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 2: Track Switcher */}
          <div
            className="grid grid-cols-2 gap-2 bg-white p-1.5 rounded-2xl border border-[#E2ECE8] shadow-2xs"
            role="tablist"
            aria-label="Track switcher"
          >
            <button
              type="button"
              role="tab"
              aria-selected={track === 'academy'}
              onClick={() => onTrackChange('academy')}
              className={`flex items-center justify-center sm:justify-start gap-2.5 px-3 py-2 rounded-xl text-left transition-all cursor-pointer ${
                track === 'academy'
                  ? 'bg-indigo-50 text-indigo-950 border border-indigo-200 shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <span
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  track === 'academy'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold leading-tight truncate">
                  {copy.academyLabel}
                </div>
                <div className="text-[11px] text-slate-500 truncate hidden xs:block sm:block">
                  {copy.academySub}
                </div>
              </div>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={track === 'nextgen'}
              onClick={() => onTrackChange('nextgen')}
              className={`flex items-center justify-center sm:justify-start gap-2.5 px-3 py-2 rounded-xl text-left transition-all cursor-pointer ${
                track === 'nextgen'
                  ? 'bg-rose-50 text-rose-950 border border-rose-200 shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <span
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  track === 'nextgen'
                    ? 'bg-rose-500 text-white'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Wrench className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold leading-tight truncate">
                  {copy.nextgenLabel}
                </div>
                <div className="text-[11px] text-slate-500 truncate hidden xs:block sm:block">
                  {copy.nextgenSub}
                </div>
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Optional Visitor API Key Modal */}
      {apiKeyModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-xs flex items-center justify-center p-4 no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="api-key-modal-title"
        >
          <div className="w-full max-w-md bg-white rounded-3xl border border-[#E2ECE8] p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <KeyRound className="w-5 h-5" />
                </span>
                <div>
                  <h2 id="api-key-modal-title" className="text-base font-extrabold text-slate-900">
                    Gemini API Key Settings
                  </h2>
                  <p className="text-xs text-slate-500">
                    Active source:{' '}
                    <span className="font-bold text-emerald-700">
                      {activeInfo.source === 'custom'
                        ? 'Your Custom Key (localStorage)'
                        : activeInfo.source === 'env'
                        ? 'Built-in App Key (.env)'
                        : 'Not configured'}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onApiKeyModalChange(false)}
                aria-label="Close API key settings"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              AKA AI works out of the box with its built-in key. If you prefer using your own free
              Google AI Studio quota, paste your key below — it stays only in your browser’s{' '}
              <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-[11px]">
                localStorage (aka_custom_gemini_key)
              </code>
              .
            </p>

            <form onSubmit={handleSaveKey} className="space-y-3">
              <div>
                <label
                  htmlFor="custom-gemini-key-input"
                  className="block text-xs font-bold text-slate-700 mb-1.5"
                >
                  Custom Google AI Studio API Key (Optional)
                </label>
                <input
                  id="custom-gemini-key-input"
                  type="password"
                  value={draftKey}
                  onChange={(e) => setDraftKey(e.target.value)}
                  placeholder="AIza... or AQ...."
                  autoComplete="off"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7FAF9] border border-[#E2ECE8] focus:border-emerald-400 focus:bg-white focus:outline-none text-sm text-slate-900 font-mono"
                />
              </div>

              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800"
              >
                Get a free API key at Google AI Studio
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                {hasCustomKey && (
                  <button
                    type="button"
                    onClick={handleClearKey}
                    className="px-3.5 py-2 rounded-2xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 cursor-pointer me-auto"
                  >
                    Use Default Key
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onApiKeyModalChange(false)}
                  className="px-4 py-2 rounded-2xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold text-white bg-[#10B981] hover:bg-[#059669] shadow-2xs cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  Save Key
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
