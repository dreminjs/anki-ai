import { useTranslation } from 'react-i18next';
import { GhostMascot } from '../../../home';
import { WRITING_MAX_GAIN } from '../../helpers/skill-gain';
import type {
  StoryCheckMode,
  StorySkillResult,
} from '../../models/stories.interface';
import styles from './StoryResultCard.module.css';

export interface StoryResultCardProps {
  result: StorySkillResult;
  nextMode: StoryCheckMode | null;
  onTryMode: (mode: StoryCheckMode) => void;
  onReread: () => void;
  onBackToStories: () => void;
}

export function StoryResultCard({
  result,
  nextMode,
  onTryMode,
  onReread,
  onBackToStories,
}: StoryResultCardProps) {
  const { t } = useTranslation('stories');
  const fillPercent =
    result.maxGain > 0 ? (result.gain / result.maxGain) * 100 : 0;

  return (
    <section className={styles.card}>
      <GhostMascot size={72} />
      <h2 className={styles.title}>{t('result.title')}</h2>

      <div className={styles.gainBlock}>
        <span className={styles.gainValue}>+{result.gain}</span>
        <span className={styles.gainLabel}>
          {result.skill === 'writing'
            ? t('result.writingSkill')
            : t('result.readingSkill')}
        </span>
      </div>

      <div className={styles.meter} aria-hidden="true">
        <div className={styles.meterFill} style={{ width: `${fillPercent}%` }} />
      </div>

      <p className={styles.detail}>
        {result.mode === 'quiz'
          ? t('result.quizDetail', {
              correct: result.correctCount ?? 0,
              total: result.totalCount ?? 0,
            })
          : t('result.writeDetail', {
              words: result.wordCount ?? 0,
              used: result.usedWords?.length ?? 0,
            })}
      </p>

      {nextMode === 'write' && (
        <p className={styles.tip}>
          {t('result.writeTip', { max: WRITING_MAX_GAIN })}
        </p>
      )}

      <div className={styles.actions}>
        {nextMode && (
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => onTryMode(nextMode)}
          >
            {nextMode === 'write' ? t('result.tryWrite') : t('result.tryQuiz')}
          </button>
        )}
        <button
          type="button"
          className={nextMode ? styles.secondaryButton : styles.primaryButton}
          onClick={onBackToStories}
        >
          {t('result.backToStories')}
        </button>
        <button type="button" className={styles.ghostButton} onClick={onReread}>
          {t('result.reread')}
        </button>
      </div>
    </section>
  );
}
