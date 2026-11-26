import { Language } from '../types';

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeech(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(
  text: string,
  language: Language,
  onEnd?: () => void
): boolean {
  if (!isSpeechSynthesisSupported() || !text.trim()) {
    onEnd?.();
    return false;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();

  if (language === 'ur') {
    utterance.lang = 'ur-PK';
    const urduVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('ur')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
    if (urduVoice) utterance.voice = urduVoice;
    utterance.rate = 0.92;
  } else {
    utterance.lang = 'en-US';
    const enVoice =
      voices.find((v) => v.lang === 'en-US' && v.name.includes('Natural')) ||
      voices.find((v) => v.lang === 'en-GB') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (enVoice) utterance.voice = enVoice;
    utterance.rate = 0.98;
  }

  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utterance);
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
