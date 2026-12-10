import type {SpaceArticle} from './types';

/**
 * Merges incoming paginated articles onto existing items while guaranteeing
 * there are never duplicate article IDs even if upstream offsets shift.
 */
export function mergeUniqueArticles(
  existing: SpaceArticle[],
  incoming: SpaceArticle[],
): SpaceArticle[] {
  const seenIds = new Set<number>(existing.map(item => item.id));
  const merged = [...existing];

  for (const article of incoming) {
    if (!seenIds.has(article.id)) {
      seenIds.add(article.id);
      merged.push(article);
    }
  }

  return merged;
}

/**
 * Determines if additional pages remain available from Spaceflight News API v4.
 */
export function computeHasMore(
  nextUrl: string | null,
  loadedCount: number,
  totalCount: number,
): boolean {
  if (nextUrl === null) {
    return false;
  }
  return loadedCount < totalCount;
}
