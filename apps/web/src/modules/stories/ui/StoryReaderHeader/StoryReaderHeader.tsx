import { useTranslation } from 'react-i18next';
import { chevronRightIcon } from '../../../../shared/ui';
import { SpeakButton } from '../../../words';
import type { StoryItem } from '../../models/stories.interface';
import styles from './StoryReaderHeader.module.css';

export interface StoryReaderHeaderProps {
  story: StoryItem;
  speakText: string;
  onBack: () => void;
}

export function StoryReaderHeader({
  story,
  speakText,
  onBack,
}: StoryReaderHeaderProps) {
  const { t } = useTranslation('stories');

  return (
    <header className={styles.header}>
      <button
        type="button"
        className={styles.backButton}
        aria-label={t('reader.backAria')}
        onClick={onBack}
      >
        <img
          src={chevronRightIcon}
          alt=""
          width={18}
          height={18}
          aria-hidden="true"
          className={styles.backIcon}
        />
      </button>

      <div className={styles.meta}>
        <span className={styles.topic}>{story.topic}</span>
        <span className={styles.details}>
          {story.level} ·{' '}
          {t('feed.readingMinutes', { count: story.readingMinutes })}
        </span>
      </div>

      <SpeakButton
        text={speakText}
        languageCode={story.languageCode}
        ariaLabel={t('reader.listenPage')}
      />
    </header>
  );
}
