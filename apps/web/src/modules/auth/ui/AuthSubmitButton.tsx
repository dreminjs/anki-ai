import type { ButtonHTMLAttributes } from 'react';
import clsx from 'clsx';
import styles from './auth-common.module.css';

export interface AuthSubmitButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
}

export function AuthSubmitButton({
  type = 'submit',
  className,
  disabled,
  isLoading = false,
  children,
  ...props
}: AuthSubmitButtonProps) {
  return (
    <button
      type={type}
      className={clsx(styles.submitButton, className)}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {isLoading && <span className={styles.submitSpinner} aria-hidden="true" />}
      <span>{children}</span>
    </button>
  );
}
