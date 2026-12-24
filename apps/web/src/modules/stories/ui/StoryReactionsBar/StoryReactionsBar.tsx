import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import type {
  StoryReactionCounts,
  StoryReactionType,
} from '../../models/stories.interface';
import { useSetStoryReactionMutation } from '../../mutations/use-story-engagement.mutation';
import styles from './StoryReactionsBar.module.css';

const REACTION_ITEMS: ReadonlyArray<{
  type: StoryReactionType;
  emoji: string;
  labelKey:
    | 'reactions.love'
    | 'reactions.useful'
    | 'reactions.tooEasy'
    | 'reactions.tooHard';
}> = [
  { type: 'LOVE', emoji: '❤️', labelKey: 'reactions.love' },
  { type: 'USEFUL', emoji: '👍', labelKey: 'reactions.useful' },
  { type: 'TOO_EASY', emoji: '😎', labelKey: 'reactions.tooEasy' },
  { type: 'TOO_HARD', emoji: '😵', labelKey: 'reactions.tooHard' },
];

export interface StoryReactionsBarProps {
  storyId: string;
  activeReaction?: StoryReactionType | null;
  counts?: StoryReactionCounts;
}

export function StoryReactionsBar({
  storyId,
  activeReaction = null,
  counts,
}: StoryReactionsBarProps) {
  const { t } = useTranslation('stories');
  const reactionMutation = useSetStoryReactionMutation();

  return (
    <section className={styles.wrapper} aria-label={t('reactions.title')}>
      <span className={styles.label}>{t('reactions.title')}</span>
      <div className={styles.row}>
        {REACTION_ITEMS.map((item) => {
          const isActive = activeReaction === item.type;
          const count = counts?.[item.type] ?? 0;

          return (
            <button
              key={item.type}
              type="button"
              disabled={reactionMutation.isPending}
              aria-pressed={isActive}
              title={t(item.labelKey)}
              className={clsx(styles.chip, isActive && styles.chipActive)}
              onClick={() =>
                reactionMutation.mutate({
                  storyId,
                  reaction: isActive ? null : item.type,
                })
              }
            >
              <span className={styles.emoji} aria-hidden="true">
                {item.emoji}
              </span>
              {count > 0 && <span className={styles.count}>{count}</span>}
            </button>
          );
        })}
      </div>
    </section>
  );
}
