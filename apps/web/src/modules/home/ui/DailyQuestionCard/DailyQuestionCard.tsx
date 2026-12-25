import { useState } from 'react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { useDailyQuestionRotator } from '../../hooks/use-daily-question-rotator';
import type { DailyQuestionItem } from '../../models/home.interface';
import { useSubmitDailyAnswerMutation } from '../../mutations/use-submit-daily-answer.mutation';
import { GhostMascot } from '../GhostMascot';
import styles from './DailyQuestionCard.module.css';
import { DailyQuestionHeader } from './DailyQuestionHeader';
import { DailyQuestionTriggerRow } from './DailyQuestionTriggerRow';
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
  const submitAnswerMutation = useSubmitDailyAnswerMutation();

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
      submitAnswerMutation.mutate({
        questionId: currentQuestion.id,
        answer,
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

      <DailyQuestionHeader phase={phase} onRotate={rotateQuestion} />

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

      <DailyQuestionTriggerRow draft={draft} onOpenComposer={openComposer} />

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
