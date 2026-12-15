import type { InputHTMLAttributes, Ref } from 'react';
import clsx from 'clsx';
import styles from './AuthForm.module.css';

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  ref?: Ref<HTMLInputElement>;
}

export function AuthInput({
  label,
  error,
  className,
  ref,
  ...props
}: AuthInputProps) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <input
        ref={ref}
        aria-invalid={Boolean(error)}
        className={clsx(styles.input, error && styles.inputError, className)}
        {...props}
      />
      {error && (
        <span role="alert" className={styles.errorText}>
          {error}
        </span>
      )}
    </label>
  );
}
