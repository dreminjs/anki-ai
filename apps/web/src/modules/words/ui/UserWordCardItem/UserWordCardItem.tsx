import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { collectCardExamples } from '../../helpers/filter-user-cards';
import type { UserWordCard } from '../../models/words.interface';
import { SpeakButton } from '../SpeakButton';
import trashIcon from './trash.svg';
import styles from './UserWordCardItem.module.css';

export interface UserWordCardItemProps {
  card: UserWordCard;
  isExpanded: boolean;
  isDeleting: boolean;
  onToggleExpand: (cardId: string) => void;
  onDelete: (cardId: string) => void;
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
  isExpanded,
  isDeleting,
  onToggleExpand,
  onDelete,
}: UserWordCardItemProps) {
  const { t } = useTranslation('words');

  const languageCode = card.language.code;
  const partOfSpeech =
    card.partOfSpeech ?? card.lexemeMeaning?.partOfSpeech ?? null;
  const cefrLevel = card.lexemeMeaning?.cefrLevel ?? null;
  const explanation = card.lexemeMeaning?.explanation?.trim() || null;
  const synonyms = card.lexemeMeaning?.synonyms ?? [];
  const examples = collectCardExamples(card);
  const imageUrl = card.imageUrl ?? card.lexemeMeaning?.imageUrl ?? null;

  const hash = getDeterministicHash(card.id || card.word);
  const toneClass = PIN_TONE_CLASSES[hash % PIN_TONE_CLASSES.length];
  const heightClass =
    PIN_HEIGHT_CLASSES[(hash >> 3) % PIN_HEIGHT_CLASSES.length];

  const metaParts = [
    partOfSpeech?.toLowerCase(),
    cefrLevel?.toUpperCase(),
  ].filter(Boolean);

  return (
    <article
      className={clsx(styles.card, isExpanded && styles.cardExpanded)}
    >
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        aria-label={`${card.word} — ${t('myWords.toggleCardAria')}`}
        className={clsx(
          styles.mediaSurface,
          !imageUrl && toneClass,
          !imageUrl && heightClass,
        )}
        onClick={() => onToggleExpand(card.id)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onToggleExpand(card.id);
          }
        }}
      >
        {imageUrl && (
          <>
            <img
              src={imageUrl}
              alt={card.word}
              className={styles.coverImage}
              loading="lazy"
            />
            <div className={styles.scrim} aria-hidden="true" />
          </>
        )}

        <div className={styles.topBar}>
          <span
            className={clsx(
              styles.statusPill,
              imageUrl && styles.statusPillOnImage,
            )}
          >
            <span
              className={clsx(styles.statusDot, styles[`status${card.status}`])}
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
            className={imageUrl ? styles.speakOnImage : undefined}
          />
        </div>

        <div
          className={clsx(
            styles.overlayContent,
            imageUrl && styles.overlayOnImage,
          )}
        >
          <h2 className={styles.word} lang={languageCode}>
            {card.word}
          </h2>
          <p className={styles.meaning}>{card.meaning}</p>
        </div>
      </div>

      {isExpanded && (
        <div className={styles.details}>
          {explanation && (
            <p className={styles.explanation} lang={languageCode}>
              {explanation}
            </p>
          )}

          {examples.length > 0 && (
            <div className={styles.examplesBlock}>
              <span className={styles.sectionLabel}>
                {t('myWords.examplesLabel')}
              </span>
              <ul className={styles.examplesList}>
                {examples.map((sentence) => (
                  <li key={sentence} className={styles.exampleItem}>
                    <p className={styles.exampleText} lang={languageCode}>
                      “{sentence}”
                    </p>
                    <SpeakButton
                      text={sentence}
                      languageCode={languageCode}
                      ariaLabel={t('addWord.meaning.listenExample')}
                      size="sm"
                    />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {synonyms.length > 0 && (
            <p className={styles.synonyms} lang={languageCode}>
              <span className={styles.sectionLabel}>
                {t('myWords.synonymsLabel')}:
              </span>{' '}
              {synonyms.join(', ')}
            </p>
          )}

          <div className={styles.footer}>
            <span className={styles.statusText}>
              {t(`myWords.statusLabel.${card.status}`)}
            </span>

            <button
              type="button"
              className={styles.deleteButton}
              disabled={isDeleting}
              aria-label={t('myWords.deleteAria')}
              onClick={() => onDelete(card.id)}
            >
              <img
                src={trashIcon}
                alt=""
                width={14}
                height={14}
                aria-hidden="true"
              />
              <span>{t('myWords.deleteLabel')}</span>
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
