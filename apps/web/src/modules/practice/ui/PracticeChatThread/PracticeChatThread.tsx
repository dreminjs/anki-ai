import { Fragment, type RefObject } from 'react';
import type {
  PracticeAnswerItem,
  PracticeQuestionItem,
} from '../../models/practice.interface';
import { MessageLoader } from '../MessageLoader/MessageLoader';
import { GlimFeedbackBubble } from '../PracticeMessageBubble/GlimFeedbackBubble';
import { GlimQuestionBubble } from '../PracticeMessageBubble/GlimQuestionBubble';
import { UserAnswerBubble } from '../PracticeMessageBubble/UserAnswerBubble';
import styles from './PracticeChatThread.module.css';

export interface PendingSubmission {
  questionText: string;
  level: string;
  answer: string;
  wordCount: number;
  createdAt: string;
}

export interface PracticeChatThreadProps {
  exchanges: PracticeAnswerItem[];
  activeQuestion: PracticeQuestionItem | null;
  pendingSubmission: PendingSubmission | null;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  canRotateQuestion: boolean;
  bottomRef: RefObject<HTMLDivElement | null>;
  onLoadMore: () => void;
  onRotateQuestion: () => void;
}

export function PracticeChatThread({
  exchanges,
  activeQuestion,
  pendingSubmission,
  hasNextPage,
  isFetchingNextPage,
  canRotateQuestion,
  bottomRef,
  onLoadMore,
  onRotateQuestion,
}: PracticeChatThreadProps) {
  return (
    <section className={styles.thread} aria-label="Переписка с Глимом">
      {hasNextPage && (
        <button
          type="button"
          className={styles.loadMoreBtn}
          disabled={isFetchingNextPage}
          onClick={onLoadMore}
        >
          {isFetchingNextPage ? 'Загружаем…' : 'Показать ранние записи'}
        </button>
      )}

      {exchanges.map((item) => (
        <Fragment key={item.id}>
          <div className={styles.exchangeGroup}>
            <GlimQuestionBubble
              question={item.questionText}
              level={item.level}
            />
            <UserAnswerBubble
              answer={item.answer}
              wordCount={item.wordCount}
              createdAt={item.createdAt}
            />
            <GlimFeedbackBubble
              answerId={item.id}
              status={item.status}
              feedback={item.feedback}
            />
          </div>
        </Fragment>
      ))}

      {pendingSubmission ? (
        <div className={styles.exchangeGroup}>
          <GlimQuestionBubble
            question={pendingSubmission.questionText}
            level={pendingSubmission.level}
          />
          <UserAnswerBubble
            answer={pendingSubmission.answer}
            wordCount={pendingSubmission.wordCount}
            createdAt={pendingSubmission.createdAt}
          />
          <MessageLoader />
        </div>
      ) : (
        activeQuestion && (
          <GlimQuestionBubble
            question={activeQuestion.question}
            level={activeQuestion.level}
            starterHint={activeQuestion.starterHint}
            isActive
            onRotate={canRotateQuestion ? onRotateQuestion : undefined}
          />
        )
      )}

      <div ref={bottomRef} className={styles.bottomAnchor} />
    </section>
  );
}
