import type {NavigatorScreenParams} from '@react-navigation/native';

export type AuthStackParamList = {
  Login: {prefilledUsername?: string} | undefined;
  Register: undefined;
};

export type HomeStackParamList = {
  HomeFeed: undefined;
  ArticleDetails: {articleId: number};
};

export type FavouritesStackParamList = {
  FavouritesList: undefined;
  ArticleDetails: {articleId: number};
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
};
