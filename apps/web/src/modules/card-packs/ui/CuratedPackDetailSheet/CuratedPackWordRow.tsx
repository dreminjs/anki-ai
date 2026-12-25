import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import type { PackWordResolvedState } from '../../hooks/use-curated-pack-editor';
import type { CardPackMeaningCard } from '../../models/card-pack.interface';
import checkSageIcon from '../icons/check-sage.svg';
import checkWhiteIcon from '../icons/check-white.svg';
import closeMutedIcon from '../icons/close-muted.svg';
import styles from './CuratedPackDetailSheet.module.css';

function extractExampleText(card: CardPackMeaningCard): string | null {
  if (typeof card.example === 'string' && card.example.trim()) {
    return card.example.trim();
  }
  if (Array.isArray(card.examples) && card.examples.length > 0) {
    const first = card.examples[0] as { sentence?: string } | string;
    if (typeof first === 'string' && first.trim()) return first.trim();
    if (first && typeof first === 'object' && typeof first.sentence === 'string') {
      return first.sentence.trim();
    }
  }
  return null;
}

export interface CuratedPackWordRowProps {
  card: CardPackMeaningCard;
  state: PackWordResolvedState;
  languageCode: string;
  onToggleKnown: (card: CardPackMeaningCard) => void;
  onExclude: (card: CardPackMeaningCard) => void;
  onRestore: (card: CardPackMeaningCard) => void;
}

export function CuratedPackWordRow({
  card,
  state,
  languageCode,
  onToggleKnown,
  onExclude,
  onRestore,
}: CuratedPackWordRowProps) {
  const { t } = useTranslation('cardPacks');
  const displayWord = card.word?.trim() || card.lexeme.lemma;
  const exampleText = extractExampleText(card);
  const isExcluded = state === 'EXCLUDED';
  const isKnown = state === 'KNOWN';
  const isAlreadyAdded = state === 'ALREADY_ADDED';

  return (
    <li
      className={clsx(
        styles.wordRow,
        isExcluded && styles.wordRowExcluded,
        isKnown && styles.wordRowKnown,
        isAlreadyAdded && styles.wordRowAdded,
      )}
    >
      <div className={styles.wordMain}>
        <div className={styles.wordHeader}>
          <span
            className={clsx(styles.wordText, isExcluded && styles.wordTextStrike)}
            lang={languageCode}
          >
            {displayWord}
          </span>
          {card.partOfSpeech && (
            <span className={styles.pos}>{card.partOfSpeech}</span>
          )}
        </div>

        <p className={styles.translation}>{card.translation}</p>

        {!isExcluded && exampleText && (
          <p className={styles.example} lang={languageCode}>
            {exampleText}
          </p>
        )}
      </div>

      <div className={styles.wordActions}>
        {isAlreadyAdded && (
          <span className={styles.addedBadge}>
            {t('detail.alreadyAddedBadge')}
          </span>
        )}

        {isExcluded && (
          <button
            type="button"
            className={styles.restoreButton}
            onClick={() => onRestore(card)}
          >
            {t('detail.restoreButton')}
          </button>
        )}

        {!isAlreadyAdded && !isExcluded && (
          <>
            <button
              type="button"
              aria-pressed={isKnown}
              aria-label={t('detail.knownButtonAria')}
              className={clsx(
                styles.knownButton,
                isKnown && styles.knownButtonActive,
              )}
              onClick={() => onToggleKnown(card)}
            >
              <img
                src={isKnown ? checkWhiteIcon : checkSageIcon}
                alt=""
                width={14}
                height={14}
                aria-hidden="true"
              />
              <span>{t('detail.knownButton')}</span>
            </button>

            <button
              type="button"
              aria-label={t('detail.excludeButtonAria')}
              title={t('detail.excludeButtonAria')}
              className={styles.excludeButton}
              onClick={() => onExclude(card)}
            >
              <img
                src={closeMutedIcon}
                alt=""
                width={15}
                height={15}
                aria-hidden="true"
              />
            </button>
          </>
        )}
      </div>
    </li>
  );
}
