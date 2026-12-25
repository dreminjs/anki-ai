import styles from './PracticeMessageBubble.module.css';

export interface UserAnswerBubbleProps {
  answer: string;
  wordCount: number;
  createdAt: string;
}

function formatChatTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function UserAnswerBubble({
  answer,
  wordCount,
  createdAt,
}: UserAnswerBubbleProps) {
  return (
    <div className={styles.rowRight}>
      <div className={styles.userBubble}>
        <p className={styles.userText} lang="en">
          {answer}
        </p>
      </div>
      <span className={styles.userMeta}>
        {wordCount} сл. · {formatChatTime(createdAt)}
      </span>
    </div>
  );
}
