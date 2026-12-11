import React, {useCallback} from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import type {CompositeScreenProps} from '@react-navigation/native';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Feather';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAppDispatch, useAppSelector} from '../../../app/store';
import type {
  FavouritesStackParamList,
  MainTabParamList,
} from '../../../navigation/types';
import {useAppTheme} from '../../../theme/useAppTheme';
import {getGridColumns} from '../../../utils/responsive';
import {ArticleCard} from '../../articles/components/ArticleCard';
import {EmptyStateView} from '../../articles/components/ArticleListStates';
import type {SpaceArticle} from '../../articles/types';
import {
  clearFavouritesThunk,
  toggleFavouriteThunk,
} from '../favouritesSlice';

type Props = CompositeScreenProps<
  NativeStackScreenProps<FavouritesStackParamList, 'FavouritesList'>,
  BottomTabScreenProps<MainTabParamList>
>;

export function FavouritesScreen({navigation}: Props) {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const {width} = useWindowDimensions();
  const columns = getGridColumns(width);

  const favourites = useAppSelector(state => state.favourites.items);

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

  const handleClearAll = useCallback(() => {
    Alert.alert(
      'Clear Favourites',
      'Remove all saved space stories from your reading list?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            dispatch(clearFavouritesThunk());
          },
        },
      ],
    );
  }, [dispatch]);

  const handleBrowseHome = useCallback(() => {
    navigation.navigate('HomeTab', {screen: 'HomeFeed'});
  }, [navigation]);

  const renderItem = useCallback(
    ({item}: {item: SpaceArticle}) => (
      <ArticleCard
        article={item}
        isFavourite
        onPress={handleOpenDetails}
        onToggleFavourite={handleToggleFavourite}
        style={columns > 1 ? styles.gridCard : undefined}
      />
    ),
    [columns, handleOpenDetails, handleToggleFavourite],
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
            <Icon name="bookmark" size={20} color={theme.colors.primary} />
            <Text
              style={[
                theme.typography.h1,
                {color: theme.colors.textPrimary, marginLeft: theme.spacing.sm},
              ]}>
              Favourites
            </Text>
          </View>
          <Text
            style={[
              theme.typography.bodySmall,
              styles.countSubtitle,
              {color: theme.colors.textSecondary},
            ]}>
            {favourites.length}{' '}
            {favourites.length === 1 ? 'saved briefing' : 'saved briefings'}
          </Text>
        </View>

        {favourites.length > 0 ? (
          <TouchableOpacity
            testID="clear-favourites-button"
            accessibilityRole="button"
            accessibilityLabel="Clear all favourites"
            onPress={handleClearAll}
            style={[
              styles.clearButton,
              {
                backgroundColor: theme.colors.dangerSoft,
                borderRadius: theme.radii.md,
                minHeight: theme.minTouchTarget,
                paddingHorizontal: theme.spacing.md,
              },
            ]}>
            <Icon name="trash-2" size={16} color={theme.colors.danger} />
            <Text
              style={[
                theme.typography.caption,
                styles.clearText,
                {
                  color: theme.colors.danger,
                  marginLeft: theme.spacing.xs,
                },
              ]}>
              Clear
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {favourites.length === 0 ? (
        <EmptyStateView
          iconName="bookmark"
          title="No favourites saved yet"
          subtitle="Bookmark space stories from Orbit Home or Details to keep them here across restarts."
          actionLabel="Explore Space News"
          onAction={handleBrowseHome}
        />
      ) : (
        <FlatList
          key={`fav-cols-${columns}`}
          testID="favourites-flatlist"
          data={favourites}
          keyExtractor={item => String(item.id)}
          numColumns={columns}
          columnWrapperStyle={columns > 1 ? styles.columnWrapper : undefined}
          renderItem={renderItem}
          contentContainerStyle={{
            padding: theme.spacing.lg,
            paddingBottom: theme.spacing.xxl,
          }}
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
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countSubtitle: {
    marginTop: 2,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearText: {
    fontWeight: '700',
  },
  columnWrapper: {
    gap: 14,
  },
  gridCard: {
    flex: 1,
  },
});
