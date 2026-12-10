import AsyncStorage from '@react-native-async-storage/async-storage';
import type {SpaceArticle} from '../features/articles/types';
import type {ThemeMode} from '../theme/tokens';

const STORAGE_KEYS = {
  FAVOURITES: '@orbit/favourites_v1',
  THEME_MODE: '@orbit/theme_mode_v1',
} as const;

export async function loadFavouritesFromStorage(): Promise<SpaceArticle[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.FAVOURITES);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SpaceArticle[]) : [];
  } catch {
    return [];
  }
}

export async function saveFavouritesToStorage(
  items: SpaceArticle[],
): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.FAVOURITES, JSON.stringify(items));
}

export async function clearFavouritesFromStorage(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.FAVOURITES);
}

export async function loadThemeModeFromStorage(): Promise<ThemeMode | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.THEME_MODE);
    if (raw === 'light' || raw === 'dark') {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveThemeModeToStorage(mode: ThemeMode): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, mode);
}
