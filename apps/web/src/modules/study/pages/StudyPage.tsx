import { useTranslation } from 'react-i18next';
import { RetryBox } from '../../../shared/ui';
import { useStudySession } from '../hooks/use-study-session';
import { useStudySessionStore } from '../store/study-session.store';
import { StudyActionBar } from '../ui/StudyActionBar/StudyActionBar';
import { StudyEmptyState } from '../ui/StudyEmptyState/StudyEmptyState';
import { StudyFeedbackPill } from '../ui/StudyFeedbackPill/StudyFeedbackPill';
import { StudyHeader } from '../ui/StudyHeader/StudyHeader';
import { StudySummaryCard } from '../ui/StudySummaryCard/StudySummaryCard';
import { SwipeFlashcard } from '../ui/SwipeFlashcard/SwipeFlashcard';
import styles from './StudyPage.module.css';

export function StudyPage() {
  const { t } = useTranslation('study');
  const session = useStudySession(20);
  const currentEntry = useStudySessionStore((s) => s.queue[0] ?? null);
  const isRevealed = useStudySessionStore((s) => s.isRevealed);
  const pendingDirection = useStudySessionStore(
    (s) => s.pendingSwipe?.direction ?? null,
  );

  return (
    <main className={styles.page}>
      {currentEntry && <StudyHeader onClose={session.goHome} />}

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
        <StudyEmptyState
          onAddWord={session.goAddWord}
          onGoHome={session.goHome}
        />
      )}

      {!session.isLoading && !session.isError && session.isComplete && (
        <div className={styles.centerBlock}>
          <StudySummaryCard
            onGoHome={session.goHome}
            onStudyMore={session.restartSession}
          />
        </div>
      )}

      {!session.isLoading && !session.isError && currentEntry && (
        <>
          <StudyFeedbackPill />

          <div className={styles.deckArea}>
            <SwipeFlashcard
              card={currentEntry.card}
              isRetry={currentEntry.isRetry}
              isRevealed={isRevealed}
              pendingDirection={pendingDirection}
              onReveal={session.revealCard}
              onSwipe={session.handleSwipe}
            />
          </div>

          <StudyActionBar
            onReveal={session.revealCard}
            onSwipe={session.handleSwipe}
          />
        </>
      )}
    </main>
  );
}
