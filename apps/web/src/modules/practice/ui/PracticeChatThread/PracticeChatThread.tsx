import { Fragment, type RefObject } from 'react';
import type {
  PracticeAnswerItem,
  PracticeQuestionItem,
} from '../../models/practice.interface';
import { GlimFeedbackBubble } from '../PracticeMessageBubble/GlimFeedbackBubble';
import { GlimQuestionBubble } from '../PracticeMessageBubble/GlimQuestionBubble';
import { UserAnswerBubble } from '../PracticeMessageBubble/UserAnswerBubble';
import styles from './PracticeChatThread.module.css';

export interface PracticeChatThreadProps {
  exchanges: PracticeAnswerItem[];
  activeQuestion: PracticeQuestionItem | null;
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

      {activeQuestion && (
        <GlimQuestionBubble
          question={activeQuestion.question}
          level={activeQuestion.level}
          starterHint={activeQuestion.starterHint}
          isActive
          onRotate={canRotateQuestion ? onRotateQuestion : undefined}
        />
      )}

      <div ref={bottomRef} className={styles.bottomAnchor} />
    </section>
  );
}
