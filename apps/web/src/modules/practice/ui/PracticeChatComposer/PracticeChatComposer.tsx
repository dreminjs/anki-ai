import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import micIcon from './icons/mic.svg';
import sendIcon from './icons/send.svg';
import styles from './PracticeChatComposer.module.css';

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export interface PracticeChatComposerProps {
  disabled?: boolean;
  isSending?: boolean;
  autoStartVoice?: boolean;
  onSend: (text: string) => void;
}

export function PracticeChatComposer({
  disabled = false,
  isSending = false,
  autoStartVoice = false,
  onSend,
}: PracticeChatComposerProps) {
  const [draft, setDraft] = useState('');
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const canUseSpeech = Boolean(getSpeechRecognitionCtor());

  const stopListening = () => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setIsListening(false);
  };

  const startListening = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    try {
      const recognition = new Ctor();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setDraft((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
        }
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  useEffect(() => {
    if (autoStartVoice && canUseSpeech) {
      startListening();
    } else {
      textareaRef.current?.focus();
    }
    return () => {
      stopListening();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const wordCount = draft.trim() ? draft.trim().split(/\s+/).length : 0;
  const canSend = !disabled && !isSending && draft.trim().length > 0;

  const handleSubmit = () => {
    if (!canSend) return;
    const text = draft.trim();
    stopListening();
    setDraft('');
    onSend(text);
  };

  return (
    <div className={styles.composerBar}>
      <div className={styles.inner}>
        <div className={styles.metaRow}>
          <span
            className={clsx(
              styles.hint,
              wordCount >= 15 && styles.bonusReached,
            )}
          >
            {wordCount === 0
              ? '15+ слов — бонус к уровню'
              : `${wordCount} сл.${wordCount >= 15 ? ' · бонус!' : ' · ещё ' + (15 - wordCount)}`}
          </span>
        </div>

        <div className={styles.inputRow}>
          <textarea
            ref={textareaRef}
            rows={1}
            lang="en"
            value={draft}
            disabled={disabled || isSending}
            placeholder={
              isListening
                ? 'Слушаю английскую речь…'
                : 'Напиши ответ на английском…'
            }
            className={styles.textarea}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                handleSubmit();
              }
            }}
          />

          {canUseSpeech && (
            <button
              type="button"
              className={clsx(
                styles.iconBtn,
                isListening && styles.iconBtnListening,
              )}
              aria-label={isListening ? 'Остановить запись' : 'Надиктовать ответ'}
              aria-pressed={isListening}
              onClick={() => (isListening ? stopListening() : startListening())}
            >
              <img src={micIcon} alt="" width={18} height={18} aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            className={styles.sendBtn}
            disabled={!canSend}
            aria-label="Отправить ответ"
            onClick={handleSubmit}
          >
            <img src={sendIcon} alt="" width={16} height={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
