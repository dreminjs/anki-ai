import { useHomeOverviewQuery } from '../queries/use-home-overview.query';
import {
  ContextPracticeSection,
  HomeHeader,
  LevelProgressCard,
  TodayWordsCard,
} from '../ui';
import styles from './HomePage.module.css';

export function HomePage() {
  const { data, isPending } = useHomeOverviewQuery();

  return (
    <div className={styles.page}>
      <HomeHeader
        userInitial={data?.userInitial ?? '•'}
        userName={data?.userName ?? ''}
      />

      <main className={styles.main}>
        {isPending || !data ? (
          <div className={styles.loadingPlaceholder} aria-busy="true" />
        ) : (
          <>
            <LevelProgressCard
              summary={data.levelProgress}
              isSampleData={false}
            />

            <TodayWordsCard session={data.wordsSession} />

            <ContextPracticeSection
              questions={data.initialQuestions}
              story={data.dailyStory}
            />
          </>
        )}
      </main>
    </div>
  );
}
