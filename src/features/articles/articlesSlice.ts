import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import {
  ARTICLES_PAGE_SIZE,
  fetchArticleById,
  fetchArticlesPage,
} from './articlesApi';
import {computeHasMore, mergeUniqueArticles} from './paginationUtils';
import type {
  ArticlesState,
  SpaceArticle,
  SpaceArticleListResponse,
} from './types';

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

export const fetchInitialArticlesThunk = createAsyncThunk<
  SpaceArticleListResponse,
  void,
  {rejectValue: string}
>('articles/fetchInitial', async (_, {rejectWithValue}) => {
  try {
    return await fetchArticlesPage(0, ARTICLES_PAGE_SIZE);
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : 'Failed to load space news.',
    );
  }
});

export const fetchMoreArticlesThunk = createAsyncThunk<
  SpaceArticleListResponse,
  void,
  {state: {articles: ArticlesState}; rejectValue: string}
>(
  'articles/fetchMore',
  async (_, {getState, rejectWithValue}) => {
    try {
      const {offset} = getState().articles;
      return await fetchArticlesPage(offset, ARTICLES_PAGE_SIZE);
    } catch (error) {
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : 'Failed to load more articles.',
      );
    }
  },
  {
    condition: (_, {getState}) => {
      const {articles} = getState();
      if (
        articles.loadingMore ||
        articles.refreshing ||
        articles.initialStatus === 'loading' ||
        !articles.hasMore
      ) {
        return false;
      }
      return true;
    },
  },
);

export const refreshArticlesThunk = createAsyncThunk<
  SpaceArticleListResponse,
  void,
  {rejectValue: string}
>('articles/refresh', async (_, {rejectWithValue}) => {
  try {
    return await fetchArticlesPage(0, ARTICLES_PAGE_SIZE);
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : 'Failed to refresh space news.',
    );
  }
});

export const fetchArticleDetailsThunk = createAsyncThunk<
  SpaceArticle,
  number,
  {rejectValue: string}
>('articles/fetchDetails', async (articleId, {rejectWithValue}) => {
  try {
    return await fetchArticleById(articleId);
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : 'Failed to load article details.',
    );
  }
});

const articlesSlice = createSlice({
  name: 'articles',
  initialState,
  reducers: {
    clearSelectedArticle(state) {
      state.selectedArticle = null;
      state.detailStatus = 'idle';
      state.detailError = null;
    },
    resetArticlesState() {
      return initialState;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchInitialArticlesThunk.pending, state => {
        state.initialStatus = 'loading';
        state.listError = null;
        state.loadMoreError = null;
      })
      .addCase(fetchInitialArticlesThunk.fulfilled, (state, action) => {
        const results = action.payload.results;
        state.initialStatus = 'succeeded';
        state.items = mergeUniqueArticles([], results);
        state.offset = results.length;
        state.totalCount = action.payload.count;
        state.hasMore = computeHasMore(
          action.payload.next,
          state.items.length,
          action.payload.count,
        );
        state.listError = null;
      })
      .addCase(fetchInitialArticlesThunk.rejected, (state, action) => {
        state.initialStatus = 'failed';
        state.listError =
          action.payload ?? 'Could not fetch space articles. Please retry.';
      })
      .addCase(fetchMoreArticlesThunk.pending, state => {
        state.loadingMore = true;
        state.loadMoreError = null;
      })
      .addCase(fetchMoreArticlesThunk.fulfilled, (state, action) => {
        const results = action.payload.results;
        state.loadingMore = false;
        state.items = mergeUniqueArticles(state.items, results);
        state.offset += results.length;
        state.totalCount = action.payload.count;
        state.hasMore = computeHasMore(
          action.payload.next,
          state.items.length,
          action.payload.count,
        );
        state.loadMoreError = null;
      })
      .addCase(fetchMoreArticlesThunk.rejected, (state, action) => {
        state.loadingMore = false;
        state.loadMoreError =
          action.payload ?? 'Could not load more stories. Tap to retry.';
      })
      .addCase(refreshArticlesThunk.pending, state => {
        state.refreshing = true;
        state.loadMoreError = null;
      })
      .addCase(refreshArticlesThunk.fulfilled, (state, action) => {
        const results = action.payload.results;
        state.refreshing = false;
        state.initialStatus = 'succeeded';
        state.items = mergeUniqueArticles([], results);
        state.offset = results.length;
        state.totalCount = action.payload.count;
        state.hasMore = computeHasMore(
          action.payload.next,
          state.items.length,
          action.payload.count,
        );
        state.listError = null;
      })
      .addCase(refreshArticlesThunk.rejected, (state, action) => {
        state.refreshing = false;
        if (state.items.length === 0) {
          state.initialStatus = 'failed';
        }
        state.listError =
          action.payload ?? 'Could not refresh space articles.';
      })
      .addCase(fetchArticleDetailsThunk.pending, state => {
        state.detailStatus = 'loading';
        state.detailError = null;
      })
      .addCase(fetchArticleDetailsThunk.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded';
        state.selectedArticle = action.payload;
        state.detailError = null;
      })
      .addCase(fetchArticleDetailsThunk.rejected, (state, action) => {
        state.detailStatus = 'failed';
        state.detailError =
          action.payload ?? 'Could not load article details.';
      });
  },
});

export const {clearSelectedArticle, resetArticlesState} = articlesSlice.actions;
export default articlesSlice.reducer;
