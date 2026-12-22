import { useTranslation } from 'react-i18next';
import { Grid } from '../../../shared/ui';
import { useStoriesFeed } from '../hooks/use-stories-feed';
import { StoriesHeader } from '../ui/StoriesHeader/StoriesHeader';
import { StoryFeedCard } from '../ui/StoryFeedCard/StoryFeedCard';
import { StoryLevelTabs } from '../ui/StoryLevelTabs/StoryLevelTabs';
import styles from './StoriesPage.module.css';

export function StoriesPage() {
  const { t } = useTranslation('stories');
  const feed = useStoriesFeed();

  return (
    <Grid as="main" columns={1} gap="md" className={styles.page}>
      <div className={styles.topBar}>
        <div className={styles.topBarInner}>
          <StoriesHeader />

          <StoryLevelTabs
            activeLevel={feed.levelFilter}
            onChange={feed.setLevelFilter}
          />
        </div>
      </div>

      {feed.featuredStory && (
        <StoryFeedCard
          story={feed.featuredStory}
          variant="featured"
          onOpen={feed.openStory}
        />
      )}

      {feed.totalCount === 0 && !feed.isLoading && (
        <p className={styles.empty}>
          {feed.levelFilter === 'FAVORITES'
            ? t('feed.emptyFavorites')
            : t('feed.emptyLevel')}
        </p>
      )}

      {feed.stories.length > 0 && (
        <section className={styles.list}>
          {feed.stories.map((story) => (
            <StoryFeedCard
              key={story.id}
              story={story}
              onOpen={feed.openStory}
            />
          ))}
        </section>
      )}
    </Grid>
  );
}
