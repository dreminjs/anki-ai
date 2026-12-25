import { useEffect, useId, useRef } from 'react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { collectCardExamples } from '../../helpers/filter-user-cards';
import { getVocabImageUrl } from '../../helpers/get-vocab-image-url';
import type { UserWordCard } from '../../models/words.interface';
import { SpeakButton } from '../SpeakButton';
import trashIcon from '../UserWordCardItem/trash.svg';
import closeIcon from './close.svg';
import { ReportTranslationControl } from './ReportTranslationControl';
import styles from './UserWordDetailModal.module.css';

export interface UserWordDetailModalProps {
  card: UserWordCard | null;
  isDeleting: boolean;
  onClose: () => void;
  onDelete: (cardId: string) => void;
}

export function UserWordDetailModal({
  card,
  isDeleting,
  onClose,
  onDelete,
}: UserWordDetailModalProps) {
  const { t } = useTranslation('words');
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (card) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [card]);

  const languageCode = card?.language.code ?? 'en';
  const partOfSpeech =
    card?.partOfSpeech ?? card?.lexemeMeaning?.partOfSpeech ?? null;
  const cefrLevel = card?.lexemeMeaning?.cefrLevel ?? null;
  const explanation = card?.lexemeMeaning?.explanation?.trim() || null;
  const synonyms = card?.lexemeMeaning?.synonyms ?? [];
  const examples = card ? collectCardExamples(card) : [];
  const imageUrl = card ? getVocabImageUrl(card) : null;

  const metaParts = [
    partOfSpeech?.toLowerCase(),
    cefrLevel?.toUpperCase(),
  ].filter(Boolean);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={card ? titleId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      {card && (
        <article className={styles.surface}>
          {imageUrl ? (
            <div className={styles.heroImageFrame}>
              <img
                src={imageUrl}
                alt={card.word}
                className={styles.heroImage}
              />
              <div className={styles.heroTopBar}>
                <span className={styles.statusBadge}>
                  <span
                    className={clsx(
                      styles.statusDot,
                      styles[`status${card.status}`],
                    )}
                    aria-hidden="true"
                  />
                  <span>{t(`myWords.statusLabel.${card.status}`)}</span>
                </span>

                <button
                  type="button"
                  className={styles.closeButtonFloating}
                  aria-label={t('addWord.customSheet.closeAria')}
                  onClick={onClose}
                >
                  <img
                    src={closeIcon}
                    alt=""
                    width={16}
                    height={16}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          ) : (
            <div className={styles.plainTopBar}>
              <span className={styles.statusBadgePlain}>
                <span
                  className={clsx(
                    styles.statusDot,
                    styles[`status${card.status}`],
                  )}
                  aria-hidden="true"
                />
                <span>{t(`myWords.statusLabel.${card.status}`)}</span>
              </span>

              <button
                type="button"
                className={styles.closeButton}
                aria-label={t('addWord.customSheet.closeAria')}
                onClick={onClose}
              >
                <img
                  src={closeIcon}
                  alt=""
                  width={16}
                  height={16}
                  aria-hidden="true"
                />
              </button>
            </div>
          )}

          <div className={styles.body}>
            <header className={styles.header}>
              {metaParts.length > 0 && (
                <p className={styles.meta}>{metaParts.join(' · ')}</p>
              )}

              <div className={styles.wordRow}>
                <h2 id={titleId} className={styles.word} lang={languageCode}>
                  {card.word}
                </h2>
                <SpeakButton
                  text={card.word}
                  languageCode={languageCode}
                  ariaLabel={t('addWord.meaning.listenWord')}
                  size="md"
                />
              </div>

              <p className={styles.meaning}>{card.meaning}</p>
            </header>

            {explanation && (
              <p className={styles.explanation} lang={languageCode}>
                {explanation}
              </p>
            )}

            {examples.length > 0 && (
              <section className={styles.section}>
                <h3 className={styles.sectionLabel}>
                  {t('myWords.examplesLabel')}
                </h3>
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
              </section>
            )}

            {synonyms.length > 0 && (
              <section className={styles.section}>
                <h3 className={styles.sectionLabel}>
                  {t('myWords.synonymsLabel')}
                </h3>
                <p className={styles.synonyms} lang={languageCode}>
                  {synonyms.join(', ')}
                </p>
              </section>
            )}

            <footer className={styles.footer}>
              <ReportTranslationControl key={card.id} cardId={card.id} />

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
                  width={15}
                  height={15}
                  aria-hidden="true"
                />
                <span>{t('myWords.deleteLabel')}</span>
              </button>
            </footer>
          </div>
        </article>
      )}
    </dialog>
  );
}
