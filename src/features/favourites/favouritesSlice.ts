import {createAsyncThunk, createSlice, type PayloadAction} from '@reduxjs/toolkit';
import {
  clearFavouritesFromStorage,
  loadFavouritesFromStorage,
  saveFavouritesToStorage,
} from '../../services/localStorage';
import type {SpaceArticle} from '../articles/types';
import type {FavouritesState} from './types';

const initialState: FavouritesState = {
  items: [],
  hydrated: false,
};

export const loadFavouritesThunk = createAsyncThunk<SpaceArticle[]>(
  'favourites/load',
  async () => {
    return loadFavouritesFromStorage();
  },
);

export const toggleFavouriteThunk = createAsyncThunk<
  SpaceArticle[],
  SpaceArticle,
  {state: {favourites: FavouritesState}}
>('favourites/toggle', async (article, {getState}) => {
  const current = getState().favourites.items;
  const exists = current.some(item => item.id === article.id);
  const updated = exists
    ? current.filter(item => item.id !== article.id)
    : [article, ...current];

  await saveFavouritesToStorage(updated);
  return updated;
});

export const removeFavouriteThunk = createAsyncThunk<
  SpaceArticle[],
  number,
  {state: {favourites: FavouritesState}}
>('favourites/remove', async (articleId, {getState}) => {
  const updated = getState().favourites.items.filter(
    item => item.id !== articleId,
  );
  await saveFavouritesToStorage(updated);
  return updated;
});

export const clearFavouritesThunk = createAsyncThunk(
  'favourites/clear',
  async () => {
    await clearFavouritesFromStorage();
    return [] as SpaceArticle[];
  },
);

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    toggleFavouriteSync(state, action: PayloadAction<SpaceArticle>) {
      const exists = state.items.some(item => item.id === action.payload.id);
      if (exists) {
        state.items = state.items.filter(item => item.id !== action.payload.id);
      } else {
        state.items = [action.payload, ...state.items];
      }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(loadFavouritesThunk.fulfilled, (state, action) => {
        state.items = action.payload;
        state.hydrated = true;
      })
      .addCase(loadFavouritesThunk.rejected, state => {
        state.hydrated = true;
      })
      .addCase(toggleFavouriteThunk.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(removeFavouriteThunk.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(clearFavouritesThunk.fulfilled, state => {
        state.items = [];
      });
  },
});

export const {toggleFavouriteSync} = favouritesSlice.actions;
export default favouritesSlice.reducer;
