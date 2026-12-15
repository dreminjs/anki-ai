import type { ReactNode } from 'react';
import styles from './AuthForm.module.css';

interface AuthFormContainerProps {
  topSlot?: ReactNode;
  header?: ReactNode;
  children?: ReactNode;
}

export function AuthFormContainer({
  topSlot,
  header,
  children,
}: AuthFormContainerProps) {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        {topSlot}
        {header}
        {children}
      </section>
    </main>
  );
}
