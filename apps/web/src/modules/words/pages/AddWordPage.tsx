import { Grid } from '../../../shared/ui';
import { useAddWordFlow } from '../hooks/use-add-word-flow';
import {
  AddWordFooter,
  AddWordTop,
  CustomMeaningSheet,
  WordBreakdownCard,
  WordEmptyState,
  WordMeaningsList,
  WordStatusBanner,
} from '../ui';
import styles from './AddWordPage.module.css';

export function AddWordPage() {
  const flow = useAddWordFlow();

  return (
    <Grid columns={1} gap="md" className={styles.page}>
      <AddWordTop
        targetLanguageCode={flow.targetLanguageCode}
        onTargetLanguageChange={flow.setTargetLanguageCode}
        onBack={flow.navigateBack}
        query={flow.query}
        onQueryChange={flow.setQuery}
      />

      <Grid as="main" columns={1} gap="md">
        {!flow.showResults ? (
          <WordEmptyState onSelectWord={flow.setQuery} />
        ) : (
          <>
            <WordStatusBanner
              resolvedWord={flow.resolvedWord}
              targetLanguageCode={flow.targetLanguageCode}
              frequencyLabel={flow.frequencyLabel}
              selectedCount={flow.totalSelectedCount}
              totalCount={flow.totalAvailableCount}
              isFetching={flow.isFetching}
              isError={flow.isError}
              typoSuggestion={
                flow.lookupResult?.valid === 'TYPO'
                  ? flow.lookupResult.output
                  : null
              }
              isInvalid={flow.lookupResult?.valid === 'INVALID'}
              onAcceptTypo={flow.setQuery}
            />

            {flow.lookupResult?.wordBreakdown && (
              <WordBreakdownCard
                breakdown={flow.lookupResult.wordBreakdown}
                targetLanguageCode={flow.targetLanguageCode}
                onSelectCollocation={flow.addCollocationMeaning}
                onLookupCollocation={flow.setQuery}
              />
            )}

            <WordMeaningsList
              resolvedWord={flow.resolvedWord}
              targetLanguageCode={flow.targetLanguageCode}
              direction={flow.lookupResult?.direction ?? null}
              meanings={flow.meanings}
            />

            <AddWordFooter
              submitLabel={flow.submitLabel}
              isSubmitDisabled={
                flow.totalSelectedCount === 0 || flow.isSubmitting
              }
              onOpenCustomSheet={flow.openCustomSheet}
              onSubmit={() => void flow.handleSaveSelected()}
            />
          </>
        )}
      </Grid>

      <CustomMeaningSheet
        isOpen={flow.isCustomSheetOpen}
        word={flow.resolvedWord}
        targetLanguageCode={flow.targetLanguageCode}
        onAdd={(payload) =>
          flow.addCustomMeaning(flow.resolvedWord, payload)
        }
        onClose={flow.closeCustomSheet}
      />
    </Grid>
  );
}
