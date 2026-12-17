import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { DailyStoryPreview } from '../../models/home.interface';
import styles from './DailyStoryCard.module.css';

export interface DailyStoryCardProps {
  story: DailyStoryPreview;
  storyHref?: string;
}

const VISIBLE_UNKNOWN_WORDS = 5;

export function DailyStoryCard({ story, storyHref }: DailyStoryCardProps) {
  const { t } = useTranslation('home');
  const destination = storyHref ?? `/read/${story.id}`;

  const shownWords = story.unknownWords.slice(0, VISIBLE_UNKNOWN_WORDS);
  const extraCount = Math.max(0, story.unknownWords.length - shownWords.length);

  return (
    <Link
      to={destination}
      className={styles.card}
      aria-label={t('story.openAriaLabel', { title: story.title })}
    >
      <span className={styles.meta}>
        {t('story.meta', { minutes: story.readingMinutes })}
      </span>

      <h2 className={styles.title} lang="en">
        {story.title}
      </h2>

      <div className={styles.teaserRow}>
        <p className={styles.teaser} lang="en">
          {story.teaser}
        </p>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className={styles.chevron}
        >
          <path
            d="M6 3.5L10.5 8L6 12.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className={styles.badgesRow}>
        <span className={styles.levelBadge}>
          {t('story.levelBadge', { level: story.level })}
        </span>
      </div>

      {shownWords.length > 0 && (
        <p className={styles.unknownWordsLine} lang="en">
          {shownWords.map((word, index) => (
            <Fragment key={word}>
              {index > 0 && (
                <span className={styles.wordSeparator} aria-hidden="true">
                  {' · '}
                </span>
              )}
              <span className={styles.unknownWord}>{word}</span>
            </Fragment>
          ))}
          {extraCount > 0 && (
            <>
              <span className={styles.wordSeparator} aria-hidden="true">
                {' · '}
              </span>
              <span className={styles.extraWordsCount}>
                {t('story.moreWords', { count: extraCount })}
              </span>
            </>
          )}
        </p>
      )}
    </Link>
  );
}
