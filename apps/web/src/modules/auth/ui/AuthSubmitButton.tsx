import type { ButtonHTMLAttributes } from 'react';
import clsx from 'clsx';
import styles from './auth-common.module.css';

export type AuthSubmitButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export function AuthSubmitButton({
  type = 'submit',
  className,
  children,
  ...props
}: AuthSubmitButtonProps) {
  return (
    <button
      type={type}
      className={clsx(styles.submitButton, className)}
      {...props}
    >
      {children}
    </button>
  );
}
