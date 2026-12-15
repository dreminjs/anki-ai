import type { InputHTMLAttributes, ReactNode, Ref } from 'react';
import clsx from 'clsx';
import styles from './Input.module.css';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  label,
  hint,
  error,
  leftSlot,
  rightSlot,
  className,
  ref,
  ...props
}: InputProps) {
  return (
    <label className={styles.field}>
      {label && <span className={styles.label}>{label}</span>}
      <div className={styles.inputWrapper}>
        {leftSlot && <span className={styles.leftSlot}>{leftSlot}</span>}
        <input
          ref={ref}
          aria-invalid={Boolean(error)}
          className={clsx(
            styles.input,
            Boolean(leftSlot) && styles.inputWithLeftSlot,
            Boolean(rightSlot) && styles.inputWithRightSlot,
            error && styles.inputError,
            className,
          )}
          {...props}
        />
        {rightSlot && <span className={styles.rightSlot}>{rightSlot}</span>}
      </div>
      {error ? (
        <span role="alert" className={styles.errorText}>
          {error}
        </span>
      ) : (
        hint && <span className={styles.hintText}>{hint}</span>
      )}
    </label>
  );
}
