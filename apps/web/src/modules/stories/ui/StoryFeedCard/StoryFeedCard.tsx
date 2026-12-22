import clsx from 'clsx';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { chevronRightIcon } from '../../../../shared/ui';
import { copyStoryShareLink } from '../../helpers/copy-story-link';
import type {
  StoryItem,
  StoryReactionType,
} from '../../models/stories.interface';
import { useToggleStoryFavoriteMutation } from '../../mutations/use-story-engagement.mutation';
import bookmarkFilledIcon from '../icons/bookmark-filled.svg';
import bookmarkIcon from '../icons/bookmark.svg';
import shareIcon from '../icons/share.svg';
import styles from './StoryFeedCard.module.css';

const REACTION_EMOJI: Record<StoryReactionType, string> = {
  LOVE: '❤️',
  USEFUL: '👍',
  TOO_EASY: '😎',
  TOO_HARD: '😵',
};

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
  const favoriteMutation = useToggleStoryFavoriteMutation();
  const [copied, setCopied] = useState(false);

  const isFeatured = variant === 'featured';
  const isRead = story.progress?.status === 'PASSED';
  const hasFeedback = Boolean(story.reaction);
  const visibleWords = story.unknownWords.slice(0, isFeatured ? 5 : 4);
  const overflowCount = story.unknownWords.length - visibleWords.length;

  const handleShare = async () => {
    const shareText = t('actions.shareMessage', { title: story.title });
    const ok = await copyStoryShareLink(story.id, shareText);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <article className={clsx(styles.card, isFeatured && styles.cardFeatured)}>
      <button
        type="button"
        className={styles.openArea}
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

        {(isRead || hasFeedback) && (
          <div className={styles.statusRow}>
            {isRead && (
              <span className={styles.readBadge}>
                ✓ {t('feed.readBadge')}
              </span>
            )}
            {story.reaction && (
              <span className={styles.feedbackBadge}>
                <span aria-hidden="true">
                  {REACTION_EMOJI[story.reaction]}
                </span>
                <span>{t('feed.feedbackGivenBadge')}</span>
              </span>
            )}
          </div>
        )}

        <h2
          className={clsx(styles.title, isFeatured && styles.titleFeatured)}
          lang={story.languageCode}
        >
          {story.title}
        </h2>

        <p className={styles.teaser} lang={story.languageCode}>
          {story.teaser}
        </p>

        <div className={styles.wordsRow}>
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

      <div className={styles.actionsBar}>
        <button
          type="button"
          className={clsx(
            styles.actionButton,
            story.isFavorite && styles.actionButtonActive,
          )}
          aria-pressed={Boolean(story.isFavorite)}
          aria-label={
            story.isFavorite
              ? t('actions.removeFavorite')
              : t('actions.addFavorite')
          }
          disabled={favoriteMutation.isPending}
          onClick={() =>
            favoriteMutation.mutate({
              storyId: story.id,
              isFavorite: !story.isFavorite,
            })
          }
        >
          <img
            src={story.isFavorite ? bookmarkFilledIcon : bookmarkIcon}
            alt=""
            width={16}
            height={16}
            aria-hidden="true"
          />
          <span>
            {story.isFavorite
              ? t('actions.saved')
              : t('actions.favorite')}
          </span>
        </button>

        <button
          type="button"
          className={styles.actionButton}
          aria-label={t('actions.shareAria')}
          onClick={() => void handleShare()}
        >
          <img
            src={shareIcon}
            alt=""
            width={16}
            height={16}
            aria-hidden="true"
          />
          <span>{copied ? t('actions.linkCopied') : t('actions.share')}</span>
        </button>
      </div>
    </article>
  );
}
