import { useState } from 'react';
import { Input, type InputProps } from '../../../../shared/ui';
import eyeIcon from './eye.svg';
import eyeOffIcon from './eye-off.svg';
import styles from './AuthForm.module.css';

export type AuthInputProps = InputProps;

export function AuthInput({
  type,
  rightSlot,
  ...props
}: AuthInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword
    ? showPassword
      ? 'text'
      : 'password'
    : type;

  const passwordToggle = isPassword ? (
    <button
      type="button"
      className={styles.passwordToggle}
      aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
      onClick={() => setShowPassword((prev) => !prev)}
    >
      <img
        src={showPassword ? eyeOffIcon : eyeIcon}
        alt=""
        width={20}
        height={20}
      />
    </button>
  ) : null;

  return (
    <Input
      type={resolvedType}
      rightSlot={rightSlot ?? passwordToggle}
      {...props}
    />
  );
}
