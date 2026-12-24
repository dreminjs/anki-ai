import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { apiClient } from '../../../infra/api';
import type { PendingLevelVerdict } from '../../models/home.interface';
import { GhostMascot } from '../GhostMascot';
import styles from './CalibrationVerdictBanner.module.css';

export interface CalibrationVerdictBannerProps {
  verdict: PendingLevelVerdict;
}

export function CalibrationVerdictBanner({
  verdict,
}: CalibrationVerdictBannerProps) {
  const { t } = useTranslation('home');
  const queryClient = useQueryClient();

  const acknowledgeMutation = useMutation({
    mutationFn: async (assessmentId: string) => {
      await apiClient.post(`/progress/assessments/${assessmentId}/acknowledge`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['home', 'overview'] });
      void queryClient.invalidateQueries({ queryKey: ['progress', 'overview'] });
      void queryClient.invalidateQueries({ queryKey: ['user', 'languages'] });
    },
  });

  return (
    <aside className={styles.banner} aria-live="polite">
      <GhostMascot size={46} className={styles.mascot} />
      <div className={styles.body}>
        <span className={styles.eyebrow}>{t('progress.verdictEyebrow')}</span>
        <p className={styles.text}>{verdict.verdictSummary}</p>
        <button
          type="button"
          className={styles.button}
          disabled={acknowledgeMutation.isPending}
          onClick={() => acknowledgeMutation.mutate(verdict.id)}
        >
          {t('progress.verdictAcknowledge')}
        </button>
      </div>
    </aside>
  );
}
