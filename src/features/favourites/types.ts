import type {SpaceArticle} from '../articles/types';

export interface FavouritesState {
  items: SpaceArticle[];
  hydrated: boolean;
}
