import { useTranslation } from 'react-i18next';
import { RetryBox } from '../../../../shared/ui';
import { useCardPackDetail } from '../../hooks';
import { AuthFormContainer, AuthFormHeader } from '../AuthForm';
import { CardPackDetailFooter } from './CardPackDetailFooter';
import { CardPackDetailSkeleton } from './CardPackDetailSkeleton';
import { CardPackDetailTopMeta } from './CardPackDetailTopMeta';
import { CardPackWordList } from './CardPackWordList';
import styles from './CardPackDetail.module.css';

export interface CardPackDetailFormProps {
  packId: string;
  onDone: () => void;
}

export function CardPackDetailForm({
  packId,
  onDone,
}: CardPackDetailFormProps) {
  const { t } = useTranslation('auth');
  const {
    pack,
    title,
    isLoading,
    isError,
    isFetching,
    refetch,
    isPackSelected,
    selectedCardIdsSet,
    excludedCardIdsSet,
    activeCount,
    skippedCount,
    dailyLimit,
    handleToggleCard,
  } = useCardPackDetail(packId);

  return (
    <AuthFormContainer
      header={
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
      }
    >
      <div className={styles.container}>
        {isLoading && <CardPackDetailSkeleton />}

        {isError && (
          <RetryBox
            message={t('form.packDetail.error')}
            retryLabel={t('form.packDetail.retry')}
            isRetrying={isFetching}
            onRetry={() => refetch()}
          />
        )}

        {!isLoading && !isError && (!pack || pack.cards.length === 0) && (
          <div className={styles.stateBox}>{t('form.packDetail.empty')}</div>
        )}

        {!isLoading && !isError && pack && pack.cards.length > 0 && (
          <CardPackWordList
            cards={pack.cards}
            isPackSelected={isPackSelected}
            selectedCardIds={selectedCardIdsSet}
            excludedCardIds={excludedCardIdsSet}
            onToggleCard={handleToggleCard}
          />
        )}

        <CardPackDetailFooter
          activeCount={activeCount}
          dailyLimit={dailyLimit}
          onDone={onDone}
        />
      </div>
    </AuthFormContainer>
  );
}
