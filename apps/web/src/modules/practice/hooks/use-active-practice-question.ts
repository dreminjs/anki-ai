import { useCallback, useMemo, useState } from 'react';
import type {
  PracticeAnswerItem,
  PracticeQuestionItem,
} from '../models/practice.interface';

interface UseActivePracticeQuestionParams {
  questions: PracticeQuestionItem[];
  exchanges: PracticeAnswerItem[];
  preferredQuestionId?: string;
}

export function useActivePracticeQuestion({
  questions,
  exchanges,
  preferredQuestionId,
}: UseActivePracticeQuestionParams) {
  const [manualQuestionIdx, setManualQuestionIdx] = useState<number | null>(
    null,
  );

  const activeQuestion = useMemo(() => {
    if (questions.length === 0) return null;
    if (manualQuestionIdx !== null) {
      return questions[manualQuestionIdx % questions.length];
    }
    if (preferredQuestionId) {
      const matched = questions.find((q) => q.id === preferredQuestionId);
      if (matched) return matched;
    }
    const answeredIds = new Set(exchanges.map((e) => e.questionId));
    const unanswered = questions.find((q) => !answeredIds.has(q.id));
    return unanswered ?? questions[0];
  }, [questions, manualQuestionIdx, preferredQuestionId, exchanges]);

  const rotateQuestion = useCallback(() => {
    if (questions.length <= 1) return;
    const currentIdx = activeQuestion
      ? questions.findIndex((q) => q.id === activeQuestion.id)
      : 0;
    setManualQuestionIdx((currentIdx + 1) % questions.length);
  }, [questions, activeQuestion]);

  const resetManualQuestion = useCallback(() => {
    setManualQuestionIdx(null);
  }, []);

  return {
    activeQuestion,
    canRotateQuestion: questions.length > 1,
    rotateQuestion,
    resetManualQuestion,
  };
}
