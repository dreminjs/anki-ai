import clsx from 'clsx';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  collectCardExamples,
  getVocabImageUrl,
  SpeakButton,
  type UserWordCard,
} from '../../../words';
import { useSwipeGesture } from '../../hooks/use-swipe-gesture';
import type { SwipeDirection } from '../../models/study.interface';
import styles from './SwipeFlashcard.module.css';

export interface SwipeFlashcardProps {
  card: UserWordCard;
  isRetry: boolean;
  isRevealed: boolean;
  pendingDirection?: SwipeDirection | null;
  onReveal: () => void;
  onSwipe: (direction: SwipeDirection) => void;
}

export function SwipeFlashcard({
  card,
  isRetry,
  isRevealed,
  pendingDirection = null,
  onReveal,
  onSwipe,
}: SwipeFlashcardProps) {
  const { t } = useTranslation('study');

  const gesture = useSwipeGesture({
    onSwipe,
    disabled: Boolean(pendingDirection),
  });

  const activeIntent = pendingDirection ?? gesture.swipeIntent;

  useEffect(() => {
    gesture.reset();
  }, [card.id, isRetry, gesture.reset]);

  const languageCode = card.language.code;
  const partOfSpeech =
    card.partOfSpeech ?? card.lexemeMeaning?.partOfSpeech ?? null;
  const cefrLevel = card.lexemeMeaning?.cefrLevel ?? null;
  const explanation = card.lexemeMeaning?.explanation?.trim() || null;
  const examples = collectCardExamples(card).slice(0, 2);
  const imageUrl = getVocabImageUrl(card);

  const metaParts = [
    partOfSpeech?.toLowerCase(),
    cefrLevel?.toUpperCase(),
  ].filter(Boolean);

  const handleCardClick = () => {
    if (gesture.wasDragMove()) return;
    if (!isRevealed || pendingDirection) {
      onReveal();
    }
  };

  return (
    <article
      className={clsx(
        styles.card,
        gesture.isDragging && styles.cardDragging,
        activeIntent === 'RIGHT' && styles.cardIntentRight,
        activeIntent === 'LEFT' && styles.cardIntentLeft,
      )}
      style={{
        transform: `translate3d(${gesture.dragX}px, 0, 0) rotate(${gesture.rotation}deg)`,
      }}
      onClick={handleCardClick}
      {...gesture.handlers}
    >
      {activeIntent && (
        <span
          className={clsx(
            styles.intentStamp,
            activeIntent === 'RIGHT'
              ? styles.intentStampRight
              : styles.intentStampLeft,
          )}
        >
          {activeIntent === 'RIGHT'
            ? t('card.intentRight')
            : t('card.intentLeft')}
        </span>
      )}

      <div className={styles.topRow}>
        <span className={styles.meta}>
          {metaParts.length > 0 ? metaParts.join(' · ') : languageCode.toUpperCase()}
        </span>

        <SpeakButton
          text={card.word}
          languageCode={languageCode}
          ariaLabel={t('card.listenWord')}
        />
      </div>

      <div className={styles.wordCenter}>
        {imageUrl && (
          <div className={styles.illustrationWrap}>
            <img
              src={imageUrl}
              alt={card.word}
              className={styles.illustration}
              draggable={false}
            />
          </div>
        )}
        <h2 className={styles.word} lang={languageCode}>
          {card.word}
        </h2>

        {/* When a card has no illustration yet (especially for polysemous words),
            show its context example on the front face to disambiguate the meaning */}
        {!imageUrl && !isRevealed && examples.length > 0 && (
          <div className={styles.frontExampleBox}>
            <p className={styles.frontExampleText} lang={languageCode}>
              “{examples[0]}”
            </p>
            <SpeakButton
              text={examples[0]}
              languageCode={languageCode}
              ariaLabel={t('card.listenExample')}
              size="sm"
            />
          </div>
        )}
      </div>

      {isRevealed ? (
        <div className={styles.revealed}>
          <p className={styles.meaning}>{card.meaning}</p>

          {explanation && (
            <p className={styles.explanation} lang={languageCode}>
              {explanation}
            </p>
          )}

          {examples.length > 0 && (
            <div className={styles.exampleBox}>
              <p className={styles.exampleText} lang={languageCode}>
                “{examples[0]}”
              </p>
              <SpeakButton
                text={examples[0]}
                languageCode={languageCode}
                ariaLabel={t('card.listenExample')}
                size="sm"
              />
            </div>
          )}
        </div>
      ) : (
        <div className={styles.hintFooter}>
          <span className={styles.tapHint}>{t('card.tapToReveal')}</span>
          <span className={styles.swipeHint}>{t('card.swipeHint')}</span>
        </div>
      )}
    </article>
  );
}
