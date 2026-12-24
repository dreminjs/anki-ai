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

  const feedback = result.feedback;
  const feedbackTips: string[] = [];
  if (feedback?.hasLowercaseI) {
    feedbackTips.push(t('result.feedbackTipLowercaseI'));
  }
  if (feedback?.needsCapitalStart) {
    feedbackTips.push(t('result.feedbackTipCapital'));
  }
  if (feedback?.needsEndPunctuation) {
    feedbackTips.push(t('result.feedbackTipPunctuation'));
  }
  if (feedback && feedback.missingTargetWords.length > 0) {
    feedbackTips.push(
      t('result.feedbackTipTargetWords', {
        words: feedback.missingTargetWords.join(', '),
      }),
    );
  }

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

      {feedback && (
        <div className={styles.feedbackBox}>
          <span className={styles.feedbackEyebrow}>
            {t('result.feedbackEyebrow')}
          </span>
          <p className={styles.feedbackHeadline}>
            {feedback.aiEvaluation
              ? feedback.aiEvaluation.praise
              : feedback.tier === 'native'
                ? t('result.feedbackNative')
                : feedback.tier === 'strong'
                  ? t('result.feedbackStrong')
                  : t('result.feedbackGood')}
          </p>

          {feedback.aiEvaluation?.nativeRewrite ? (
            <div className={styles.rewriteBlock}>
              <span className={styles.usedLabel}>
                {t('result.feedbackRewriteLabel')}
              </span>
              <blockquote className={styles.answerQuote}>
                “{feedback.aiEvaluation.nativeRewrite}”
              </blockquote>
            </div>
          ) : (
            feedback.answerText && (
              <blockquote className={styles.answerQuote}>
                “{feedback.answerText}”
              </blockquote>
            )
          )}

          {feedback.aiEvaluation &&
            feedback.aiEvaluation.corrections.length > 0 && (
              <div className={styles.correctionsBlock}>
                <span className={styles.usedLabel}>
                  {t('result.feedbackCorrectionsLabel')}
                </span>
                <ul className={styles.correctionsList}>
                  {feedback.aiEvaluation.corrections.map((item, idx) => (
                    <li
                      key={`${item.original}-${idx}`}
                      className={styles.correctionItem}
                    >
                      <div className={styles.correctionDiff}>
                        <span className={styles.correctionOriginal}>
                          {item.original}
                        </span>
                        <span aria-hidden="true">→</span>
                        <span className={styles.correctionImproved}>
                          {item.improved}
                        </span>
                      </div>
                      <span className={styles.correctionReason}>
                        {item.reason}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

          {feedback.usedWords.length > 0 && (
            <div className={styles.usedRow}>
              <span className={styles.usedLabel}>
                {t('result.feedbackUsedLabel')}
              </span>
              <div className={styles.usedList}>
                {feedback.usedWords.map((word) => (
                  <span key={word} className={styles.usedPill}>
                    {word}
                  </span>
                ))}
              </div>
            </div>
          )}

          {!feedback.aiEvaluation && feedbackTips.length > 0 && (
            <ul className={styles.tipsList}>
              {feedbackTips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          )}
        </div>
      )}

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
