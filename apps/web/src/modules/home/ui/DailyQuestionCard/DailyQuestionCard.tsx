import { useState } from 'react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { apiClient } from '../../../infra/api';
import { notify } from '../../../notifications';
import { useDailyQuestionRotator } from '../../hooks/use-daily-question-rotator';
import type { DailyQuestionItem } from '../../models/home.interface';
import { GhostMascot } from '../GhostMascot';
import styles from './DailyQuestionCard.module.css';
import { QuestionComposerDialog } from './QuestionComposerDialog';

export interface DailyQuestionCardProps {
  questions?: DailyQuestionItem[];
  onSubmitAnswer?: (questionId: string, answer: string) => void;
}

export function DailyQuestionCard({
  questions,
  onSubmitAnswer,
}: DailyQuestionCardProps) {
  const { t } = useTranslation('home');
  const { currentQuestion, phase, rotateQuestion } =
    useDailyQuestionRotator(questions);

  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [autoVoice, setAutoVoice] = useState(false);
  const [draft, setDraft] = useState('');

  const openComposer = (withVoice = false) => {
    setAutoVoice(withVoice);
    setIsComposerOpen(true);
  };

  const handleAnswerSubmit = (answer: string) => {
    if (onSubmitAnswer) {
      onSubmitAnswer(currentQuestion.id, answer);
    } else {
      void apiClient
        .post('/questions/answer', {
          questionId: currentQuestion.id,
          answer,
        })
        .then(() => {
          notify.success(t('question.composerSubmittedToast'));
        })
        .catch(() => {
          notify.error('Не удалось отправить ответ');
        });
    }
    setDraft('');
    setIsComposerOpen(false);
  };

  return (
    <section className={styles.card} aria-label={t('question.badge')}>
      <GhostMascot
        phase={phase}
        size={64}
        className={styles.floatingMascot}
      />

      <div className={styles.topRow}>
        <span className={styles.eyebrowLeft}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className={styles.eyebrowIcon}
          >
            <path
              d="M12.6 2.6C10.1 2.9 7.2 4.6 5.4 7.4L3.2 12.8L8.6 10.6C11.4 8.8 13.1 5.9 13.4 3.4C13.45 2.95 13.05 2.55 12.6 2.6Z"
              stroke="currentColor"
              strokeWidth="1.45"
              strokeLinejoin="round"
            />
            <path
              d="M2.5 13.5L7.6 8.4"
              stroke="currentColor"
              strokeWidth="1.45"
              strokeLinecap="round"
            />
          </svg>
          <span className={styles.badge}>{t('question.badge')}</span>
        </span>

        <button
          type="button"
          className={styles.rotateButton}
          aria-label={t('question.nextAriaLabel')}
          onClick={rotateQuestion}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className={clsx(
              styles.refreshIcon,
              phase !== 'idle' && styles.refreshIconSpin,
            )}
          >
            <path
              d="M13.25 8A5.25 5.25 0 1 1 11.7 4.28M13.25 2.75V5.75H10.25"
              stroke="currentColor"
              strokeWidth="1.55"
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
          phase === 'erasing' && styles.questionErasing,
          phase === 'writing' && styles.questionWriting,
        )}
        lang="en"
      >
        {currentQuestion.question}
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
        question={currentQuestion.question}
        initialDraft={draft}
        autoStartVoice={autoVoice}
        onDraftChange={setDraft}
        onSubmitAnswer={handleAnswerSubmit}
        onClose={() => setIsComposerOpen(false)}
      />
    </section>
  );
}
