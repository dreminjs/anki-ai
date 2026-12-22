import { AddWordHeader } from '../AddWordHeader';
import { WordSearchInput } from '../WordSearchInput';
import styles from './AddWordTop.module.css';

export interface AddWordTopProps {
  targetLanguageCode: string;
  onTargetLanguageChange: (code: string) => void;
  onBack: () => void;
  query: string;
  onQueryChange: (value: string) => void;
}

export function AddWordTop({
  targetLanguageCode,
  onTargetLanguageChange,
  onBack,
  query,
  onQueryChange,
}: AddWordTopProps) {
  return (
    <div className={styles.top}>
      <div className={styles.inner}>
        <AddWordHeader
          targetLanguageCode={targetLanguageCode}
          onTargetLanguageChange={onTargetLanguageChange}
          onBack={onBack}
        />
        <WordSearchInput
          value={query}
          onChange={onQueryChange}
          debounceMs={1750}
        />
      </div>
    </div>
  );
}
