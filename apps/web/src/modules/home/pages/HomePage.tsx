import { useHomeOverviewQuery } from '../queries/use-home-overview.query';
import {
  CalibrationHintBanner,
  CalibrationVerdictBanner,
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

            {data.pendingVerdict && (
              <CalibrationVerdictBanner verdict={data.pendingVerdict} />
            )}

            {data.levelProgress.isCalibrating && <CalibrationHintBanner />}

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
