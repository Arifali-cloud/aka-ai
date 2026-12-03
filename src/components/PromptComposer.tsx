import React, { useRef, useState } from 'react';
import {
  Camera,
  Loader2,
  Mic,
  MicOff,
  SendHorizontal,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import { Language, UploadedImage } from '../types';
import { UI_COPY } from '../i18n';
import { SpeechRecognitionHandle, startVoiceRecognition } from '../utils/speech';

interface PromptComposerProps {
  value: string;
  onChange: (val: string) => void;
  image: UploadedImage | undefined;
  onImageChange: (img: UploadedImage | undefined) => void;
  onSubmit: () => void;
  isLoading: boolean;
  language: Language;
  placeholder: string;
  submitLabel?: string;
  accentHint?: string;
  autoClearOnRun?: boolean;
  onAutoClearChange?: (enabled: boolean) => void;
}

export const PromptComposer: React.FC<PromptComposerProps> = ({
  value,
  onChange,
  image,
  onImageChange,
  onSubmit,
  isLoading,
  language,
  placeholder,
  submitLabel,
  accentHint,
  autoClearOnRun = false,
  onAutoClearChange,
}) => {
  const copy = UI_COPY[language];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionHandle | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState<string | null>(null);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      onImageChange({
        dataUrl,
        base64,
        mimeType: file.type || 'image/jpeg',
        name: file.name,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const toggleVoice = () => {
    setVoiceMessage(null);
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const baseText = value.trim();
    const handle = startVoiceRecognition(
      language,
      (transcript) => {
        onChange(baseText ? `${baseText} ${transcript}` : transcript);
      },
      () => {
        setIsListening(false);
      },
      (errMsg) => {
        setVoiceMessage(errMsg);
        setIsListening(false);
      }
    );

    if (handle) {
      recognitionRef.current = handle;
      setIsListening(true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      if (!isLoading && (value.trim() || image)) {
        onSubmit();
      }
    }
  };

  const canSubmit = !isLoading && (Boolean(value.trim()) || Boolean(image));

  return (
    <div className="bg-white rounded-3xl border border-[#E2ECE8] p-4 sm:p-5 shadow-xs">
      {accentHint && (
        <div className="text-xs font-semibold text-emerald-700 mb-2 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          {accentHint}
        </div>
      )}

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        rows={3}
        placeholder={placeholder}
        dir={language === 'ur' ? 'rtl' : 'ltr'}
        className={`w-full resize-none rounded-2xl bg-[#F7FAF9] border border-[#E2ECE8] focus:border-emerald-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-100 p-3.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 transition-all ${
          language === 'ur' ? 'font-urdu text-right' : ''
        }`}
      />

      {/* Compact Clear & Auto-clear Controls */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        {onAutoClearChange ? (
          <button
            type="button"
            role="switch"
            aria-checked={autoClearOnRun}
            onClick={() => onAutoClearChange(!autoClearOnRun)}
            className="inline-flex items-center gap-2 text-[11px] font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer select-none"
          >
            <span
              className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                autoClearOnRun ? 'bg-[#10B981]' : 'bg-slate-200'
              }`}
            >
              <span
                className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-xs transition-transform ${
                  autoClearOnRun ? 'translate-x-3.5' : 'translate-x-0.5'
                }`}
              />
            </span>
            <span>Auto-clear on run</span>
          </button>
        ) : (
          <span />
        )}

        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear prompt text"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-slate-600 hover:text-rose-700 bg-[#F7FAF9] hover:bg-rose-50 border border-[#E2ECE8] hover:border-rose-200 transition-colors cursor-pointer"
          >
            <X className="w-3 h-3" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Uploaded Image Preview */}
      {image && (
        <div className="mt-3 flex items-center gap-3 p-2.5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
          <img
            src={image.dataUrl}
            alt={image.name}
            className="w-14 h-14 rounded-xl object-cover border border-emerald-200 shrink-0 bg-white"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <ImageIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{image.name}</span>
            </div>
            <p className="text-[11px] text-emerald-700 mt-0.5">
              Ready for Agent 2 (Vision & Context Reader)
            </p>
          </div>
          <button
            type="button"
            onClick={() => onImageChange(undefined)}
            aria-label="Remove uploaded image"
            className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {voiceMessage && (
        <p className="mt-2 text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
          {voiceMessage}
        </p>
      )}

      {/* Action Controls */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFilePick}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-700 bg-[#F7FAF9] hover:bg-emerald-50 hover:text-emerald-800 border border-[#E2ECE8] hover:border-emerald-200 transition-all cursor-pointer"
          >
            <Camera className="w-4 h-4 text-emerald-600" />
            <span>{copy.uploadPhoto}</span>
          </button>

          <button
            type="button"
            onClick={toggleVoice}
            className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
              isListening
                ? 'bg-rose-500 text-white border-rose-500 shadow-sm animate-pulse'
                : 'text-slate-700 bg-[#F7FAF9] hover:bg-indigo-50 hover:text-indigo-800 border-[#E2ECE8] hover:border-indigo-200'
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="w-4 h-4" />
                <span>{copy.listening}</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 text-indigo-600" />
                <span>{copy.voiceInput}</span>
              </>
            )}
          </button>
        </div>

        <button
          type="button"
          disabled={!canSubmit}
          onClick={onSubmit}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold text-white bg-[#10B981] hover:bg-[#059669] disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow transition-all cursor-pointer w-full sm:w-auto"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{copy.runningPipeline}</span>
            </>
          ) : (
            <>
              <span>{submitLabel || copy.runPipeline}</span>
              <SendHorizontal className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
