import { useTranslation } from 'react-i18next';
import type { CardPackDetail } from '../../../card-packs';
import { AuthFormHeader } from '../AuthForm';
import { CardPackDetailTopMeta } from './CardPackDetailTopMeta';
import styles from './CardPackDetail.module.css';

export interface CardPackDetailHeaderProps {
  pack?: Pick<CardPackDetail, 'level' | 'wordsCount'>;
  title: string;
  skippedCount: number;
}

export function CardPackDetailHeader({
  pack,
  title,
  skippedCount,
}: CardPackDetailHeaderProps) {
  const { t } = useTranslation('auth');

  return (
    <div className={styles.container}>
      {pack && (
        <CardPackDetailTopMeta
          level={pack.level}
          wordsCount={pack.wordsCount}
          skippedCount={skippedCount}
        />
      )}
      <AuthFormHeader
        title={title}
        subtitle={t('form.packDetail.subtitle')}
      />
    </div>
  );
}
