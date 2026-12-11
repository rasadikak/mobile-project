import themeReducer, {
  loadThemeModeThunk,
  setThemeMode,
  toggleThemeModeThunk,
} from '../src/theme/themeSlice';

describe('themeSlice reducer', () => {
  const initialState = {mode: 'dark' as const, hydrated: false};

  it('hydrates stored theme mode', () => {
    const next = themeReducer(
      initialState,
      loadThemeModeThunk.fulfilled('light', 'req-theme'),
    );
    expect(next.mode).toBe('light');
    expect(next.hydrated).toBe(true);
  });

  it('updates mode on toggleThemeModeThunk.fulfilled', () => {
    const next = themeReducer(
      initialState,
      toggleThemeModeThunk.fulfilled('light', 'req-toggle'),
    );
    expect(next.mode).toBe('light');
  });

  it('sets mode synchronously with setThemeMode', () => {
    const next = themeReducer(initialState, setThemeMode('light'));
    expect(next.mode).toBe('light');
  });
});
