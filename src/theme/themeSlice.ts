import {createAsyncThunk, createSlice, type PayloadAction} from '@reduxjs/toolkit';
import {
  loadThemeModeFromStorage,
  saveThemeModeToStorage,
} from '../services/localStorage';
import type {ThemeMode} from './tokens';

export interface ThemeState {
  mode: ThemeMode;
  hydrated: boolean;
}

const initialState: ThemeState = {
  mode: 'dark',
  hydrated: false,
};

export const loadThemeModeThunk = createAsyncThunk<ThemeMode>(
  'theme/loadMode',
  async () => {
    const stored = await loadThemeModeFromStorage();
    return stored ?? 'dark';
  },
);

export const toggleThemeModeThunk = createAsyncThunk<
  ThemeMode,
  void,
  {state: {theme: ThemeState}}
>('theme/toggleMode', async (_, {getState}) => {
  const nextMode: ThemeMode =
    getState().theme.mode === 'dark' ? 'light' : 'dark';
  await saveThemeModeToStorage(nextMode);
  return nextMode;
});

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(loadThemeModeThunk.fulfilled, (state, action) => {
        state.mode = action.payload;
        state.hydrated = true;
      })
      .addCase(loadThemeModeThunk.rejected, state => {
        state.hydrated = true;
      })
      .addCase(toggleThemeModeThunk.fulfilled, (state, action) => {
        state.mode = action.payload;
      });
  },
});

export const {setThemeMode} = themeSlice.actions;
export default themeSlice.reducer;
