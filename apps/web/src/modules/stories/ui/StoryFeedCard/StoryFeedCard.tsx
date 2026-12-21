import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { chevronRightIcon } from '../../../../shared/ui';
import type { StoryItem } from '../../models/stories.interface';
import styles from './StoryFeedCard.module.css';

export interface StoryFeedCardProps {
  story: StoryItem;
  variant?: 'featured' | 'compact';
  onOpen: (storyId: string) => void;
}

export function StoryFeedCard({
  story,
  variant = 'compact',
  onOpen,
}: StoryFeedCardProps) {
  const { t } = useTranslation('stories');
  const isFeatured = variant === 'featured';
  const visibleWords = story.unknownWords.slice(0, isFeatured ? 5 : 4);
  const overflowCount = story.unknownWords.length - visibleWords.length;

  return (
    <button
      type="button"
      className={clsx(styles.card, isFeatured && styles.cardFeatured)}
      onClick={() => onOpen(story.id)}
    >
      {story.coverUrl && (
        <div className={styles.coverWrap}>
          <img
            src={story.coverUrl}
            alt=""
            className={styles.cover}
            loading="lazy"
          />
        </div>
      )}

      <div className={styles.metaRow}>
        <span className={styles.eyebrow}>
          {isFeatured ? t('feed.dailyBadge') : story.topic}
        </span>
        <span className={styles.meta}>
          {t('feed.readingMinutes', { count: story.readingMinutes })} ·{' '}
          {story.level}
        </span>
      </div>

      <h2 className={clsx(styles.title, isFeatured && styles.titleFeatured)} lang={story.languageCode}>
        {story.title}
      </h2>

      <p className={styles.teaser} lang={story.languageCode}>
        {story.teaser}
      </p>

      <div className={styles.footer}>
        <span className={styles.wordsLine} lang={story.languageCode}>
          {visibleWords.join(' · ')}
          {overflowCount > 0 ? ` · +${overflowCount}` : ''}
        </span>

        <img
          src={chevronRightIcon}
          alt=""
          width={16}
          height={16}
          aria-hidden="true"
          className={styles.chevron}
        />
      </div>
    </button>
  );
}
