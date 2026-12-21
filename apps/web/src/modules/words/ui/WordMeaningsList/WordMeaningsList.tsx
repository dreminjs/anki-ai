import type { WordMeaningOption } from '../../models/words.interface';
import {
  useCustomExamplesByIdx,
  useCustomMeanings,
  useSelectedCustomIds,
  useSelectedIndices,
  useSetMeaningCustomExample,
  useToggleCustomMeaning,
  useToggleMeaningIndex,
  useUpdateCustomMeaningExample,
} from '../../store';
import { MeaningOptionCard } from '../MeaningOptionCard';
import styles from './WordMeaningsList.module.css';

export interface WordMeaningsListProps {
  resolvedWord: string;
  targetLanguageCode: string;
  meanings: WordMeaningOption[];
}

export function WordMeaningsList({
  resolvedWord,
  targetLanguageCode,
  meanings,
}: WordMeaningsListProps) {
  const selectedIndices = useSelectedIndices();
  const customExamplesByIdx = useCustomExamplesByIdx();
  const customMeanings = useCustomMeanings();
  const selectedCustomIds = useSelectedCustomIds();

  const toggleMeaning = useToggleMeaningIndex();
  const saveMeaningExample = useSetMeaningCustomExample();
  const toggleCustomMeaning = useToggleCustomMeaning();
  const saveCustomMeaningExample = useUpdateCustomMeaningExample();

  if (meanings.length === 0 && customMeanings.length === 0) {
    return null;
  }

  return (
    <div className={styles.cardsList}>
      {meanings.map((option, idx) => (
        <MeaningOptionCard
          key={option.id ?? `${option.word}-${option.translation}-${idx}`}
          word={option.word}
          targetLanguageCode={targetLanguageCode}
          translation={option.translation}
          partOfSpeech={option.partOfSpeech}
          cefrLevel={option.cefrLevel}
          explanation={option.explanation}
          example={option.example}
          customExample={customExamplesByIdx[idx]}
          isSelected={selectedIndices.includes(idx)}
          onToggle={() => toggleMeaning(idx)}
          onSaveCustomExample={(nextExample) =>
            saveMeaningExample(idx, nextExample)
          }
        />
      ))}

      {customMeanings.map((item) => (
        <MeaningOptionCard
          key={item.tempId}
          word={item.word}
          targetLanguageCode={targetLanguageCode}
          translation={
            item.word.toLowerCase() !== resolvedWord.toLowerCase()
              ? `${item.word} — ${item.translation}`
              : item.translation
          }
          customExample={item.example}
          isSelected={selectedCustomIds.includes(item.tempId)}
          isCustomMeaning
          onToggle={() => toggleCustomMeaning(item.tempId)}
          onSaveCustomExample={(nextExample) =>
            saveCustomMeaningExample(item.tempId, nextExample)
          }
        />
      ))}
    </div>
  );
}
