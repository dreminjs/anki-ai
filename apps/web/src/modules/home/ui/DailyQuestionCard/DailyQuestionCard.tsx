import { useState } from 'react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import type {
  DailyQuestionItem,
  MascotAnimationPhase,
} from '../../models/home.interface';
import { GhostMascot } from '../GhostMascot';
import styles from './DailyQuestionCard.module.css';
import { QuestionComposerDialog } from './QuestionComposerDialog';

export interface DailyQuestionCardProps {
  questionItem: DailyQuestionItem;
  mascotPhase: MascotAnimationPhase;
  onRotateQuestion: () => void;
  onSubmitAnswer?: (questionId: string, answer: string) => void;
}

export function DailyQuestionCard({
  questionItem,
  mascotPhase,
  onRotateQuestion,
  onSubmitAnswer,
}: DailyQuestionCardProps) {
  const { t } = useTranslation('home');
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [autoVoice, setAutoVoice] = useState(false);
  const [draft, setDraft] = useState('');

  const openComposer = (withVoice = false) => {
    setAutoVoice(withVoice);
    setIsComposerOpen(true);
  };

  const handleAnswerSubmit = (answer: string) => {
    onSubmitAnswer?.(questionItem.id, answer);
    setDraft('');
    setIsComposerOpen(false);
  };

  return (
    <section className={styles.card} aria-label={t('question.badge')}>
      <GhostMascot
        phase={mascotPhase}
        size={76}
        className={styles.floatingMascot}
      />

      <div className={styles.topRow}>
        <span className={styles.badge}>{t('question.badge')}</span>

        <button
          type="button"
          className={styles.rotateButton}
          aria-label={t('question.nextAriaLabel')}
          onClick={onRotateQuestion}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className={clsx(
              styles.refreshIcon,
              mascotPhase !== 'idle' && styles.refreshIconSpin,
            )}
          >
            <path
              d="M13.25 8A5.25 5.25 0 1 1 11.7 4.28M13.25 2.75V5.75H10.25"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {t('question.nextButton')}
        </button>
      </div>

      <p
        className={clsx(
          styles.questionText,
          mascotPhase === 'erasing' && styles.questionErasing,
          mascotPhase === 'writing' && styles.questionWriting,
        )}
        lang="en"
      >
        {questionItem.question}
      </p>

      <div className={styles.composerTriggerRow}>
        <button
          type="button"
          className={styles.inputTrigger}
          onClick={() => openComposer(false)}
        >
          <span
            className={clsx(
              styles.inputTriggerText,
              draft.trim() && styles.inputTriggerDraft,
            )}
          >
            {draft.trim() || t('question.inputPlaceholder')}
          </span>
        </button>

        <button
          type="button"
          className={styles.micButton}
          aria-label={t('question.voiceAriaLabel')}
          onClick={() => openComposer(true)}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="7"
              y="2.5"
              width="6"
              height="9.5"
              rx="3"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path
              d="M4.75 9.5C4.75 12.4 7.1 14.75 10 14.75C12.9 14.75 15.25 12.4 15.25 9.5M10 14.75V17.5M7.5 17.5H12.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      <QuestionComposerDialog
        isOpen={isComposerOpen}
        question={questionItem.question}
        initialDraft={draft}
        autoStartVoice={autoVoice}
        onDraftChange={setDraft}
        onSubmitAnswer={handleAnswerSubmit}
        onClose={() => setIsComposerOpen(false)}
      />
    </section>
  );
}
