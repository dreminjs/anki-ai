import clsx from 'clsx';
import { GhostMascot } from '../../../home/ui/GhostMascot';
import refreshIcon from '../PracticeChatComposer/icons/refresh.svg';
import styles from './PracticeMessageBubble.module.css';

export interface GlimQuestionBubbleProps {
  question: string;
  level: string;
  starterHint?: string | null;
  isActive?: boolean;
  onRotate?: () => void;
}

export function GlimQuestionBubble({
  question,
  level,
  starterHint,
  isActive = false,
  onRotate,
}: GlimQuestionBubbleProps) {
  return (
    <div className={styles.rowLeft}>
      <div className={styles.avatar} aria-hidden="true">
        <GhostMascot size={24} />
      </div>

      <div
        className={clsx(
          styles.glimBubble,
          isActive && styles.glimBubbleActive,
        )}
      >
        <div className={styles.metaHeader}>
          <span className={styles.senderLabel}>
            {isActive ? 'Глим · Вопрос дня' : 'Глим'}
          </span>
          <span className={styles.levelTag}>{level}</span>
        </div>

        <p className={styles.questionText} lang="en">
          {question}
        </p>

        {isActive && starterHint && (
          <p className={styles.hintText}>{starterHint}</p>
        )}

        {isActive && onRotate && (
          <button
            type="button"
            className={styles.rotateBtn}
            onClick={onRotate}
          >
            <img src={refreshIcon} alt="" width={13} height={13} aria-hidden="true" />
            Другой вопрос
          </button>
        )}
      </div>
    </div>
  );
}
