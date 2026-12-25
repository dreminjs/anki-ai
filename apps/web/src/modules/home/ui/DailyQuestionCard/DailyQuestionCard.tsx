import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useDailyQuestionRotator } from '../../hooks/use-daily-question-rotator';
import type { DailyQuestionItem } from '../../models/home.interface';
import { GhostMascot } from '../GhostMascot';
import styles from './DailyQuestionCard.module.css';
import { DailyQuestionHeader } from './DailyQuestionHeader';
import { DailyQuestionTriggerRow } from './DailyQuestionTriggerRow';

export interface DailyQuestionCardProps {
  questions?: DailyQuestionItem[];
  onSubmitAnswer?: (questionId: string, answer: string) => void;
}

export function DailyQuestionCard({ questions }: DailyQuestionCardProps) {
  const { t } = useTranslation('home');
  const navigate = useNavigate();
  const { currentQuestion, phase, rotateQuestion } =
    useDailyQuestionRotator(questions);

  const openChat = (withVoice = false) => {
    void navigate('/practice', {
      state: {
        questionId: currentQuestion.id,
        autoVoice: withVoice,
      },
    });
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

      <DailyQuestionTriggerRow draft="" onOpenComposer={openChat} />
    </section>
  );
}
