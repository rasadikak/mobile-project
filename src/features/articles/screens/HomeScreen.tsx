import React, {useCallback, useEffect, useMemo} from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Feather';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAppDispatch, useAppSelector} from '../../../app/store';
import type {HomeStackParamList} from '../../../navigation/types';
import {toggleThemeModeThunk} from '../../../theme/themeSlice';
import {useAppTheme} from '../../../theme/useAppTheme';
import {getGridColumns} from '../../../utils/responsive';
import {logoutThunk} from '../../auth/authSlice';
import {toggleFavouriteThunk} from '../../favourites/favouritesSlice';
import {
  fetchInitialArticlesThunk,
  fetchMoreArticlesThunk,
  refreshArticlesThunk,
} from '../articlesSlice';
import {ArticleCard} from '../components/ArticleCard';
import {
  EmptyStateView,
  ErrorStateView,
  InfiniteScrollFooter,
  LoadingStateView,
} from '../components/ArticleListStates';
import type {SpaceArticle} from '../types';

type Props = NativeStackScreenProps<HomeStackParamList, 'HomeFeed'>;

export function HomeScreen({navigation}: Props) {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const {width} = useWindowDimensions();
  const columns = getGridColumns(width);

  const user = useAppSelector(state => state.auth.user);
  const {
    items,
    totalCount,
    hasMore,
    initialStatus,
    loadingMore,
    refreshing,
    listError,
    loadMoreError,
  } = useAppSelector(state => state.articles);
  const favourites = useAppSelector(state => state.favourites.items);

  const favouriteIds = useMemo(
    () => new Set(favourites.map(item => item.id)),
    [favourites],
  );

  useEffect(() => {
    if (initialStatus === 'idle') {
      dispatch(fetchInitialArticlesThunk());
    }
  }, [dispatch, initialStatus]);

  const handleRefresh = useCallback(() => {
    dispatch(refreshArticlesThunk());
  }, [dispatch]);

  const handleLoadMore = useCallback(() => {
    if (!loadingMore && !refreshing && hasMore && !loadMoreError) {
      dispatch(fetchMoreArticlesThunk());
    }
  }, [dispatch, hasMore, loadMoreError, loadingMore, refreshing]);

  const handleRetryInitial = useCallback(() => {
    dispatch(fetchInitialArticlesThunk());
  }, [dispatch]);

  const handleRetryMore = useCallback(() => {
    dispatch(fetchMoreArticlesThunk());
  }, [dispatch]);

  const handleOpenDetails = useCallback(
    (articleId: number) => {
      navigation.navigate('ArticleDetails', {articleId});
    },
    [navigation],
  );

  const handleToggleFavourite = useCallback(
    (article: SpaceArticle) => {
      dispatch(toggleFavouriteThunk(article));
    },
    [dispatch],
  );

  const handleToggleTheme = useCallback(() => {
    dispatch(toggleThemeModeThunk());
  }, [dispatch]);

  const handleLogout = useCallback(() => {
    Alert.alert('Sign Out', 'Do you want to sign out of Orbit?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          dispatch(logoutThunk());
        },
      },
    ]);
  }, [dispatch]);

  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim() || user.username
    : 'Explorer';

  const renderItem = useCallback(
    ({item}: {item: SpaceArticle}) => (
      <ArticleCard
        article={item}
        isFavourite={favouriteIds.has(item.id)}
        onPress={handleOpenDetails}
        onToggleFavourite={handleToggleFavourite}
        style={columns > 1 ? styles.gridCard : undefined}
      />
    ),
    [columns, favouriteIds, handleOpenDetails, handleToggleFavourite],
  );

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, {backgroundColor: theme.colors.background}]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: theme.colors.surface,
            borderBottomColor: theme.colors.border,
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.md,
          },
        ]}>
        <View style={styles.headerLeft}>
          <View style={styles.titleRow}>
            <Icon name="compass" size={20} color={theme.colors.primary} />
            <Text
              style={[
                theme.typography.h1,
                {color: theme.colors.textPrimary, marginLeft: theme.spacing.sm},
              ]}>
              Orbit
            </Text>
          </View>
          <Text
            numberOfLines={1}
            style={[
              theme.typography.bodySmall,
              styles.userSubtitle,
              {color: theme.colors.textSecondary},
            ]}>
            Hello, {displayName}
            {totalCount > 0 ? ` · ${items.length} of ${totalCount}` : ''}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            testID="theme-toggle-button"
            accessibilityRole="button"
            accessibilityLabel={
              theme.isDark ? 'Switch to light mode' : 'Switch to dark mode'
            }
            onPress={handleToggleTheme}
            style={[
              styles.iconButton,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.md,
                minWidth: theme.minTouchTarget,
                minHeight: theme.minTouchTarget,
                marginRight: theme.spacing.sm,
              },
            ]}>
            <Icon
              name={theme.isDark ? 'sun' : 'moon'}
              size={20}
              color={theme.colors.textPrimary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            testID="logout-button"
            accessibilityRole="button"
            accessibilityLabel="Sign out"
            onPress={handleLogout}
            style={[
              styles.iconButton,
              {
                backgroundColor: theme.colors.dangerSoft,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.md,
                minWidth: theme.minTouchTarget,
                minHeight: theme.minTouchTarget,
              },
            ]}>
            <Icon name="log-out" size={20} color={theme.colors.danger} />
          </TouchableOpacity>
        </View>
      </View>

      {initialStatus === 'loading' && items.length === 0 ? (
        <LoadingStateView />
      ) : initialStatus === 'failed' && items.length === 0 ? (
        <ErrorStateView
          message={listError ?? 'Could not fetch spaceflight news.'}
          onRetry={handleRetryInitial}
        />
      ) : initialStatus === 'succeeded' && items.length === 0 ? (
        <EmptyStateView
          iconName="globe"
          title="No space stories yet"
          subtitle="Pull down or tap refresh to check for new orbital updates."
          actionLabel="Refresh"
          onAction={handleRetryInitial}
        />
      ) : (
        <FlatList
          key={`feed-cols-${columns}`}
          testID="articles-flatlist"
          data={items}
          keyExtractor={item => String(item.id)}
          numColumns={columns}
          columnWrapperStyle={columns > 1 ? styles.columnWrapper : undefined}
          renderItem={renderItem}
          contentContainerStyle={{
            padding: theme.spacing.lg,
            paddingBottom: theme.spacing.xxl,
          }}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={theme.colors.primary}
              colors={[theme.colors.primary]}
            />
          }
          ListFooterComponent={
            <InfiniteScrollFooter
              loadingMore={loadingMore}
              loadMoreError={loadMoreError}
              hasMore={hasMore}
              itemCount={items.length}
              onRetryMore={handleRetryMore}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  headerLeft: {
    flex: 1,
    marginRight: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userSubtitle: {
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  columnWrapper: {
    gap: 14,
  },
  gridCard: {
    flex: 1,
  },
});
