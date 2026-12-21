import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { formatDueCountLabel } from '../../helpers/format-due-count-label';
import { useTodayWordsSession } from '../../hooks/use-today-words-session';
import type { TodayWordsSession } from '../../models/home.interface';
import { PreviewWordsList } from './PreviewWordsList';
import { TodayWordsCompletedCard } from './TodayWordsCompletedCard';
import cardsDeckIcon from './cards-deck.svg';
import playIcon from './play.svg';
import styles from './TodayWordsCard.module.css';

export interface TodayWordsCardProps {
  session: TodayWordsSession;
  onStartStudy?: () => void;
  onRepeatMore?: () => void;
  onAddWord?: () => void;
}

const MAX_VISIBLE_WORD_CARDS = 3;

export function TodayWordsCard({
  session,
  onStartStudy,
  onRepeatMore,
  onAddWord,
}: TodayWordsCardProps) {
  const { t, i18n } = useTranslation('home');
  const { effectiveSession, startStudy, repeatMore, addWord } =
    useTodayWordsSession(session);

  const locale = i18n.language || 'ru';
  const isCompleted = effectiveSession.status === 'completed';

  const visibleWords = effectiveSession.previewWords.slice(
    0,
    MAX_VISIBLE_WORD_CARDS,
  );
  const totalDue = effectiveSession.reviewCount + effectiveSession.newCount;
  const remainingWordsCount = Math.max(0, totalDue - visibleWords.length);

  if (isCompleted) {
    return (
      <TodayWordsCompletedCard
        recalledCount={effectiveSession.recalledCount}
        totalTodayCount={effectiveSession.totalTodayCount}
        onRepeatMore={onRepeatMore ?? repeatMore}
        onAddWord={onAddWord ?? addWord}
      />
    );
  }

  const dueLabel = formatDueCountLabel(totalDue, locale);
  const waitingHeadingKey =
    totalDue % 10 === 1 && totalDue % 100 !== 11
      ? 'words.waitingHeadingSingular'
      : 'words.waitingHeading';

  return (
    <section
      className={clsx(styles.card, styles.cardHeroPending)}
      aria-label={t('words.eyebrow')}
    >
      <div className={styles.eyebrowRow}>
        <span className={styles.eyebrowLeft}>
          <img
            src={cardsDeckIcon}
            alt=""
            width={14}
            height={14}
            className={styles.eyebrowIcon}
          />
          <span className={styles.eyebrowText}>{t('words.eyebrow')}</span>
        </span>

        <span className={styles.durationMeta}>
          {t('words.durationEstimate', {
            minutes: effectiveSession.estimatedMinutes,
          })}
        </span>
      </div>

      <div className={styles.headingGroup}>
        <h2 className={styles.heroTitle}>
          {t(waitingHeadingKey, { label: dueLabel })}
        </h2>
        <p className={styles.subtitle}>
          {t('words.subtitlePending', {
            review: effectiveSession.reviewCount,
            newCount: effectiveSession.newCount,
          })}
        </p>
      </div>

      <PreviewWordsList
        words={visibleWords}
        remainingCount={remainingWordsCount}
      />

      <div className={styles.actionsStack}>
        <button
          type="button"
          className={styles.primaryStudyButton}
          onClick={onStartStudy ?? startStudy}
        >
          <img src={playIcon} alt="" width={12} height={12} />
          {t('words.startCta')}
        </button>

        <button
          type="button"
          className={styles.secondaryWhiteButton}
          onClick={onAddWord ?? addWord}
        >
          {t('words.addWordCta')}
        </button>
      </div>
    </section>
  );
}
