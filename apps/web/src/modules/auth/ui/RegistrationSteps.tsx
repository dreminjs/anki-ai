import clsx from 'clsx';
import { authFormStyles as styles } from './AuthForm';

interface RegistrationStepsProps {
  total: number;
  current: number;
}

export function RegistrationSteps({ total, current }: RegistrationStepsProps) {
  return (
    <div className={styles.steps} aria-hidden="true">
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={clsx(
            styles.stepDot,
            index <= current && styles.stepDotActive,
          )}
        />
      ))}
    </div>
  );
}
