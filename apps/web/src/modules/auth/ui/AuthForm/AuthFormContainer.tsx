import type { ReactNode } from 'react';
import styles from './AuthForm.module.css';

interface AuthFormContainerProps {
  header?: ReactNode;
  children?: ReactNode;
}

export function AuthFormContainer({
  header,
  children,
}: AuthFormContainerProps) {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        {header}
        {children}
      </section>
    </main>
  );
}
