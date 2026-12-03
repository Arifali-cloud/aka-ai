import { Language, MultiAgentResult } from '../types';

const URDU_SCRIPT_REGEX = /[\u0600-\u06FF]/;

let activeSpeechSession = 0;
let pendingVoicesListener: (() => void) | null = null;
let pendingStartTimer: ReturnType<typeof setTimeout> | null = null;
// Hold a strong reference to the active utterance so Chromium does not GC it mid-speech and drop onend
let activeUtteranceRef: SpeechSynthesisUtterance | null = null;

export interface SpeakCallbacks {
  onEnd?: () => void;
  onNotice?: (message: string | null) => void;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/**
 * Normalizes text exclusively for speech synthesis so standalone "AKA" and "AKA AI"
 * are spoken as clear letters ("A, K, A" / "A, K, A, A I") instead of slurred as one word,
 * while leaving visible UI text untouched.
 */
export function normalizeTextForSpeech(text: string): string {
  return String(text ?? '')
    .replace(/\*\*|__|`/g, '')
    .replace(/^[#>*•\-]+\s*/gm, '')
    // Standalone "AKA AI" (case-insensitive, space or hyphen, Unicode-safe boundaries)
    .replace(/(?<![A-Za-z0-9])AKA[\s-]+AI(?![A-Za-z0-9])/gi, 'A, K, A, A I')
    // Remaining standalone "AKA" (case-insensitive, never touches words like Pakistan or Makkah)
    .replace(/(?<![A-Za-z0-9])AKA(?![A-Za-z0-9])/gi, 'A, K, A')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits long text into clean, natural chunks (respecting both English and
 * Urdu/Arabic punctuation) so browser speechSynthesis does not cut off early.
 */
export function splitTextIntoSpeechChunks(text: string, maxLen = 175): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  // Split after sentence-ending punctuation (English & Urdu/Arabic)
  const rawSegments = cleaned
    .split(/(?<=[.!?۔؟؛\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];

  const pushOversized = (segment: string) => {
    const subParts = segment
      .split(/(?<=[,،;:])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    let buffer = '';
    for (const part of subParts) {
      if (part.length > maxLen) {
        if (buffer) {
          chunks.push(buffer);
          buffer = '';
        }
        const words = part.split(/\s+/);
        let wordBuf = '';
        for (const word of words) {
          if (!wordBuf) {
            wordBuf = word;
          } else if (wordBuf.length + 1 + word.length <= maxLen) {
            wordBuf += ' ' + word;
          } else {
            chunks.push(wordBuf);
            wordBuf = word;
          }
        }
        if (wordBuf) chunks.push(wordBuf);
      } else if (!buffer) {
        buffer = part;
      } else if (buffer.length + 1 + part.length <= maxLen) {
        buffer += ' ' + part;
      } else {
        chunks.push(buffer);
        buffer = part;
      }
    }
    if (buffer) chunks.push(buffer);
  };

  let current = '';
  for (const seg of rawSegments) {
    if (seg.length > maxLen) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      pushOversized(seg);
    } else if (!current) {
      current = seg;
    } else if (current.length + 1 + seg.length <= maxLen) {
      current += ' ' + seg;
    } else {
      chunks.push(current);
      current = seg;
    }
  }
  if (current) chunks.push(current);

  return chunks;
}

/**
 * Builds the complete spoken text for the currently displayed AI response card,
 * including full translated Urdu content (title, plain summary, breakdown,
 * key takeaways, hazards/checklist, draft letter, and safety note) without truncation.
 */
export function buildResponseSpeechText(result: MultiAgentResult, language: Language): string {
  const isUrdu =
    language === 'ur' ||
    URDU_SCRIPT_REGEX.test(result.agent3.title || '') ||
    URDU_SCRIPT_REGEX.test(result.agent3.simpleSummary || '') ||
    URDU_SCRIPT_REGEX.test(result.agent4.plainLanguageSummary || '');

  const sentenceEnd = isUrdu ? '۔' : '.';
  const sections: string[] = [];

  const pushUnique = (raw?: string) => {
    const clean = (raw || '').trim();
    if (!clean) return;
    const norm = clean.toLowerCase().replace(/\s+/g, ' ');
    const alreadyIncluded = sections.some((existing) => {
      const exNorm = existing.toLowerCase().replace(/\s+/g, ' ');
      return exNorm === norm || exNorm.includes(norm);
    });
    if (!alreadyIncluded) {
      sections.push(clean);
    }
  };

  pushUnique(result.agent3.title);
  pushUnique(result.agent4.plainLanguageSummary);
  pushUnique(result.agent3.simpleSummary);

  if (result.agent3.keyTakeaways?.length) {
    for (const point of result.agent3.keyTakeaways) {
      pushUnique(point);
    }
  }

  if (result.agent3.safetyHazards?.length) {
    for (const h of result.agent3.safetyHazards) {
      pushUnique(`${h.title}: ${h.detail}`);
    }
  }

  if (result.agent3.actionChecklist?.length) {
    for (const item of result.agent3.actionChecklist) {
      pushUnique(item.tip ? `${item.step}${sentenceEnd} ${item.tip}` : item.step);
    }
  }

  if (result.agent3.draftLetter?.body) {
    pushUnique(result.agent3.draftLetter.subject);
    pushUnique(result.agent3.draftLetter.body);
  }

  if (result.agent4.safetyNote) {
    pushUnique(result.agent4.safetyNote);
  }

  if (sections.length === 0 && result.agent4.voiceReadyScript) {
    pushUnique(result.agent4.voiceReadyScript);
  }

  return sections
    .map((s) => (/[.!?۔؟]$/.test(s) ? s : `${s}${sentenceEnd}`))
    .join(' ');
}

type VoiceMatchTier = 'native' | 'related-fallback' | 'default-fallback';

interface VoiceSelection {
  voice?: SpeechSynthesisVoice;
  lang: string;
  rate: number;
  tier: VoiceMatchTier;
}

function selectVoice(voices: SpeechSynthesisVoice[], preferUrdu: boolean): VoiceSelection {
  if (preferUrdu) {
    const nativeUrdu =
      voices.find((v) => v.lang.toLowerCase() === 'ur-pk') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ur')) ||
      voices.find((v) => v.name.toLowerCase().includes('urdu'));

    if (nativeUrdu) {
      return {
        voice: nativeUrdu,
        lang: nativeUrdu.lang || 'ur-PK',
        rate: 0.92,
        tier: 'native',
      };
    }

    // Arabic-script voices read Perso-Arabic letters better than English voices when no Urdu voice exists
    const relatedVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('ar')) ||
      voices.find((v) => v.lang.toLowerCase() === 'hi-in') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi'));

    if (relatedVoice) {
      return {
        voice: relatedVoice,
        lang: relatedVoice.lang,
        rate: 0.92,
        tier: 'related-fallback',
      };
    }

    const defaultVoice =
      voices.find((v) => v.default) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
      voices[0];

    return {
      voice: defaultVoice,
      lang: 'ur-PK',
      rate: 0.92,
      tier: 'default-fallback',
    };
  }

  const enVoice =
    voices.find((v) => v.lang === 'en-US' && v.name.includes('Natural')) ||
    voices.find((v) => v.lang.toLowerCase() === 'en-pk') ||
    voices.find((v) => v.lang === 'en-GB') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    voices.find((v) => v.default);

  return {
    voice: enVoice,
    lang: enVoice?.lang || 'en-US',
    rate: 0.98,
    tier: enVoice ? 'native' : 'default-fallback',
  };
}

export function stopSpeech(): void {
  activeSpeechSession += 1;
  activeUtteranceRef = null;
  if (pendingStartTimer !== null) {
    clearTimeout(pendingStartTimer);
    pendingStartTimer = null;
  }
  if (isSpeechSynthesisSupported()) {
    if (pendingVoicesListener) {
      window.speechSynthesis.removeEventListener?.('voiceschanged', pendingVoicesListener);
      pendingVoicesListener = null;
    }
    window.speechSynthesis.cancel();
  }
}

export function speakText(
  text: string,
  language: Language,
  callbacks?: SpeakCallbacks | (() => void)
): boolean {
  const { onEnd, onNotice }: SpeakCallbacks =
    typeof callbacks === 'function' ? { onEnd: callbacks } : callbacks || {};

  if (!isSpeechSynthesisSupported()) {
    onNotice?.('Read Aloud is not supported in this browser. Try Chrome or Edge.');
    onEnd?.();
    return false;
  }

  if (!text.trim()) {
    onNotice?.('Nothing to read aloud for this card yet.');
    onEnd?.();
    return false;
  }

  stopSpeech();
  const sessionId = activeSpeechSession;

  const normalized = normalizeTextForSpeech(text);
  const preferUrdu = language === 'ur' || URDU_SCRIPT_REGEX.test(normalized);
  const chunks = splitTextIntoSpeechChunks(normalized, preferUrdu ? 140 : 180);

  if (chunks.length === 0) {
    onEnd?.();
    return false;
  }

  onNotice?.(null);

  const finishSession = () => {
    if (sessionId !== activeSpeechSession) return;
    activeSpeechSession += 1;
    activeUtteranceRef = null;
    onEnd?.();
  };

  let noticeEmitted = false;

  const speakChunkAt = (index: number, fallbackWithoutVoice = false) => {
    if (sessionId !== activeSpeechSession) return;
    if (index >= chunks.length) {
      finishSession();
      return;
    }

    const voices = window.speechSynthesis.getVoices();
    const selection = selectVoice(voices, preferUrdu);

    // Emit clear, helpful notice if Urdu playback has no native Urdu voice installed
    if (preferUrdu && !noticeEmitted && voices.length > 0) {
      noticeEmitted = true;
      if (selection.tier === 'related-fallback' && selection.voice) {
        onNotice?.(
          `No Urdu (ur-PK) voice is installed on this device — playing with fallback voice (${selection.voice.name}). Install an Urdu voice in system Speech settings for native pronunciation.`
        );
      } else if (selection.tier === 'default-fallback') {
        onNotice?.(
          'No Urdu (ur-PK) speech voice is installed on this device/browser, so Urdu script may sound silent or partial. Switch to Roman Urdu or English for voice playback, or install Urdu in system Speech settings.'
        );
      }
    }

    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    activeUtteranceRef = utterance;
    utterance.lang = selection.lang;
    utterance.rate = selection.rate;
    if (!fallbackWithoutVoice && selection.voice) {
      utterance.voice = selection.voice;
    }

    utterance.onend = () => {
      if (sessionId !== activeSpeechSession) return;
      speakChunkAt(index + 1, fallbackWithoutVoice);
    };

    utterance.onerror = (ev) => {
      if (sessionId !== activeSpeechSession) return;
      const errCode = (ev as SpeechSynthesisErrorEvent | undefined)?.error;
      if (errCode === 'canceled' || errCode === 'interrupted') {
        return;
      }
      if (!fallbackWithoutVoice && selection.voice) {
        if (!noticeEmitted) {
          noticeEmitted = true;
          onNotice?.('Primary speech voice was unavailable — switched to browser default voice.');
        }
        speakChunkAt(index, true);
        return;
      }
      if (index + 1 < chunks.length) {
        speakChunkAt(index + 1, true);
      } else {
        if (!noticeEmitted) {
          noticeEmitted = true;
          onNotice?.(`Voice playback could not complete (${errCode || 'audio unavailable'}).`);
        }
        finishSession();
      }
    };

    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.speak(utterance);
  };

  const beginPlayback = () => {
    if (sessionId !== activeSpeechSession) return;
    // Brief delay after cancel() avoids Chromium swallowing the first utterance
    pendingStartTimer = setTimeout(() => {
      pendingStartTimer = null;
      speakChunkAt(0);
    }, 45);
  };

  const initialVoices = window.speechSynthesis.getVoices();
  if (initialVoices.length === 0 && typeof window.speechSynthesis.addEventListener === 'function') {
    let launched = false;
    const launch = () => {
      if (launched || sessionId !== activeSpeechSession) return;
      launched = true;
      if (pendingVoicesListener) {
        window.speechSynthesis.removeEventListener('voiceschanged', pendingVoicesListener);
        pendingVoicesListener = null;
      }
      beginPlayback();
    };
    pendingVoicesListener = launch;
    window.speechSynthesis.addEventListener('voiceschanged', launch);
    pendingStartTimer = setTimeout(launch, 280);
  } else {
    beginPlayback();
  }

  return true;
}

interface BrowserSpeechRecognitionEvent {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
      isFinal: boolean;
    };
    length: number;
  };
}

export interface SpeechRecognitionHandle {
  stop: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startVoiceRecognition(
  language: Language,
  onTranscript: (text: string) => void,
  onEnd: () => void,
  onError: (message: string) => void
): SpeechRecognitionHandle | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, new () => {
    lang: string;
    interimResults: boolean;
    continuous: boolean;
    onresult: ((e: BrowserSpeechRecognitionEvent) => void) | null;
    onerror: ((e: { error: string }) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
  }>;

  const RecognitionCtor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!RecognitionCtor) {
    onError('Voice input is not supported in this browser. Try Chrome or Edge, or type your prompt.');
    return null;
  }

  const recognition = new RecognitionCtor();
  recognition.lang = language === 'ur' ? 'ur-PK' : 'en-PK';
  recognition.interimResults = true;
  recognition.continuous = false;

  recognition.onresult = (event) => {
    let combined = '';
    for (let i = 0; i < event.results.length; i++) {
      combined += event.results[i][0].transcript;
    }
    onTranscript(combined.trim());
  };

  recognition.onerror = (event) => {
    if (event.error === 'not-allowed') {
      onError('Microphone permission was denied. Please allow mic access or type your prompt.');
    } else if (event.error !== 'aborted') {
      onError(`Voice capture paused (${event.error}). Try speaking again or type your prompt.`);
    }
    onEnd();
  };

  recognition.onend = () => {
    onEnd();
  };

  try {
    recognition.start();
    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {
          // ignore
        }
      },
    };
  } catch {
    onError('Could not start microphone right now. Please try again.');
    onEnd();
    return null;
  }
}
