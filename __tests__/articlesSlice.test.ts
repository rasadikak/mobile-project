import articlesReducer, {
  clearSelectedArticle,
  fetchArticleDetailsThunk,
  fetchInitialArticlesThunk,
  fetchMoreArticlesThunk,
  refreshArticlesThunk,
} from '../src/features/articles/articlesSlice';
import type {
  ArticlesState,
  SpaceArticle,
} from '../src/features/articles/types';

function createArticle(id: number): SpaceArticle {
  return {
    id,
    title: `Launch Update ${id}`,
    authors: [{name: 'Orbit Editorial', socials: null}],
    url: `https://example.com/${id}`,
    image_url: `https://example.com/${id}.png`,
    news_site: 'NASA Spaceflight',
    summary: `Briefing ${id}`,
    published_at: '2026-12-10T01:00:00Z',
    updated_at: '2026-12-10T01:00:00Z',
    featured: false,
    launches: [],
    events: [],
  };
}

describe('articlesSlice reducer', () => {
  const initialState: ArticlesState = {
    items: [],
    offset: 0,
    totalCount: 0,
    hasMore: true,
    initialStatus: 'idle',
    loadingMore: false,
    refreshing: false,
    listError: null,
    loadMoreError: null,
    selectedArticle: null,
    detailStatus: 'idle',
    detailError: null,
  };

  it('loads initial page and computes pagination state', () => {
    const page1 = [createArticle(1), createArticle(2)];
    const state = articlesReducer(
      initialState,
      fetchInitialArticlesThunk.fulfilled(
        {
          count: 10,
          next: 'https://api.spaceflightnewsapi.net/v4/articles/?offset=2',
          previous: null,
          results: page1,
        },
        'req-1',
      ),
    );

    expect(state.initialStatus).toBe('succeeded');
    expect(state.items.map(i => i.id)).toEqual([1, 2]);
    expect(state.offset).toBe(2);
    expect(state.hasMore).toBe(true);
  });

  it('appends next page without duplicates on infinite scroll', () => {
    const loadedState: ArticlesState = {
      ...initialState,
      items: [createArticle(1), createArticle(2)],
      offset: 2,
      totalCount: 4,
      initialStatus: 'succeeded',
    };

    const nextState = articlesReducer(
      loadedState,
      fetchMoreArticlesThunk.fulfilled(
        {
          count: 4,
          next: null,
          previous: null,
          results: [createArticle(2), createArticle(3), createArticle(4)],
        },
        'req-2',
      ),
    );

    expect(nextState.items.map(i => i.id)).toEqual([1, 2, 3, 4]);
    expect(nextState.hasMore).toBe(false);
    expect(nextState.loadingMore).toBe(false);
  });

  it('replaces items cleanly on pull-to-refresh', () => {
    const oldState: ArticlesState = {
      ...initialState,
      items: [createArticle(1), createArticle(2)],
      offset: 2,
      totalCount: 10,
      initialStatus: 'succeeded',
    };

    const refreshed = articlesReducer(
      oldState,
      refreshArticlesThunk.fulfilled(
        {
          count: 11,
          next: 'https://api.spaceflightnewsapi.net/v4/articles/?offset=2',
          previous: null,
          results: [createArticle(99), createArticle(1)],
        },
        'req-3',
      ),
    );

    expect(refreshed.items.map(i => i.id)).toEqual([99, 1]);
    expect(refreshed.offset).toBe(2);
    expect(refreshed.refreshing).toBe(false);
  });

  it('stores and clears selected article details', () => {
    const article = createArticle(42);
    const loaded = articlesReducer(
      initialState,
      fetchArticleDetailsThunk.fulfilled(article, 'req-4', 42),
    );
    expect(loaded.detailStatus).toBe('succeeded');
    expect(loaded.selectedArticle?.id).toBe(42);

    const cleared = articlesReducer(loaded, clearSelectedArticle());
    expect(cleared.selectedArticle).toBeNull();
    expect(cleared.detailStatus).toBe('idle');
  });
});
