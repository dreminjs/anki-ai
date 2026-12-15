import type { ReactNode, Ref, SelectHTMLAttributes } from 'react';
import clsx from 'clsx';
import { chevronDownIcon } from '../icons';
import fieldStyles from '../Input/Input.module.css';
import styles from './Select.module.css';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options?: SelectOption[];
  placeholder?: string;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
  ref?: Ref<HTMLSelectElement>;
}

export function Select({
  label,
  hint,
  error,
  options,
  placeholder,
  leftSlot,
  rightSlot,
  className,
  children,
  ref,
  ...props
}: SelectProps) {
  const trailingSlot = rightSlot ?? (
    <img src={chevronDownIcon} alt="" width={18} height={18} />
  );

  return (
    <label className={fieldStyles.field}>
      {label && <span className={fieldStyles.label}>{label}</span>}
      <div className={fieldStyles.inputWrapper}>
        {leftSlot && (
          <span
            className={clsx(fieldStyles.leftSlot, styles.slotNonInteractive)}
          >
            {leftSlot}
          </span>
        )}
        <select
          ref={ref}
          aria-invalid={Boolean(error)}
          className={clsx(
            fieldStyles.input,
            styles.select,
            Boolean(leftSlot) && fieldStyles.inputWithLeftSlot,
            fieldStyles.inputWithRightSlot,
            error && fieldStyles.inputError,
            className,
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options
            ? options.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                >
                  {option.label}
                </option>
              ))
            : children}
        </select>
        <span
          className={clsx(fieldStyles.rightSlot, styles.slotNonInteractive)}
        >
          {trailingSlot}
        </span>
      </div>
      {error ? (
        <span role="alert" className={fieldStyles.errorText}>
          {error}
        </span>
      ) : (
        hint && <span className={fieldStyles.hintText}>{hint}</span>
      )}
    </label>
  );
}
