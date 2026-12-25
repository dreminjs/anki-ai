import styles from './PracticeChatHeader.module.css';

export interface PracticeChatHeaderProps {
  title?: string;
  subtitle?: string;
}

export function PracticeChatHeader({
  title = 'Дневник',
  subtitle = 'Переписка с Глимом и разбор ответов',
}: PracticeChatHeaderProps) {
  return (
    <header className={styles.topBar}>
      <div className={styles.topBarInner}>
        <div className={styles.headerText}>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>
      </div>
    </header>
  );
}
