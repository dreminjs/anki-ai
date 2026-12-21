import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { getVocabImageUrl } from '../../helpers/get-vocab-image-url';
import type { UserWordCard } from '../../models/words.interface';
import { SpeakButton } from '../SpeakButton';
import styles from './UserWordCardItem.module.css';

export interface UserWordCardItemProps {
  card: UserWordCard;
  onSelect: (cardId: string) => void;
}

const PIN_TONE_CLASSES = [
  styles.toneMatcha,
  styles.toneSage,
  styles.toneOat,
  styles.toneClay,
  styles.toneMist,
];

const PIN_HEIGHT_CLASSES = [
  styles.heightCompact,
  styles.heightMedium,
  styles.heightTall,
];

function getDeterministicHash(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function UserWordCardItem({
  card,
  onSelect,
}: UserWordCardItemProps) {
  const { t } = useTranslation('words');

  const languageCode = card.language.code;
  const partOfSpeech =
    card.partOfSpeech ?? card.lexemeMeaning?.partOfSpeech ?? null;
  const cefrLevel = card.lexemeMeaning?.cefrLevel ?? null;
  const imageUrl = getVocabImageUrl(card);

  const hash = getDeterministicHash(card.id || card.word);
  const toneClass = PIN_TONE_CLASSES[hash % PIN_TONE_CLASSES.length];
  const heightClass =
    PIN_HEIGHT_CLASSES[(hash >> 3) % PIN_HEIGHT_CLASSES.length];

  const metaParts = [
    partOfSpeech?.toLowerCase(),
    cefrLevel?.toUpperCase(),
  ].filter(Boolean);

  return (
    <article className={styles.card}>
      <div
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-label={`${card.word} — ${t('myWords.toggleCardAria')}`}
        className={clsx(
          imageUrl ? styles.pinTrigger : styles.mediaSurface,
          !imageUrl && toneClass,
          !imageUrl && heightClass,
        )}
        onClick={() => onSelect(card.id)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onSelect(card.id);
          }
        }}
      >
        {imageUrl ? (
          <>
            <div className={styles.imageFrame}>
              <img
                src={imageUrl}
                alt={card.word}
                className={styles.coverImage}
                loading="lazy"
              />
              <div className={styles.topBarOverlay}>
                <span className={styles.statusPill}>
                  <span
                    className={clsx(
                      styles.statusDot,
                      styles[`status${card.status}`],
                    )}
                    aria-hidden="true"
                  />
                  {metaParts.length > 0
                    ? metaParts.join(' · ')
                    : languageCode.toUpperCase()}
                </span>

                <SpeakButton
                  text={card.word}
                  languageCode={languageCode}
                  ariaLabel={t('addWord.meaning.listenWord')}
                  size="sm"
                  className={styles.speakFloating}
                />
              </div>
            </div>

            <div className={styles.caption}>
              <h2 className={styles.word} lang={languageCode}>
                {card.word}
              </h2>
              <p className={styles.meaning}>{card.meaning}</p>
            </div>
          </>
        ) : (
          <>
            <div className={styles.topBar}>
              <span className={styles.statusPill}>
                <span
                  className={clsx(
                    styles.statusDot,
                    styles[`status${card.status}`],
                  )}
                  aria-hidden="true"
                />
                {metaParts.length > 0
                  ? metaParts.join(' · ')
                  : languageCode.toUpperCase()}
              </span>

              <SpeakButton
                text={card.word}
                languageCode={languageCode}
                ariaLabel={t('addWord.meaning.listenWord')}
                size="sm"
              />
            </div>

            <div className={styles.overlayContent}>
              <h2 className={styles.word} lang={languageCode}>
                {card.word}
              </h2>
              <p className={styles.meaning}>{card.meaning}</p>
            </div>
          </>
        )}
      </div>
    </article>
  );
}
