import { useTranslation } from 'react-i18next';
import { SAMPLE_HOME_OVERVIEW } from '../helpers/home.mock';
import { useHomeOverviewQuery } from '../queries/use-home-overview.query';
import {
  ContextPracticeSection,
  HomeHeader,
  LevelProgressCard,
  TodayWordsCard,
} from '../ui';
import styles from './HomePage.module.css';

export function HomePage() {
  const { t } = useTranslation('home');
  const { data = SAMPLE_HOME_OVERVIEW } = useHomeOverviewQuery();

  return (
    <div className={styles.page}>
      <HomeHeader
        userInitial={data.userInitial}
        userName={data.userName}
      />

      <main className={styles.main}>
        <LevelProgressCard
          summary={data.levelProgress}
          isSampleData={data.isSampleData}
        />

        <TodayWordsCard session={data.wordsSession} />

        <ContextPracticeSection
          questions={data.initialQuestions}
          story={data.dailyStory}
        />

        {data.isSampleData && (
          <p className={styles.sampleNotice} data-sample="true">
            {t('progress.sampleNotice')}
          </p>
        )}
      </main>
    </div>
  );
}
