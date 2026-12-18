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
      <div className={styles.eyebrowRow}>
        <span className={styles.eyebrowLeft}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className={styles.eyebrowIcon}
          >
            <path
              d="M8 4C6.9 3.2 5.2 2.9 3.2 3.05C2.8 3.1 2.5 3.4 2.5 3.8V11.8C2.5 12.25 2.85 12.55 3.3 12.5C5.2 12.35 6.9 12.65 8 13.5M8 4C9.1 3.2 10.8 2.9 12.8 3.05C13.2 3.1 13.5 3.4 13.5 3.8V11.8C13.5 12.25 13.15 12.55 12.7 12.5C10.8 12.35 9.1 12.65 8 13.5M8 4V13.5"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className={styles.eyebrowText}>{t('story.eyebrow')}</span>
        </span>

        <span className={styles.metaRight}>
          {t('story.metaRight', {
            minutes: story.readingMinutes,
            level: story.level,
          })}
        </span>
      </div>

      <h3 className={styles.title} lang="en">
        {story.title}
      </h3>

      <div className={styles.footerRow}>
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
    </Link>
  );
}
