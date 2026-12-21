import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { DailyStoryPreview } from '../../models/home.interface';
import bookIcon from './book.svg';
import chevronRightIcon from './chevron-right.svg';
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
          <img
            src={bookIcon}
            alt=""
            width={14}
            height={14}
            className={styles.eyebrowIcon}
          />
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

        <img
          src={chevronRightIcon}
          alt=""
          width={16}
          height={16}
          className={styles.chevron}
        />
      </div>
    </Link>
  );
}
