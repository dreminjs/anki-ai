import { Link } from 'react-router';
import styles from './AuthForm.module.css';

interface AuthFormFooterProps {
  prompt: string;
  linkLabel: string;
  to: string;
}

export function AuthFormFooter({
  prompt,
  linkLabel,
  to,
}: AuthFormFooterProps) {
  return (
    <p className={styles.footer}>
      {prompt}
      <Link to={to} className={styles.link}>
        {linkLabel}
      </Link>
    </p>
  );
}
