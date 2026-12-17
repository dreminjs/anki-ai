import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { notify } from '../../notifications';
import { SAMPLE_HOME_OVERVIEW } from '../helpers/home.mock';
import { useDailyQuestionRotator } from '../hooks/use-daily-question-rotator';
import type { WordsSessionStatus } from '../models/home.interface';
import { useHomeOverviewQuery } from '../queries/use-home-overview.query';
import {
  DailyQuestionCard,
  DailyStoryCard,
  HomeHeader,
  LevelProgressCard,
  TodayWordsCard,
} from '../ui';
import styles from './HomePage.module.css';

export function HomePage() {
  const { t } = useTranslation('home');
  const navigate = useNavigate();
  const { data = SAMPLE_HOME_OVERVIEW } = useHomeOverviewQuery();

  const { currentQuestion, phase, rotateQuestion } = useDailyQuestionRotator(
    data.initialQuestions,
  );

  const [sessionStatusOverride, setSessionStatusOverride] =
    useState<WordsSessionStatus | null>(null);

  const effectiveWordsSession = {
    ...data.wordsSession,
    status: sessionStatusOverride ?? data.wordsSession.status,
  };

  const handleAnswerSubmit = (_questionId: string, _answer: string) => {
    notify.success(t('question.composerSubmittedToast'));
  };

  const handleAddWord = () => {
    navigate('/words');
    notify.info(t('placeholders.addWordToast'));
  };

  return (
    <div className={styles.page}>
      <HomeHeader
        userInitial={data.userInitial}
        userName={data.userName}
        onOpenProfile={() => navigate('/analytics')}
      />

      <main className={styles.main}>
        <LevelProgressCard
          summary={data.levelProgress}
          isSampleData={data.isSampleData}
        />

        <DailyQuestionCard
          questionItem={currentQuestion}
          mascotPhase={phase}
          onRotateQuestion={rotateQuestion}
          onSubmitAnswer={handleAnswerSubmit}
        />

        <TodayWordsCard
          session={effectiveWordsSession}
          onStartStudy={() => setSessionStatusOverride('completed')}
          onRepeatMore={() => setSessionStatusOverride('pending')}
          onAddWord={handleAddWord}
        />

        <DailyStoryCard story={data.dailyStory} />

        {data.isSampleData && (
          <p className={styles.sampleNotice} data-sample="true">
            {t('progress.sampleNotice')}
          </p>
        )}
      </main>
    </div>
  );
}
