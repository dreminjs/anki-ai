import { useTranslation } from 'react-i18next';
import { GhostMascot } from '../../../home';
import {
  calculateQuizGain,
  WRITING_MAX_GAIN,
} from '../../helpers/skill-gain';
import type { StoryCheckMode } from '../../models/stories.interface';
import styles from './StoryCheckChooser.module.css';

export interface StoryCheckChooserProps {
  quizCount: number;
  onChoose: (mode: StoryCheckMode) => void;
  onBackToText: () => void;
}

export function StoryCheckChooser({
  quizCount,
  onChoose,
  onBackToText,
}: StoryCheckChooserProps) {
  const { t } = useTranslation('stories');

  return (
    <section className={styles.wrap}>
      <div className={styles.heading}>
        <GhostMascot size={64} />
        <h2 className={styles.title}>{t('check.title')}</h2>
        <p className={styles.subtitle}>{t('check.subtitle')}</p>
      </div>

      <button
        type="button"
        className={`${styles.option} ${styles.optionRecommended}`}
        onClick={() => onChoose('write')}
      >
        <span className={styles.badge}>{t('check.recommended')}</span>
        <span className={styles.optionTitle}>{t('check.writeTitle')}</span>
        <span className={styles.optionHint}>{t('check.writeHint')}</span>
        <span className={styles.gain}>
          {t('check.writeGain', { max: WRITING_MAX_GAIN })}
        </span>
      </button>

      <button
        type="button"
        className={styles.option}
        onClick={() => onChoose('quiz')}
      >
        <span className={styles.optionTitle}>{t('check.quizTitle')}</span>
        <span className={styles.optionHint}>
          {t('check.quizHint', { total: quizCount })}
        </span>
        <span className={styles.gainMuted}>
          {t('check.quizGain', { max: calculateQuizGain(quizCount) })}
        </span>
      </button>

      <button type="button" className={styles.backLink} onClick={onBackToText}>
        {t('check.backToText')}
      </button>
    </section>
  );
}
