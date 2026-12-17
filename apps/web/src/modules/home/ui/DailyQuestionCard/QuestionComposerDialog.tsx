import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GhostMascot } from '../GhostMascot';
import styles from './DailyQuestionCard.module.css';

export interface QuestionComposerDialogProps {
  isOpen: boolean;
  question: string;
  initialDraft: string;
  autoStartVoice?: boolean;
  onDraftChange: (value: string) => void;
  onSubmitAnswer: (answer: string) => void;
  onClose: () => void;
}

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

export function QuestionComposerDialog({
  isOpen,
  question,
  initialDraft,
  autoStartVoice = false,
  onDraftChange,
  onSubmitAnswer,
  onClose,
}: QuestionComposerDialogProps) {
  const { t } = useTranslation('home');
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const textareaId = useId();

  const [hasValidationError, setHasValidationError] = useState(false);
  const [isListening, setIsListening] = useState(false);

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
          const next = initialDraft.trim()
            ? `${initialDraft.trim()} ${transcript}`
            : transcript;
          onDraftChange(next);
          setHasValidationError(false);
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
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      window.requestAnimationFrame(() => {
        textareaRef.current?.focus();
      });
      if (autoStartVoice && canUseSpeech) {
        startListening();
      }
    } else if (dialog.open) {
      stopListening();
      dialog.close();
    }

    return () => {
      stopListening();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const wordCount = initialDraft.trim()
    ? initialDraft.trim().split(/\s+/).length
    : 0;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = initialDraft.trim();
    if (!trimmed) {
      setHasValidationError(true);
      textareaRef.current?.focus();
      return;
    }
    setHasValidationError(false);
    stopListening();
    onSubmitAnswer(trimmed);
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={`${textareaId}-heading`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <form className={styles.sheetBody} onSubmit={handleSubmit} noValidate>
        <div className={styles.sheetHandle} aria-hidden="true" />

        <div className={styles.sheetTopBar}>
          <div className={styles.sheetTitleGroup}>
            <GhostMascot size={46} phase={isListening ? 'writing' : 'idle'} />
            <div>
              <span className={styles.badge}>{t('question.badge')}</span>
              <h2 id={`${textareaId}-heading`} className={styles.sheetTitle}>
                {t('question.composerTitle')}
              </h2>
            </div>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            aria-label={t('question.composerCloseAria')}
            onClick={onClose}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 5L15 15M15 5L5 15"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <p className={styles.sheetQuestion} lang="en">
          {question}
        </p>

        <div className={styles.fieldGroup}>
          <div className={styles.labelRow}>
            <label htmlFor={textareaId} className={styles.fieldLabel}>
              {t('question.composerLabel')}
            </label>
            <span className={styles.wordCounter}>
              {t('question.wordsCounter', { count: wordCount })}
            </span>
          </div>

          <textarea
            ref={textareaRef}
            id={textareaId}
            rows={5}
            lang="en"
            value={initialDraft}
            aria-invalid={hasValidationError}
            placeholder={t('question.composerPlaceholder')}
            className={styles.textarea}
            onChange={(event) => {
              onDraftChange(event.target.value);
              if (hasValidationError && event.target.value.trim()) {
                setHasValidationError(false);
              }
            }}
          />

          <p className={styles.sheetHint}>{t('question.composerHint')}</p>
        </div>

        <div className={styles.sheetActions}>
          {canUseSpeech && (
            <button
              type="button"
              className={styles.voiceSheetButton}
              aria-pressed={isListening}
              onClick={() => (isListening ? stopListening() : startListening())}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="7"
                  y="2.5"
                  width="6"
                  height="10"
                  rx="3"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <path
                  d="M4.5 9.5C4.5 12.54 6.96 15 10 15C13.04 15 15.5 12.54 15.5 9.5M10 15V17.5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
              {isListening
                ? t('question.composerVoiceListening')
                : t('question.composerVoiceStart')}
            </button>
          )}

          <button type="submit" className={styles.submitAnswerButton}>
            {t('question.composerSubmit')}
          </button>
        </div>
      </form>
    </dialog>
  );
}
