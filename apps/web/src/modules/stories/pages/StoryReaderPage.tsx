import { useNavigate, useParams } from 'react-router';
import { useStoryComprehension } from '../hooks/use-story-comprehension';
import { useStoryPagination } from '../hooks/use-story-pagination';
import type { StoryItem } from '../models/stories.interface';
import { useStoryQuery } from '../queries/use-story.query';
import { StoryCheckChooser } from '../ui/StoryCheckChooser/StoryCheckChooser';
import { StoryNotFound } from '../ui/StoryNotFound/StoryNotFound';
import { StoryOpenAnswer } from '../ui/StoryOpenAnswer/StoryOpenAnswer';
import { StoryQuiz } from '../ui/StoryQuiz/StoryQuiz';
import { StoryReactionsBar } from '../ui/StoryReactionsBar/StoryReactionsBar';
import { StoryReaderHeader } from '../ui/StoryReaderHeader/StoryReaderHeader';
import { StoryReadingView } from '../ui/StoryReadingView/StoryReadingView';
import { StoryResultCard } from '../ui/StoryResultCard/StoryResultCard';
import styles from './StoryReaderPage.module.css';

interface StoryReaderContentProps {
  story: StoryItem;
  onBack: () => void;
}

function StoryReaderContent({ story, onBack }: StoryReaderContentProps) {
  const pagination = useStoryPagination(story.id, story.paragraphs);
  const comprehension = useStoryComprehension(story);
  const { phase } = comprehension;

  const handleReread = () => {
    pagination.reset();
    comprehension.backToReading();
  };

  return (
    <main className={styles.page}>
      <StoryReaderHeader
        story={story}
        speakText={pagination.currentParagraphs.join(' ')}
        showSpeakButton={phase !== 'result'}
        onBack={onBack}
      />

      {phase === 'reading' && (
        <StoryReadingView
          story={story}
          currentParagraphs={pagination.currentParagraphs}
          pageIndex={pagination.pageIndex}
          totalPages={pagination.totalPages}
          isFirst={pagination.isFirst}
          isLast={pagination.isLast}
          onPrevPage={pagination.goPrev}
          onNextPage={pagination.goNext}
          onFinish={comprehension.finishReading}
        />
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
          isSubmitting={comprehension.write.isSubmitting}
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
            onBackToStories={onBack}
          />
          <StoryReactionsBar
            storyId={story.id}
            activeReaction={story.reaction}
            counts={story.reactionCounts}
          />
        </>
      )}
    </main>
  );
}

export function StoryReaderPage() {
  const { storyId } = useParams<{ storyId: string }>();
  const navigate = useNavigate();
  const storyQuery = useStoryQuery(storyId);
  const story = storyQuery.data ?? null;

  const navigateBack = () => {
    void navigate('/read');
  };

  if (!storyQuery.isPending && !story) {
    return <StoryNotFound onBack={navigateBack} />;
  }

  if (!story) {
    return null;
  }

  return (
    <StoryReaderContent key={story.id} story={story} onBack={navigateBack} />
  );
}
