import {
  computeHasMore,
  mergeUniqueArticles,
} from '../src/features/articles/paginationUtils';
import type {SpaceArticle} from '../src/features/articles/types';

function makeArticle(id: number): SpaceArticle {
  return {
    id,
    title: `Mission Report #${id}`,
    authors: [{name: 'Orbit Desk', socials: null}],
    url: `https://example.com/articles/${id}`,
    image_url: `https://example.com/images/${id}.jpg`,
    news_site: 'Spaceflight Now',
    summary: `Summary for article ${id}`,
    published_at: '2026-12-10T00:00:00Z',
    updated_at: '2026-12-10T00:00:00Z',
    featured: false,
    launches: [],
    events: [],
  };
}

describe('paginationUtils', () => {
  describe('mergeUniqueArticles', () => {
    it('appends new articles without duplicating existing IDs', () => {
      const page1 = [makeArticle(101), makeArticle(102), makeArticle(103)];
      const page2WithOverlap = [
        makeArticle(102),
        makeArticle(103),
        makeArticle(104),
      ];

      const merged = mergeUniqueArticles(page1, page2WithOverlap);
      expect(merged.map(item => item.id)).toEqual([101, 102, 103, 104]);
    });

    it('handles empty existing list', () => {
      const merged = mergeUniqueArticles([], [makeArticle(1), makeArticle(1)]);
      expect(merged.map(item => item.id)).toEqual([1]);
    });
  });

  describe('computeHasMore', () => {
    it('returns false when nextUrl is null', () => {
      expect(computeHasMore(null, 12, 100)).toBe(false);
    });

    it('returns true when nextUrl exists and loadedCount is below totalCount', () => {
      expect(
        computeHasMore(
          'https://api.spaceflightnewsapi.net/v4/articles/?limit=12&offset=12',
          12,
          100,
        ),
      ).toBe(true);
    });

    it('returns false when all items have been loaded', () => {
      expect(
        computeHasMore(
          'https://api.spaceflightnewsapi.net/v4/articles/?limit=12&offset=24',
          24,
          24,
        ),
      ).toBe(false);
    });
  });
});
