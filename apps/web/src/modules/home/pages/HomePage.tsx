import { useGetMeQuery } from '../../user';
import { useHomeOverviewQuery } from '../queries/use-home-overview.query';
import {
  CalibrationHintBanner,
  CalibrationVerdictBanner,
  ContextPracticeSection,
  HomeHeader,
  HomeSkeleton,
  LevelProgressCard,
  TodayWordsCard,
} from '../ui';
import styles from './HomePage.module.css';

export function HomePage() {
  const { data, isPending } = useHomeOverviewQuery();
  const { data: user } = useGetMeQuery();

  const userName = user?.userInfo?.username?.trim() || data?.userName || '';
  const userInitial = userName ? userName.charAt(0).toUpperCase() : '•';

  return (
    <div className={styles.page}>
      <HomeHeader userInitial={userInitial} userName={userName} />

      <main className={styles.main}>
        {isPending || !data ? (
          <HomeSkeleton />
        ) : (
          <>
            <LevelProgressCard summary={data.levelProgress} />

            {data.pendingVerdict && (
              <CalibrationVerdictBanner verdict={data.pendingVerdict} />
            )}

            {data.levelProgress.isCalibrating && <CalibrationHintBanner />}

            <TodayWordsCard session={data.wordsSession} />
          </>
        )}

        {/* Always mounted so /questions/daily and /texts/daily start in parallel */}
        <ContextPracticeSection />
      </main>
    </div>
  );
}
