'use client';

import { AccentCode } from '@/types/learning';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export type SfxType = 'correct' | 'wrong' | 'combo' | 'victory' | 'click';

export function playSfx(type: SfxType, enabled: boolean, comboCount = 1): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (
    freq: number,
    startOffset: number,
    duration: number,
    wave: OscillatorType = 'sine',
    gainPeak = 0.14
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  switch (type) {
    case 'click':
      playTone(540, 0, 0.05, 'triangle', 0.06);
      break;
    case 'correct':
      playTone(523.25, 0, 0.12, 'triangle', 0.13);
      playTone(659.25, 0.07, 0.16, 'triangle', 0.14);
      break;
    case 'combo': {
      const pitchBoost = Math.min(comboCount, 6) * 45;
      playTone(587.33 + pitchBoost, 0, 0.1, 'triangle', 0.13);
      playTone(783.99 + pitchBoost, 0.06, 0.12, 'triangle', 0.14);
      playTone(1046.5 + pitchBoost, 0.12, 0.2, 'sine', 0.15);
      break;
    }
    case 'wrong':
      playTone(220, 0, 0.14, 'sawtooth', 0.08);
      playTone(175, 0.1, 0.2, 'sawtooth', 0.07);
      break;
    case 'victory':
      playTone(523.25, 0, 0.14, 'triangle', 0.14);
      playTone(659.25, 0.1, 0.14, 'triangle', 0.14);
      playTone(783.99, 0.2, 0.16, 'triangle', 0.15);
      playTone(1046.5, 0.32, 0.38, 'sine', 0.16);
      break;
  }
}

export function speakText(
  text: string,
  accent: AccentCode = 'en-GB',
  rate = 1.0,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = accent;
  utterance.rate = Math.max(0.6, Math.min(1.4, rate));

  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    const preferred =
      voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase() && /google|samantha|daniel|serena|natural/i.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (preferred) {
      utterance.voice = preferred;
    }
  }

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startPronunciationCheck(
  accent: AccentCode,
  onTranscript: (transcript: string) => void,
  onError: (err: string) => void,
  onEnd: () => void
): (() => void) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Rec) {
    onError('Trình duyệt của bạn chưa hỗ trợ nhận diện giọng nói. Hãy dùng Chrome/Edge hoặc chọn chế độ nghe thay thế.');
    onEnd();
    return null;
  }

  const recognition = new Rec();
  recognition.lang = accent;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || '';
    onTranscript(transcript);
  };
  recognition.onerror = (event) => {
    onError(event.error === 'not-allowed' ? 'Vui lòng cấp quyền micro để luyện phát âm.' : `Lỗi nhận diện: ${event.error}`);
  };
  recognition.onend = () => {
    onEnd();
  };

  try {
    recognition.start();
  } catch {
    onError('Không thể khởi động micro lúc này.');
    onEnd();
  }

  return () => {
    try {
      recognition.stop();
    } catch {
      // ignore
    }
  };
}

export function scorePronunciation(spoken: string, target: string): number {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean);

  const targetWords = normalize(target);
  const spokenWords = normalize(spoken);
  if (targetWords.length === 0) return 0;

  let matched = 0;
  const spokenSet = new Set(spokenWords);
  for (const word of targetWords) {
    if (spokenSet.has(word)) matched++;
  }
  return Math.round((matched / targetWords.length) * 100);
}
