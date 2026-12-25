import { useState } from 'react';
import { useReportTranslationMutation } from '../../queries/use-report-translation.mutation';
import flagIcon from './flag.svg';
import styles from './ReportTranslationControl.module.css';

export interface ReportTranslationControlProps {
  cardId: string;
}

export function ReportTranslationControl({
  cardId,
}: ReportTranslationControlProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [note, setNote] = useState('');
  const reportMutation = useReportTranslationMutation();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    reportMutation.mutate(
      { cardId, note },
      {
        onSuccess: () => {
          setNote('');
          setIsOpen(false);
        },
      },
    );
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        className={styles.reportBtn}
        onClick={() => setIsOpen(true)}
      >
        <img src={flagIcon} alt="" width={14} height={14} aria-hidden="true" />
        <span>Неточный перевод</span>
      </button>
    );
  }

  return (
    <form className={styles.reportForm} onSubmit={handleSubmit}>
      <input
        type="text"
        value={note}
        maxLength={300}
        disabled={reportMutation.isPending}
        placeholder="Что не так? (необязательно, напр. «слишком дословно»)"
        className={styles.reportInput}
        onChange={(event) => setNote(event.target.value)}
      />
      <div className={styles.reportActions}>
        <button
          type="button"
          className={styles.cancelBtn}
          disabled={reportMutation.isPending}
          onClick={() => setIsOpen(false)}
        >
          Отмена
        </button>
        <button
          type="submit"
          className={styles.submitBtn}
          disabled={reportMutation.isPending}
        >
          {reportMutation.isPending ? 'Переформулируем…' : 'Переформулировать'}
        </button>
      </div>
    </form>
  );
}
