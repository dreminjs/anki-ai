const SPEECH_LOCALE_MAP: Record<string, string> = {
  en: 'en-US',
  de: 'de-DE',
  es: 'es-ES',
  fr: 'fr-FR',
  ru: 'ru-RU',
};

let activeOwnerId: string | null = null;

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(ownerId?: string): void {
  if (!isSpeechSupported()) return;
  if (ownerId && activeOwnerId !== ownerId) return;
  activeOwnerId = null;
  window.speechSynthesis.cancel();
}

export function speakText(
  text: string,
  languageCode: string,
  options?: {
    ownerId?: string;
    rate?: number;
    onEnd?: () => void;
    onError?: () => void;
  },
): boolean {
  if (!isSpeechSupported() || !text.trim()) {
    return false;
  }

  window.speechSynthesis.cancel();
  activeOwnerId = options?.ownerId ?? null;

  const utterance = new SpeechSynthesisUtterance(text.trim());
  utterance.lang = SPEECH_LOCALE_MAP[languageCode] ?? languageCode;
  utterance.rate = options?.rate ?? 0.9;
  utterance.onend = () => {
    if (activeOwnerId === options?.ownerId) activeOwnerId = null;
    options?.onEnd?.();
  };
  utterance.onerror = () => {
    if (activeOwnerId === options?.ownerId) activeOwnerId = null;
    options?.onError?.();
  };

  window.speechSynthesis.speak(utterance);
  return true;
}
