import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import type {
  StoryReactionCounts,
  StoryReactionType,
} from '../../models/stories.interface';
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
  activeReaction?: StoryReactionType | null;
  counts?: StoryReactionCounts;
  disabled?: boolean;
  onSelect: (reaction: StoryReactionType | null) => void;
}

export function StoryReactionsBar({
  activeReaction = null,
  counts,
  disabled = false,
  onSelect,
}: StoryReactionsBarProps) {
  const { t } = useTranslation('stories');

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
              disabled={disabled}
              aria-pressed={isActive}
              title={t(item.labelKey)}
              className={clsx(styles.chip, isActive && styles.chipActive)}
              onClick={() => onSelect(isActive ? null : item.type)}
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
