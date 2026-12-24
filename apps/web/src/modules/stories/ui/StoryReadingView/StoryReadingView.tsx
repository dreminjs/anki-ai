import { useStoryWordSelection } from '../../hooks/use-story-word-selection';
import type { StoryItem } from '../../models/stories.interface';
import { StoryPageNav } from '../StoryPageNav/StoryPageNav';
import { StoryParagraph } from '../StoryParagraph/StoryParagraph';
import { StoryReactionsBar } from '../StoryReactionsBar/StoryReactionsBar';
import { StoryWordPopover } from '../StoryWordPopover/StoryWordPopover';
import styles from './StoryReadingView.module.css';

export interface StoryReadingViewProps {
  story: StoryItem;
  currentParagraphs: string[];
  pageIndex: number;
  totalPages: number;
  isFirst: boolean;
  isLast: boolean;
  onPrevPage: () => void;
  onNextPage: () => void;
  onFinish: () => void;
}

export function StoryReadingView({
  story,
  currentParagraphs,
  pageIndex,
  totalPages,
  isFirst,
  isLast,
  onPrevPage,
  onNextPage,
  onFinish,
}: StoryReadingViewProps) {
  const words = useStoryWordSelection(story);

  const goToPage = (move: () => void) => {
    words.clearSelection();
    move();
  };

  const handleFinishReading = () => {
    words.clearSelection();
    onFinish();
  };

  return (
    <div className={styles.reading}>
      <article className={styles.article}>
        {isFirst && (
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
          {currentParagraphs.map((paragraph) => (
            <StoryParagraph
              key={paragraph}
              text={paragraph}
              languageCode={story.languageCode}
              unknownWords={words.unknownWordsSet}
              vocabWords={words.vocabWordsSet}
              selectedWord={words.selectedWord?.normalizedWord ?? null}
              onSelectWord={words.selectWord}
            />
          ))}
        </div>
      </article>

      {isLast && (
        <StoryReactionsBar
          storyId={story.id}
          activeReaction={story.reaction}
          counts={story.reactionCounts}
        />
      )}

      <StoryPageNav
        pageIndex={pageIndex}
        totalPages={totalPages}
        isFirst={isFirst}
        isLast={isLast}
        onPrev={() => goToPage(onPrevPage)}
        onNext={() => goToPage(onNextPage)}
        onFinish={handleFinishReading}
      />

      {words.selectedWord && (
        <StoryWordPopover
          selected={words.selectedWord}
          languageCode={story.languageCode}
          isLoadingTranslation={words.isLookingUpWord}
          isSaved={words.isSelectedWordSaved}
          isSaving={words.isSavingWord}
          onSave={words.saveSelectedWord}
          onLookupExternally={words.openAddWordPage}
          onClose={words.clearSelection}
        />
      )}
    </div>
  );
}
