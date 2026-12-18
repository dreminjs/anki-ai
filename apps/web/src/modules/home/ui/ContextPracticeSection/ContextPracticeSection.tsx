import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type {
  DailyQuestionItem,
  DailyStoryPreview,
} from '../../models/home.interface';
import { DailyQuestionCard } from '../DailyQuestionCard';
import { DailyStoryCard } from '../DailyStoryCard';
import styles from './ContextPracticeSection.module.css';

export interface ContextPracticeSectionProps {
  questions: DailyQuestionItem[];
  story: DailyStoryPreview;
}

export function ContextPracticeSection({
  questions,
  story,
}: ContextPracticeSectionProps) {
  const { t } = useTranslation('home');
  const headingId = useId();

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.heading}>
        {t('sections.contextPractice')}
      </h2>

      <div className={styles.cards}>
        <DailyQuestionCard questions={questions} />
        <DailyStoryCard story={story} />
      </div>
    </section>
  );
}
