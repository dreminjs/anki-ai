import { useInfiniteQuery } from '@tanstack/react-query';
import { apiClient } from '../../infra/api';
import { GhostMascot } from '../../home';
import { Grid, RetryBox } from '../../../shared/ui';
import styles from './PracticePage.module.css';

interface AnswerCorrection {
  before: string;
  after: string;
  note: string;
}

interface PracticeAnswerItem {
  id: string;
  questionId: string;
  questionText: string;
  level: string;
  answer: string;
  wordCount: number;
  status: 'PENDING' | 'READY' | 'FAILED';
  feedback: {
    summary: string;
    corrections: AnswerCorrection[];
    nativeRewrite: string;
    praisedPhrases: string[];
  } | null;
  createdAt: string;
}

interface PracticeAnswersPage {
  items: PracticeAnswerItem[];
  nextCursor: string | null;
  hasMore: boolean;
}

export function PracticePage() {
  const answersQuery = useInfiniteQuery({
    queryKey: ['practice', 'answers'],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => {
      const { data } = await apiClient.get<PracticeAnswersPage>(
        '/questions/answers',
        {
          params: pageParam ? { cursor: pageParam } : undefined,
        },
      );
      return data;
    },
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? (lastPage.nextCursor ?? undefined) : undefined,
    refetchInterval: (query) => {
      const hasPending = query.state.data?.pages.some((page) =>
        page.items.some((item) => item.status === 'PENDING'),
      );
      return hasPending ? 2500 : false;
    },
  });

  const items = answersQuery.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <Grid as="main" columns={1} gap="md" className={styles.page}>
      <div className={styles.topBar}>
        <div className={styles.topBarInner}>
          <header className={styles.header}>
            <h1 className={styles.title}>Практика</h1>
            <p className={styles.subtitle}>
              Твои ответы на «Вопрос дня» и зелёная ручка Глима
            </p>
          </header>
        </div>
      </div>

      {answersQuery.isPending && (
        <div className={styles.skeleton} aria-busy="true" />
      )}

      {!answersQuery.isPending && answersQuery.isError && (
        <RetryBox
          message="Не удалось загрузить историю ответов."
          retryLabel="Повторить"
          onRetry={() => void answersQuery.refetch()}
        />
      )}

      {!answersQuery.isPending && !answersQuery.isError && items.length === 0 && (
        <section className={styles.emptyCard}>
          <GhostMascot size={72} />
          <h2 className={styles.emptyTitle}>Пока нет записей</h2>
          <p className={styles.emptyHint}>
            Ответь на «Вопрос дня» на главной — здесь появится разбор с
            исправлениями и естественной версией.
          </p>
        </section>
      )}

      {!answersQuery.isPending && !answersQuery.isError && items.length > 0 && (
        <section className={styles.list}>
          {items.map((item) => (
            <article key={item.id} className={styles.card}>
              <div className={styles.metaRow}>
                <span className={styles.levelBadge}>{item.level}</span>
                <span className={styles.meta}>
                  {item.wordCount} сл. ·{' '}
                  {new Date(item.createdAt).toLocaleDateString('ru-RU')}
                </span>
              </div>

              <h2 className={styles.question} lang="en">
                {item.questionText}
              </h2>

              <p className={styles.answer} lang="en">
                {item.answer}
              </p>

              {item.status === 'PENDING' && (
                <p className={styles.pendingNote}>Глим проверяет ответ…</p>
              )}

              {item.status === 'READY' && item.feedback && (
                <div className={styles.feedbackBlock}>
                  <p className={styles.summary}>{item.feedback.summary}</p>

                  {item.feedback.corrections.length > 0 && (
                    <div className={styles.subBlock}>
                      <span className={styles.subLabel}>Исправления</span>
                      {item.feedback.corrections.map((corr, idx) => (
                        <div key={idx} className={styles.correctionRow}>
                          <span className={styles.before}>{corr.before}</span>
                          <span>→</span>
                          <span className={styles.after}>{corr.after}</span>
                          <span className={styles.note}>{corr.note}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {item.feedback.nativeRewrite && (
                    <div className={styles.subBlock}>
                      <span className={styles.subLabel}>
                        Как сказал бы носитель
                      </span>
                      <p className={styles.rewrite} lang="en">
                        {item.feedback.nativeRewrite}
                      </p>
                    </div>
                  )}

                  {item.feedback.praisedPhrases.length > 0 && (
                    <div className={styles.chips}>
                      {item.feedback.praisedPhrases.map((phrase) => (
                        <span key={phrase} className={styles.chip} lang="en">
                          {phrase}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </article>
          ))}
        </section>
      )}
    </Grid>
  );
}
