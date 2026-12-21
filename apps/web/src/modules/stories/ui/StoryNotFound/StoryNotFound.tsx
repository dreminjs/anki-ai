import { useTranslation } from 'react-i18next';
import { Grid } from '../../../../shared/ui';
import styles from './StoryNotFound.module.css';

export interface StoryNotFoundProps {
  onBack: () => void;
}

export function StoryNotFound({ onBack }: StoryNotFoundProps) {
  const { t } = useTranslation('stories');

  return (
    <Grid as="main" columns={1} gap="md" className={styles.page}>
      <div className={styles.notFound}>
        <h1 className={styles.title}>{t('reader.notFoundTitle')}</h1>
        <button type="button" className={styles.backCta} onClick={onBack}>
          {t('reader.notFoundCta')}
        </button>
      </div>
    </Grid>
  );
}
