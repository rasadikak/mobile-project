export interface ArticleAuthor {
  name: string;
  socials: Record<string, string> | null;
}

export interface ArticleLaunchRef {
  launch_id: string;
  provider: string;
}

export interface ArticleEventRef {
  event_id: number;
  provider: string;
}

export interface SpaceArticle {
  id: number;
  title: string;
  authors: ArticleAuthor[];
  url: string;
  image_url: string;
  news_site: string;
  summary: string;
  published_at: string;
  updated_at: string;
  featured: boolean;
  launches: ArticleLaunchRef[];
  events: ArticleEventRef[];
}

export interface SpaceArticleListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: SpaceArticle[];
}

export type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface ArticlesState {
  items: SpaceArticle[];
  offset: number;
  totalCount: number;
  hasMore: boolean;
  initialStatus: AsyncStatus;
  loadingMore: boolean;
  refreshing: boolean;
  listError: string | null;
  loadMoreError: string | null;
  selectedArticle: SpaceArticle | null;
  detailStatus: AsyncStatus;
  detailError: string | null;
}
