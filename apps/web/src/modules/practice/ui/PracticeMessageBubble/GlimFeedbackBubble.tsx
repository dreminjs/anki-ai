import type {
  AnswerFeedback,
  AnswerReviewStatus,
} from '../../models/practice.interface';
import { GlimAvatar } from './GlimAvatar';
import styles from './PracticeMessageBubble.module.css';

export interface GlimFeedbackBubbleProps {
  answerId: string;
  status: AnswerReviewStatus;
  feedback: AnswerFeedback | null;
}

export function GlimFeedbackBubble({
  status,
  feedback,
}: GlimFeedbackBubbleProps) {
  if (status === 'PENDING') {
    return (
      <div className={styles.rowLeft}>
        <GlimAvatar show phase="writing" />
        <div className={styles.glimBubble}>
          <div className={styles.typingRow} aria-live="polite">
            <span className={styles.dots} aria-hidden="true">
              <span className={styles.dot} />
              <span className={styles.dot} />
              <span className={styles.dot} />
            </span>
            <span>Читаю и проверяю ответ…</span>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'FAILED') {
    return (
      <div className={styles.rowLeft}>
        <GlimAvatar show />
        <div className={styles.glimBubble}>
          <p className={styles.failedNote}>
            Не получилось разобрать этот ответ. Попробуй отправить ещё раз.
          </p>
        </div>
      </div>
    );
  }

  if (status !== 'READY' || !feedback) {
    return null;
  }

  let hasShownAvatar = false;
  const takeAvatar = () => {
    if (hasShownAvatar) return false;
    hasShownAvatar = true;
    return true;
  };

  return (
    <div className={styles.glimStack}>
      {feedback.summary && (
        <div className={styles.rowLeft}>
          <GlimAvatar show={takeAvatar()} />
          <div className={styles.glimBubble}>
            <p className={styles.summary}>{feedback.summary}</p>
          </div>
        </div>
      )}

      {feedback.corrections.map((corr, idx) => (
        <div key={`${corr.before}-${idx}`} className={styles.rowLeft}>
          <GlimAvatar show={takeAvatar()} />
          <div className={styles.glimBubble}>
            <div className={styles.correctionDiff}>
              <span className={styles.before} lang="en">
                {corr.before}
              </span>
              <span className={styles.arrow} aria-hidden="true">
                →
              </span>
              <span className={styles.after} lang="en">
                {corr.after}
              </span>
            </div>
            {corr.note && <span className={styles.note}>{corr.note}</span>}
          </div>
        </div>
      ))}

      {feedback.nativeRewrite && (
        <div className={styles.rowLeft}>
          <GlimAvatar show={takeAvatar()} />
          <div className={styles.glimBubble}>
            <span className={styles.sectionLabel}>Как сказал бы носитель</span>
            <p className={styles.rewrite} lang="en">
              {feedback.nativeRewrite}
            </p>
          </div>
        </div>
      )}

      {feedback.praisedPhrases.length > 0 && (
        <div className={styles.rowLeft}>
          <GlimAvatar show={takeAvatar()} />
          <div className={styles.glimBubble}>
            <span className={styles.sectionLabel}>Хорошие фразы</span>
            <div className={styles.chips}>
              {feedback.praisedPhrases.map((phrase) => (
                <span key={phrase} className={styles.chip} lang="en">
                  {phrase}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
