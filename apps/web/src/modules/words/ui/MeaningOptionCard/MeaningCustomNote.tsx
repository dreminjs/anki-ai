import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { pencilIcon } from '../../../../shared/ui';
import styles from './MeaningOptionCard.module.css';

export interface MeaningCustomNoteProps {
  targetLanguageCode: string;
  customExample?: string;
  onSave: (nextExample: string) => void;
}

export function MeaningCustomNote({
  targetLanguageCode,
  customExample,
  onSave,
}: MeaningCustomNoteProps) {
  const { t } = useTranslation('words');
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(customExample ?? '');

  const handleSave = () => {
    onSave(draft.trim());
    setIsEditing(false);
  };

  return (
    <div className={styles.noteArea}>
      {isEditing ? (
        <div className={styles.noteEditor}>
          <textarea
            rows={2}
            lang={targetLanguageCode}
            value={draft}
            placeholder={t('addWord.meaning.customExamplePlaceholder')}
            className={styles.noteTextarea}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button
            type="button"
            className={styles.noteSaveButton}
            onClick={handleSave}
          >
            {t('addWord.meaning.customExampleSave')}
          </button>
        </div>
      ) : customExample ? (
        <button
          type="button"
          className={styles.userNoteBox}
          aria-label={t('addWord.meaning.editCustomExampleAria')}
          onClick={() => {
            setDraft(customExample);
            setIsEditing(true);
          }}
        >
          <span className={styles.userNoteText} lang={targetLanguageCode}>
            {customExample}
          </span>
          <img
            src={pencilIcon}
            alt=""
            width={14}
            height={14}
            aria-hidden="true"
            className={styles.editIcon}
          />
        </button>
      ) : (
        <button
          type="button"
          className={styles.addNoteChip}
          onClick={() => {
            setDraft('');
            setIsEditing(true);
          }}
        >
          {t('addWord.meaning.addCustomExample')}
        </button>
      )}
    </div>
  );
}
