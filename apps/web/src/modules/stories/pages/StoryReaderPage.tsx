import { useParams } from 'react-router';
import { Grid } from '../../../shared/ui';
import { useStoryComprehension } from '../hooks/use-story-comprehension';
import { useStoryPagination } from '../hooks/use-story-pagination';
import { useStoryReader } from '../hooks/use-story-reader';
import { useSetStoryReactionMutation } from '../mutations/use-story-engagement.mutation';
import { StoryCheckChooser } from '../ui/StoryCheckChooser/StoryCheckChooser';
import { StoryNotFound } from '../ui/StoryNotFound/StoryNotFound';
import { StoryOpenAnswer } from '../ui/StoryOpenAnswer/StoryOpenAnswer';
import { StoryPageNav } from '../ui/StoryPageNav/StoryPageNav';
import { StoryParagraph } from '../ui/StoryParagraph/StoryParagraph';
import { StoryQuiz } from '../ui/StoryQuiz/StoryQuiz';
import { StoryReactionsBar } from '../ui/StoryReactionsBar/StoryReactionsBar';
import { StoryReaderHeader } from '../ui/StoryReaderHeader/StoryReaderHeader';
import { StoryResultCard } from '../ui/StoryResultCard/StoryResultCard';
import { StoryWordPopover } from '../ui/StoryWordPopover/StoryWordPopover';
import styles from './StoryReaderPage.module.css';

const EMPTY_PARAGRAPHS: string[] = [];

export function StoryReaderPage() {
  const { storyId } = useParams<{ storyId: string }>();
  const reader = useStoryReader(storyId);
  const pagination = useStoryPagination(
    reader.story?.id,
    reader.story?.paragraphs ?? EMPTY_PARAGRAPHS,
  );
  const comprehension = useStoryComprehension(reader.story);
  const reactionMutation = useSetStoryReactionMutation();

  if (!reader.isLoading && !reader.story) {
    return <StoryNotFound onBack={reader.navigateBack} />;
  }

  if (!reader.story) {
    return null;
  }

  const { story } = reader;
  const { phase } = comprehension;

  const goToPage = (move: () => void) => {
    reader.clearSelection();
    move();
  };

  const handleFinishReading = () => {
    reader.clearSelection();
    comprehension.finishReading();
  };

  const handleReread = () => {
    pagination.reset();
    comprehension.backToReading();
  };

  return (
    <Grid as="main" columns={1} gap="md" className={styles.page}>
      <StoryReaderHeader
        story={story}
        speakText={pagination.currentParagraphs.join(' ')}
        onBack={reader.navigateBack}
      />

      {phase === 'reading' && (
        <>
          <article className={styles.article}>
            {pagination.isFirst && (
              <>
                {story.coverUrl && (
                  <div className={styles.coverWrap}>
                    <img src={story.coverUrl} alt="" className={styles.cover} />
                  </div>
                )}
                <h1 className={styles.title} lang={story.languageCode}>
                  {story.title}
                </h1>
              </>
            )}

            <div className={styles.body}>
              {pagination.currentParagraphs.map((paragraph) => (
                <StoryParagraph
                  key={paragraph}
                  text={paragraph}
                  languageCode={story.languageCode}
                  unknownWords={reader.unknownWordsSet}
                  vocabWords={reader.vocabWordsSet}
                  selectedWord={reader.selectedWord?.normalizedWord ?? null}
                  onSelectWord={reader.selectWord}
                />
              ))}
            </div>
          </article>

          <StoryPageNav
            pageIndex={pagination.pageIndex}
            totalPages={pagination.totalPages}
            isFirst={pagination.isFirst}
            isLast={pagination.isLast}
            onPrev={() => goToPage(pagination.goPrev)}
            onNext={() => goToPage(pagination.goNext)}
            onFinish={handleFinishReading}
          />

          {pagination.isLast && (
            <StoryReactionsBar
              activeReaction={story.reaction}
              counts={story.reactionCounts}
              disabled={reactionMutation.isPending}
              onSelect={(reaction) =>
                reactionMutation.mutate({ storyId: story.id, reaction })
              }
            />
          )}

          {reader.selectedWord && (
            <StoryWordPopover
              selected={reader.selectedWord}
              languageCode={story.languageCode}
              isLoadingTranslation={reader.isLookingUpWord}
              isSaved={reader.isSelectedWordSaved}
              isSaving={reader.isSavingWord}
              onSave={reader.saveSelectedWord}
              onLookupExternally={reader.openAddWordPage}
              onClose={reader.clearSelection}
            />
          )}
        </>
      )}

      {phase === 'choose' && (
        <StoryCheckChooser
          quizCount={story.quiz.length}
          onChoose={comprehension.chooseMode}
          onBackToText={comprehension.backToReading}
        />
      )}

      {phase === 'quiz' && comprehension.quiz.currentQuestion && (
        <StoryQuiz
          question={comprehension.quiz.currentQuestion}
          index={comprehension.quiz.index}
          total={comprehension.quiz.total}
          selectedOption={comprehension.quiz.selectedOption}
          isLast={comprehension.quiz.isLast}
          languageCode={story.languageCode}
          onSelect={comprehension.quiz.selectOption}
          onNext={comprehension.quiz.goToNextQuestion}
        />
      )}

      {phase === 'write' && (
        <StoryOpenAnswer
          prompt={story.openPrompt}
          languageCode={story.languageCode}
          value={comprehension.write.value}
          evaluation={comprehension.write.evaluation}
          canSubmit={comprehension.write.canSubmit}
          onChange={comprehension.write.setValue}
          onSubmit={comprehension.write.submit}
        />
      )}

      {phase === 'result' && comprehension.result && (
        <>
          <StoryResultCard
            result={comprehension.result}
            nextMode={comprehension.nextAvailableMode}
            onTryMode={comprehension.chooseMode}
            onReread={handleReread}
            onBackToStories={reader.navigateBack}
          />
          <StoryReactionsBar
            activeReaction={story.reaction}
            counts={story.reactionCounts}
            disabled={reactionMutation.isPending}
            onSelect={(reaction) =>
              reactionMutation.mutate({ storyId: story.id, reaction })
            }
          />
        </>
      )}
    </Grid>
  );
}
