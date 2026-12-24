import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import type {
  OpenAnswerEvaluation,
  StoryOpenPrompt,
} from '../../models/stories.interface';
import styles from './StoryOpenAnswer.module.css';

export interface StoryOpenAnswerProps {
  prompt: StoryOpenPrompt;
  languageCode: string;
  value: string;
  evaluation: OpenAnswerEvaluation | null;
  canSubmit: boolean;
  isSubmitting?: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function StoryOpenAnswer({
  prompt,
  languageCode,
  value,
  evaluation,
  canSubmit,
  isSubmitting = false,
  onChange,
  onSubmit,
}: StoryOpenAnswerProps) {
  const { t } = useTranslation('stories');
  const usedWords = new Set(evaluation?.usedWords ?? []);

  return (
    <section className={styles.card}>
      <span className={styles.eyebrow}>{t('write.eyebrow')}</span>

      <h2 className={styles.question} lang={languageCode}>
        {prompt.question}
      </h2>

      <p className={styles.hint}>
        {t('write.hint', { min: prompt.minWords })}
      </p>

      <div className={styles.chips}>
        {prompt.targetWords.map((word) => (
          <span
            key={word}
            lang={languageCode}
            className={clsx(styles.chip, usedWords.has(word) && styles.chipUsed)}
          >
            {word}
          </span>
        ))}
      </div>

      <textarea
        className={styles.textarea}
        lang={languageCode}
        rows={7}
        value={value}
        placeholder={t('write.placeholder')}
        onChange={(event) => onChange(event.target.value)}
      />

      <div className={styles.metaRow}>
        <span
          className={clsx(
            styles.wordCount,
            evaluation?.meetsMinimum && styles.wordCountDone,
          )}
        >
          {t('write.wordCount', {
            current: evaluation?.wordCount ?? 0,
            min: prompt.minWords,
          })}
        </span>
        <span className={styles.gainPreview}>
          {t('write.gainPreview', { gain: evaluation?.gain ?? 0 })}
        </span>
      </div>

      <button
        type="button"
        className={styles.submitButton}
        disabled={!canSubmit || isSubmitting}
        onClick={onSubmit}
      >
        {isSubmitting ? t('write.submitting') : t('write.submit')}
      </button>
    </section>
  );
}
