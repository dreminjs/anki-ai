import { useEffect, useId, useState } from 'react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Input, Select } from '../../../../shared/ui';
import { notify } from '../../../notifications';
import { DEFAULT_TARGET_LANGUAGES } from '../../helpers/words.mock';
import { useDebouncedValue } from '../../hooks/use-debounced-value';
import type { WordMeaningOption } from '../../models/words.interface';
import { useAddCardMutation } from '../../queries/use-add-card.mutation';
import { useCheckWordQuery } from '../../queries/use-check-word.query';
import styles from './AddWordForm.module.css';

export interface AddWordFormProps {
  defaultTargetLanguageCode?: string;
  nativeLanguageCode?: string;
  onSuccess?: () => void;
}

export function AddWordForm({
  defaultTargetLanguageCode = 'en',
  nativeLanguageCode = 'ru',
  onSuccess,
}: AddWordFormProps) {
  const { t } = useTranslation('words');
  const navigate = useNavigate();
  const exampleId = useId();

  const [targetLanguageCode, setTargetLanguageCode] = useState(
    defaultTargetLanguageCode,
  );
  const [word, setWord] = useState('');
  const [translation, setTranslation] = useState('');
  const [example, setExample] = useState('');

  const [isTranslationManual, setIsTranslationManual] = useState(false);
  const [selectedMeaning, setSelectedMeaning] =
    useState<WordMeaningOption | null>(null);
  const [wordError, setWordError] = useState<string | undefined>();
  const [translationError, setTranslationError] = useState<string | undefined>();

  const debouncedWord = useDebouncedValue(word.trim(), 380);

  const { data: lookupResult, isFetching } = useCheckWordQuery({
    content: debouncedWord,
    targetLanguageCode,
    nativeLanguageCode,
  });

  const { mutateAsync: addCard, isPending: isSubmitting } =
    useAddCardMutation();

  const meaningOptions = lookupResult?.translations ?? [];
  const primaryMeaning = meaningOptions[0] ?? null;

  // Auto-fill native translation as soon as phrase lookup returns
  useEffect(() => {
    if (!debouncedWord) {
      setSelectedMeaning(null);
      if (!isTranslationManual) {
        setTranslation('');
      }
      return;
    }

    if (!lookupResult) return;

    if (primaryMeaning) {
      setSelectedMeaning((prev) => prev ?? primaryMeaning);
      if (!isTranslationManual) {
        setTranslation(primaryMeaning.translation);
        setTranslationError(undefined);
      }
    }
  }, [debouncedWord, lookupResult, primaryMeaning, isTranslationManual]);

  const handleWordChange = (nextValue: string) => {
    setWord(nextValue);
    setWordError(undefined);
    setSelectedMeaning(null);

    if (!nextValue.trim()) {
      setIsTranslationManual(false);
      setTranslation('');
    }
  };

  const handleSelectMeaning = (option: WordMeaningOption) => {
    setSelectedMeaning(option);
    setTranslation(option.translation);
    setIsTranslationManual(false);
    setTranslationError(undefined);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const trimmedWord = word.trim();
    const trimmedTranslation = translation.trim();

    if (!trimmedWord) {
      setWordError(t('addWord.validation.wordRequired'));
      return;
    }
    if (!trimmedTranslation) {
      setTranslationError(t('addWord.validation.translationRequired'));
      return;
    }

    try {
      await addCard({
        targetLanguageCode,
        word: selectedMeaning?.word || lookupResult?.output || trimmedWord,
        translation: trimmedTranslation,
        example: example.trim(),
        selectedMeaningId: selectedMeaning?.id,
        partOfSpeech: selectedMeaning?.partOfSpeech,
      });

      notify.success(t('addWord.successToast', { word: trimmedWord }));

      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/');
      }
    } catch {
      notify.error(t('addWord.errorToast'));
    }
  };

  const targetLangLabel = t(
    `addWord.languages.${targetLanguageCode}` as 'addWord.languages.en',
  );
  const nativeLangLabel = t(
    `addWord.languages.${nativeLanguageCode}` as 'addWord.languages.ru',
  );

  const languageSelectOptions = DEFAULT_TARGET_LANGUAGES.map((lang) => ({
    value: lang.code,
    label: t(`addWord.languages.${lang.code}` as 'addWord.languages.en'),
  }));

  const activeMeaning = selectedMeaning ?? primaryMeaning;
  const suggestedExample = activeMeaning?.example?.trim();

  let wordHint: string | undefined;
  if (isFetching && debouncedWord.length >= 2) {
    wordHint = t('addWord.wordHintLoading');
  } else if (lookupResult?.valid === 'TYPO' && lookupResult.output) {
    wordHint = t('addWord.wordHintTypo', { suggestion: lookupResult.output });
  } else if (lookupResult?.valid === 'INVALID' && debouncedWord.length >= 2) {
    wordHint = t('addWord.wordHintInvalid');
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.languageRow}>
        <Select
          label={t('addWord.targetLanguageLabel')}
          value={targetLanguageCode}
          options={languageSelectOptions}
          onChange={(event) => {
            setTargetLanguageCode(event.target.value);
            setSelectedMeaning(null);
            setIsTranslationManual(false);
          }}
        />
      </div>

      {/* Input 1: Phrase / word in target language */}
      <Input
        label={t('addWord.wordLabel', { language: targetLangLabel })}
        placeholder={t('addWord.wordPlaceholder')}
        value={word}
        lang={targetLanguageCode}
        autoFocus
        error={wordError}
        hint={wordHint}
        onChange={(event) => handleWordChange(event.target.value)}
      />

      {meaningOptions.length > 1 && (
        <div className={styles.meaningsBlock}>
          <span className={styles.meaningsLabel}>
            {t('addWord.meaningsTitle')}
          </span>
          <div className={styles.meaningsList}>
            {meaningOptions.map((option, idx) => {
              const isSelected =
                activeMeaning?.translation === option.translation &&
                activeMeaning?.partOfSpeech === option.partOfSpeech;

              return (
                <button
                  key={`${option.translation}-${idx}`}
                  type="button"
                  className={clsx(
                    styles.meaningChip,
                    isSelected && styles.meaningChipActive,
                  )}
                  onClick={() => handleSelectMeaning(option)}
                >
                  <span>{option.translation}</span>
                  <span className={styles.meaningLevel}>{option.cefrLevel}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Input 2: Native language translation (auto-filled, editable) */}
      <Input
        label={t('addWord.translationLabel', { language: nativeLangLabel })}
        placeholder={t('addWord.translationPlaceholder')}
        value={translation}
        error={translationError}
        rightSlot={
          !isTranslationManual && Boolean(translation.trim()) ? (
            <span className={styles.autoBadge}>
              {t('addWord.translationAutoTag')}
            </span>
          ) : undefined
        }
        onChange={(event) => {
          setTranslation(event.target.value);
          setIsTranslationManual(true);
          setTranslationError(undefined);
        }}
      />

      {/* Input 3: User's own example sentence */}
      <div className={styles.exampleField}>
        <div className={styles.exampleLabelRow}>
          <label htmlFor={exampleId} className={styles.exampleLabel}>
            {t('addWord.exampleLabel')}
          </label>
          <span className={styles.optionalTag}>
            {t('addWord.exampleOptional')}
          </span>
        </div>

        <textarea
          id={exampleId}
          rows={3}
          lang={targetLanguageCode}
          value={example}
          placeholder={t('addWord.examplePlaceholder')}
          className={styles.textarea}
          onChange={(event) => setExample(event.target.value)}
        />

        {suggestedExample && example.trim() !== suggestedExample && (
          <button
            type="button"
            className={styles.suggestExampleButton}
            onClick={() => setExample(suggestedExample)}
          >
            + {t('addWord.exampleUseSuggested')}: «{suggestedExample}»
          </button>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className={styles.submitButton}
      >
        {isSubmitting ? t('addWord.submitting') : t('addWord.submit')}
      </button>
    </form>
  );
}
