import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { RetryBox } from '../../../shared/ui';
import { GhostMascot } from '../../home';
import { formatAnswerSeconds } from '../helpers/grade-preview';
import { useStudySession } from '../hooks/use-study-session';
import { StudyActionBar } from '../ui/StudyActionBar/StudyActionBar';
import { StudyHeader } from '../ui/StudyHeader/StudyHeader';
import { StudySummaryCard } from '../ui/StudySummaryCard/StudySummaryCard';
import { SwipeFlashcard } from '../ui/SwipeFlashcard/SwipeFlashcard';
import styles from './StudyPage.module.css';

export function StudyPage() {
  const { t } = useTranslation('study');
  const session = useStudySession(20);

  return (
    <main className={styles.page}>
      {session.currentEntry && (
        <StudyHeader
          completedCount={session.completedCount}
          totalCount={session.totalUniqueWords}
          progressPercent={session.progressPercent}
          isRetry={session.currentEntry.isRetry}
          onClose={session.goHome}
        />
      )}

      {session.isLoading && (
        <div className={styles.skeletonCard} aria-busy="true" />
      )}

      {!session.isLoading && session.isError && (
        <div className={styles.centerBlock}>
          <RetryBox
            message={t('error.loadFailed')}
            retryLabel={t('error.retry')}
            onRetry={session.refetch}
          />
        </div>
      )}

      {!session.isLoading && !session.isError && session.isEmpty && (
        <section className={styles.emptyCard}>
          <GhostMascot size={76} />
          <h1 className={styles.emptyTitle}>{t('empty.title')}</h1>
          <p className={styles.emptyHint}>{t('empty.hint')}</p>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={session.goAddWord}
          >
            {t('empty.addWordCta')}
          </button>
          <button
            type="button"
            className={styles.ghostButton}
            onClick={session.goHome}
          >
            {t('empty.goHome')}
          </button>
        </section>
      )}

      {!session.isLoading && !session.isError && session.isComplete && (
        <div className={styles.centerBlock}>
          <StudySummaryCard
            stats={session.stats}
            onGoHome={session.goHome}
            onStudyMore={session.restartSession}
          />
        </div>
      )}

      {!session.isLoading && !session.isError && session.currentEntry && (
        <>
          <div className={styles.feedbackSlot}>
            {session.lastFeedback && (
              <span
                key={session.lastFeedback.id}
                className={clsx(
                  styles.feedbackPill,
                  session.lastFeedback.grade === 1 && styles.feedbackAgain,
                )}
              >
                {t(`feedback.grade${session.lastFeedback.grade}`, {
                  sec: formatAnswerSeconds(session.lastFeedback.answerMs),
                })}
              </span>
            )}
          </div>

          <div className={styles.deckArea}>
            <SwipeFlashcard
              card={session.currentEntry.card}
              isRetry={session.currentEntry.isRetry}
              isRevealed={session.isRevealed}
              pendingDirection={session.pendingDirection}
              onReveal={session.revealCard}
              onSwipe={session.handleSwipe}
            />
          </div>

          <StudyActionBar
            isRevealed={session.isRevealed}
            onReveal={session.revealCard}
            onSwipe={session.handleSwipe}
          />
        </>
      )}
    </main>
  );
}
