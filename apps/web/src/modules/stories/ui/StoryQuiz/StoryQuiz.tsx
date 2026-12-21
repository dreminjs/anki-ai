import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import type { StoryQuizQuestion } from '../../models/stories.interface';
import styles from './StoryQuiz.module.css';

export interface StoryQuizProps {
  question: StoryQuizQuestion;
  index: number;
  total: number;
  selectedOption: number | null;
  isLast: boolean;
  languageCode: string;
  onSelect: (index: number) => void;
  onNext: () => void;
}

export function StoryQuiz({
  question,
  index,
  total,
  selectedOption,
  isLast,
  languageCode,
  onSelect,
  onNext,
}: StoryQuizProps) {
  const { t } = useTranslation('stories');
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === question.correctIndex;

  return (
    <section className={styles.card}>
      <div className={styles.topRow}>
        <span className={styles.eyebrow}>{t('quiz.eyebrow')}</span>
        <span className={styles.counter}>
          {index + 1}/{total}
        </span>
      </div>

      <div className={styles.progressTrack} aria-hidden="true">
        <div
          className={styles.progressFill}
          style={{ width: `${((index + (isAnswered ? 1 : 0)) / total) * 100}%` }}
        />
      </div>

      <h2 className={styles.question} lang={languageCode}>
        {question.question}
      </h2>

      <div className={styles.options}>
        {question.options.map((option, optionIndex) => {
          const isOptionCorrect = optionIndex === question.correctIndex;
          const isOptionChosen = optionIndex === selectedOption;

          return (
            <button
              key={option}
              type="button"
              lang={languageCode}
              disabled={isAnswered}
              className={clsx(
                styles.option,
                isAnswered && isOptionCorrect && styles.optionCorrect,
                isAnswered &&
                  isOptionChosen &&
                  !isOptionCorrect &&
                  styles.optionWrong,
                isAnswered &&
                  !isOptionCorrect &&
                  !isOptionChosen &&
                  styles.optionMuted,
              )}
              onClick={() => onSelect(optionIndex)}
            >
              {option}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div
          className={clsx(
            styles.feedback,
            isCorrect ? styles.feedbackCorrect : styles.feedbackWrong,
          )}
          role="status"
        >
          <span className={styles.feedbackTitle}>
            {isCorrect ? t('quiz.correct') : t('quiz.wrong')}
          </span>
          <p className={styles.explanation} lang={languageCode}>
            {question.explanation}
          </p>
        </div>
      )}

      {isAnswered && (
        <button type="button" className={styles.nextButton} onClick={onNext}>
          {isLast ? t('quiz.finish') : t('quiz.next')}
        </button>
      )}
    </section>
  );
}
