import { useTranslation } from 'react-i18next';
import { useHomeContextQuery } from '../../queries/use-home-context.query';
import { DailyQuestionCard } from '../DailyQuestionCard';
import { DailyStoryCard } from '../DailyStoryCard';
import { ContextPracticeSkeleton } from './ContextPracticeSkeleton';
import styles from './ContextPracticeSection.module.css';

export function ContextPracticeSection() {
  const { t } = useTranslation('home');
  const { data, isPending } = useHomeContextQuery();

  const questions = data?.initialQuestions ?? [];
  const story = data?.dailyStory ?? null;

  if (!isPending && questions.length === 0 && !story) {
    return null;
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>{t('sections.contextPractice')}</h2>

      <div className={styles.cards}>
        {isPending ? (
          <ContextPracticeSkeleton />
        ) : (
          <>
            {questions.length > 0 && <DailyQuestionCard questions={questions} />}
            {story && <DailyStoryCard story={story} />}
          </>
        )}
      </div>
    </section>
  );
}
