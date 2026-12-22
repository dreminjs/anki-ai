import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { formatAnswerSeconds } from '../../helpers/grade-preview';
import { useStudySessionStore } from '../../store/study-session.store';
import styles from '../../pages/StudyPage.module.css';

export function StudyFeedbackPill() {
  const { t } = useTranslation('study');
  const lastFeedback = useStudySessionStore((s) => s.lastFeedback);

  return (
    <div className={styles.feedbackSlot}>
      {lastFeedback && (
        <span
          key={lastFeedback.id}
          className={clsx(
            styles.feedbackPill,
            lastFeedback.grade === 1 && styles.feedbackAgain,
          )}
        >
          {t(`feedback.grade${lastFeedback.grade}`, {
            sec: formatAnswerSeconds(lastFeedback.answerMs),
          })}
        </span>
      )}
    </div>
  );
}
