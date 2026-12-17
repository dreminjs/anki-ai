import { useTranslation } from 'react-i18next';
import { RetryBox } from '../../../../shared/ui';
import {
  useExcludedCardIdsSet,
  useGetCardPackQuery,
  useIsPackSelected,
  useSelectedCardIdsSet,
  useTogglePackCard,
} from '../../../card-packs';
import { useOnboardingDraft } from '../../../user';
import { useCardPackStats, useCardPackTitle } from '../../hooks';
import { AuthFormContainer } from '../AuthForm';
import { CardPackDetailFooter } from './CardPackDetailFooter';
import { CardPackDetailHeader } from './CardPackDetailHeader';
import { CardPackDetailSkeleton } from './CardPackDetailSkeleton';
import { CardPackWordList } from './CardPackWordList';
import styles from './CardPackDetail.module.css';

export interface CardPackDetailFormProps {
  packId: string;
  isSubmitting?: boolean;
  onDone: (activeCardIds: string[]) => void;
}

export function CardPackDetailForm({
  packId,
  isSubmitting = false,
  onDone,
}: CardPackDetailFormProps) {
  const { t } = useTranslation('auth');
  const { dailyRepeatWordsLimit } = useOnboardingDraft();

  const {
    data: pack,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useGetCardPackQuery(packId);

  const title = useCardPackTitle(pack);
  const isPackSelected = useIsPackSelected(packId);
  const selectedCardIdsSet = useSelectedCardIdsSet();
  const excludedCardIdsSet = useExcludedCardIdsSet();
  const togglePackCard = useTogglePackCard();
  const { activeCount, skippedCount } = useCardPackStats(packId, pack?.cards);

  const handleDone = () => {
    const activeCardIds = (pack?.cards ?? [])
      .map((card) => card.id)
      .filter((cardId) =>
        isPackSelected
          ? !excludedCardIdsSet.has(cardId)
          : selectedCardIdsSet.has(cardId),
      );
    onDone(activeCardIds);
  };

  return (
    <AuthFormContainer
      header={
        <CardPackDetailHeader
          pack={pack}
          title={title}
          skippedCount={skippedCount}
        />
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
            onToggleCard={(cardId) => togglePackCard(cardId, isPackSelected)}
          />
        )}

        <CardPackDetailFooter
          activeCount={activeCount}
          dailyLimit={dailyRepeatWordsLimit || 10}
          isSubmitting={isSubmitting}
          onDone={handleDone}
        />
      </div>
    </AuthFormContainer>
  );
}
