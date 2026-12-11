import favouritesReducer, {
  clearFavouritesThunk,
  loadFavouritesThunk,
  toggleFavouriteSync,
} from '../src/features/favourites/favouritesSlice';
import type {SpaceArticle} from '../src/features/articles/types';

function makeArticle(id: number): SpaceArticle {
  return {
    id,
    title: `Space Story ${id}`,
    authors: [],
    url: `https://example.com/${id}`,
    image_url: `https://example.com/${id}.jpg`,
    news_site: 'SpaceNews',
    summary: `Summary ${id}`,
    published_at: '2026-12-10T00:00:00Z',
    updated_at: '2026-12-10T00:00:00Z',
    featured: false,
    launches: [],
    events: [],
  };
}

describe('favouritesSlice reducer', () => {
  const initialState = {items: [], hydrated: false};

  it('hydrates persisted favourites from storage', () => {
    const saved = [makeArticle(10), makeArticle(20)];
    const state = favouritesReducer(
      initialState,
      loadFavouritesThunk.fulfilled(saved, 'req-load'),
    );

    expect(state.hydrated).toBe(true);
    expect(state.items.map(item => item.id)).toEqual([10, 20]);
  });

  it('adds and removes an article with toggleFavouriteSync', () => {
    const article = makeArticle(5);
    const added = favouritesReducer(initialState, toggleFavouriteSync(article));
    expect(added.items).toHaveLength(1);
    expect(added.items[0].id).toBe(5);

    const removed = favouritesReducer(added, toggleFavouriteSync(article));
    expect(removed.items).toHaveLength(0);
  });

  it('clears all favourites when clearFavouritesThunk fulfills', () => {
    const populated = {items: [makeArticle(1), makeArticle(2)], hydrated: true};
    const cleared = favouritesReducer(
      populated,
      clearFavouritesThunk.fulfilled([], 'req-clear'),
    );
    expect(cleared.items).toEqual([]);
  });
});
