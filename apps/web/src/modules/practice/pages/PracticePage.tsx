import { useMemo, useState } from 'react';
import { useLocation } from 'react-router';
import { RetryBox } from '../../../shared/ui';
import { useActiveLanguageStore } from '../../user/store/active-language.store';
import { useActivePracticeQuestion } from '../hooks/use-active-practice-question';
import { useChatAutoScroll } from '../hooks/use-chat-auto-scroll';
import { usePracticeExchanges } from '../hooks/use-practice-exchanges';
import type { PracticeRouteState } from '../models/practice.interface';
import { useSubmitPracticeAnswerMutation } from '../mutations/use-submit-practice-answer.mutation';
import { usePracticeAnswersQuery } from '../queries/use-practice-answers.query';
import { usePracticeQuestionsQuery } from '../queries/use-practice-questions.query';
import { PracticeChatComposer } from '../ui/PracticeChatComposer/PracticeChatComposer';
import { PracticeChatHeader } from '../ui/PracticeChatHeader/PracticeChatHeader';
import {
  PracticeChatThread,
  type PendingSubmission,
} from '../ui/PracticeChatThread/PracticeChatThread';
import styles from './PracticePage.module.css';

export function PracticePage() {
  const location = useLocation();
  const routeState = (location.state as PracticeRouteState | null) ?? null;
  const activeLanguageCode =
    useActiveLanguageStore((state) => state.activeLanguageCode) ?? 'en';

  const answersQuery = usePracticeAnswersQuery();
  const questionsQuery = usePracticeQuestionsQuery(activeLanguageCode);
  const submitMutation = useSubmitPracticeAnswerMutation();
  const [pendingSubmission, setPendingSubmission] =
    useState<PendingSubmission | null>(null);

  const questions = useMemo(
    () => questionsQuery.data?.items ?? [],
    [questionsQuery.data?.items],
  );
  const exchanges = usePracticeExchanges(answersQuery.data?.pages);

  const {
    activeQuestion,
    canRotateQuestion,
    rotateQuestion,
    resetManualQuestion,
  } = useActivePracticeQuestion({
    questions,
    exchanges,
    preferredQuestionId: routeState?.questionId,
  });

  const bottomRef = useChatAutoScroll(
    exchanges.length + (pendingSubmission ? 1 : 0),
    Boolean(activeQuestion || pendingSubmission),
  );

  const handleSend = (text: string) => {
    if (!activeQuestion) return;
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

    setPendingSubmission({
      questionText: activeQuestion.question,
      level: activeQuestion.level,
      answer: text,
      wordCount,
      createdAt: new Date().toISOString(),
    });

    submitMutation.mutate(
      { questionId: activeQuestion.id, answer: text },
      {
        onSuccess: resetManualQuestion,
        onSettled: () => setPendingSubmission(null),
      },
    );
  };

  return (
    <main className={styles.page}>
      <PracticeChatHeader />

      {answersQuery.isPending && (
        <div className={styles.skeleton} aria-busy="true" />
      )}

      {!answersQuery.isPending && answersQuery.isError && (
        <RetryBox
          message="Не удалось загрузить переписку."
          retryLabel="Повторить"
          onRetry={() => void answersQuery.refetch()}
        />
      )}

      {!answersQuery.isPending && !answersQuery.isError && (
        <PracticeChatThread
          exchanges={exchanges}
          activeQuestion={activeQuestion}
          pendingSubmission={pendingSubmission}
          hasNextPage={Boolean(answersQuery.hasNextPage)}
          isFetchingNextPage={answersQuery.isFetchingNextPage}
          canRotateQuestion={canRotateQuestion}
          bottomRef={bottomRef}
          onLoadMore={() => void answersQuery.fetchNextPage()}
          onRotateQuestion={rotateQuestion}
        />
      )}

      <PracticeChatComposer
        disabled={!activeQuestion || Boolean(pendingSubmission)}
        isSending={submitMutation.isPending}
        autoStartVoice={Boolean(routeState?.autoVoice)}
        onSend={handleSend}
      />
    </main>
  );
}
