import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { chevronRightIcon } from '../../../../shared/ui';
import { SpeakButton } from '../../../words';
import { copyStoryShareLink } from '../../helpers/copy-story-link';
import type { StoryItem } from '../../models/stories.interface';
import { useToggleStoryFavoriteMutation } from '../../mutations/use-story-engagement.mutation';
import bookmarkFilledIcon from '../icons/bookmark-filled.svg';
import bookmarkIcon from '../icons/bookmark.svg';
import shareIcon from '../icons/share.svg';
import styles from './StoryReaderHeader.module.css';

const SPEECH_RATES = [0.75, 0.9, 1, 1.25] as const;
const SPEECH_RATE_STORAGE_KEY = 'senso:story-speech-rate';

function getInitialSpeechRate(): number {
  if (typeof window === 'undefined') return 0.9;
  const saved = Number(window.localStorage.getItem(SPEECH_RATE_STORAGE_KEY));
  return SPEECH_RATES.includes(saved as (typeof SPEECH_RATES)[number])
    ? saved
    : 0.9;
}

export interface StoryReaderHeaderProps {
  story: StoryItem;
  speakText: string;
  showSpeakButton?: boolean;
  onBack: () => void;
}

export function StoryReaderHeader({
  story,
  speakText,
  showSpeakButton = true,
  onBack,
}: StoryReaderHeaderProps) {
  const { t } = useTranslation('stories');
  const favoriteMutation = useToggleStoryFavoriteMutation();
  const [copied, setCopied] = useState(false);
  const [speechRate, setSpeechRate] = useState<number>(getInitialSpeechRate);

  const handleCycleSpeed = () => {
    const currentIdx = SPEECH_RATES.indexOf(
      speechRate as (typeof SPEECH_RATES)[number],
    );
    const nextRate = SPEECH_RATES[(currentIdx + 1) % SPEECH_RATES.length];
    setSpeechRate(nextRate);
    window.localStorage.setItem(SPEECH_RATE_STORAGE_KEY, String(nextRate));
  };

  const handleShare = async () => {
    const shareText = t('actions.shareMessage', { title: story.title });
    const ok = await copyStoryShareLink(story.id, shareText);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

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

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.iconButton}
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
            width={18}
            height={18}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          className={styles.iconButton}
          aria-label={copied ? t('actions.linkCopied') : t('actions.shareAria')}
          title={copied ? t('actions.linkCopied') : t('actions.share')}
          onClick={() => void handleShare()}
        >
          <img
            src={shareIcon}
            alt=""
            width={18}
            height={18}
            aria-hidden="true"
          />
        </button>

        {showSpeakButton && (
          <>
            <button
              type="button"
              className={styles.rateButton}
              aria-label={`Скорость озвучки ${speechRate}x`}
              title="Скорость озвучки"
              onClick={handleCycleSpeed}
            >
              {speechRate}×
            </button>
            <SpeakButton
              text={speakText}
              languageCode={story.languageCode}
              rate={speechRate}
              ariaLabel={t('reader.listenPage')}
            />
          </>
        )}
      </div>
    </header>
  );
}
