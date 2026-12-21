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
  story: DailyStoryPreview | null;
}

export function ContextPracticeSection({
  questions,
  story,
}: ContextPracticeSectionProps) {
  const { t } = useTranslation('home');

  if (questions.length === 0 && !story) {
    return null;
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>{t('sections.contextPractice')}</h2>

      <div className={styles.cards}>
        {questions.length > 0 && <DailyQuestionCard questions={questions} />}
        {story && <DailyStoryCard story={story} />}
      </div>
    </section>
  );
}
