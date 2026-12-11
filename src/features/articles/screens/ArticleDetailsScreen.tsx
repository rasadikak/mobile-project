import React, {useCallback, useEffect, useState} from 'react';
import {
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Feather';
import {useAppDispatch, useAppSelector} from '../../../app/store';
import type {
  FavouritesStackParamList,
  HomeStackParamList,
} from '../../../navigation/types';
import {useAppTheme} from '../../../theme/useAppTheme';
import {formatPublishedDate} from '../../../utils/date';
import {DETAILS_CONTENT_MAX_WIDTH} from '../../../utils/responsive';
import {toggleFavouriteThunk} from '../../favourites/favouritesSlice';
import {
  clearSelectedArticle,
  fetchArticleDetailsThunk,
} from '../articlesSlice';
import {
  ErrorStateView,
  LoadingStateView,
} from '../components/ArticleListStates';

type Props =
  | NativeStackScreenProps<HomeStackParamList, 'ArticleDetails'>
  | NativeStackScreenProps<FavouritesStackParamList, 'ArticleDetails'>;

export function ArticleDetailsScreen({route}: Props) {
  const {articleId} = route.params;
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const [imageError, setImageError] = useState(false);

  const {selectedArticle, detailStatus, detailError} = useAppSelector(
    state => state.articles,
  );
  const favourites = useAppSelector(state => state.favourites.items);

  const loadDetails = useCallback(() => {
    setImageError(false);
    dispatch(fetchArticleDetailsThunk(articleId));
  }, [articleId, dispatch]);

  useEffect(() => {
    loadDetails();
    return () => {
      dispatch(clearSelectedArticle());
    };
  }, [dispatch, loadDetails]);

  const isFavourite = favourites.some(item => item.id === articleId);

  const handleToggleFavourite = () => {
    if (selectedArticle) {
      dispatch(toggleFavouriteThunk(selectedArticle));
    }
  };

  const handleOpenExternalUrl = async () => {
    if (!selectedArticle?.url) {
      return;
    }
    try {
      const supported = await Linking.canOpenURL(selectedArticle.url);
      if (supported) {
        await Linking.openURL(selectedArticle.url);
      } else {
        Alert.alert('Cannot open link', 'This article link cannot be opened.');
      }
    } catch {
      Alert.alert('Cannot open link', 'Unable to open the external browser.');
    }
  };

  if (detailStatus === 'loading' || detailStatus === 'idle') {
    return (
      <View
        style={[
          styles.fullScreen,
          {backgroundColor: theme.colors.background},
        ]}>
        <LoadingStateView message="Loading mission briefing..." />
      </View>
    );
  }

  if (detailStatus === 'failed' || !selectedArticle) {
    return (
      <View
        style={[
          styles.fullScreen,
          {backgroundColor: theme.colors.background},
        ]}>
        <ErrorStateView
          message={detailError ?? 'Unable to load article details.'}
          onRetry={loadDetails}
        />
      </View>
    );
  }

  const authorNames =
    selectedArticle.authors.length > 0
      ? selectedArticle.authors.map(a => a.name).join(', ')
      : selectedArticle.news_site;

  const showImage = Boolean(selectedArticle.image_url) && !imageError;

  return (
    <ScrollView
      style={[styles.fullScreen, {backgroundColor: theme.colors.background}]}
      contentContainerStyle={[
        styles.scrollContent,
        {paddingBottom: theme.spacing.xxl},
      ]}>
      <View style={[styles.contentWrapper, {maxWidth: DETAILS_CONTENT_MAX_WIDTH}]}>
        <View
          style={[
            styles.heroContainer,
            {backgroundColor: theme.colors.surfaceElevated},
          ]}>
          {showImage ? (
            <Image
              source={{uri: selectedArticle.image_url}}
              style={styles.heroImage}
              resizeMode="cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <View style={styles.heroFallback}>
              <Icon name="image" size={44} color={theme.colors.textMuted} />
            </View>
          )}
        </View>

        <View style={{padding: theme.spacing.lg}}>
          <View style={[styles.badgeRow, {marginBottom: theme.spacing.md}]}>
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: theme.colors.primarySoft,
                  borderRadius: theme.radii.full,
                  paddingHorizontal: theme.spacing.md,
                  paddingVertical: theme.spacing.xs,
                },
              ]}>
              <Text
                style={[
                  theme.typography.caption,
                  styles.boldText,
                  {color: theme.colors.primary},
                ]}>
                {selectedArticle.news_site}
              </Text>
            </View>

            <View style={styles.dateRow}>
              <Icon name="calendar" size={14} color={theme.colors.textMuted} />
              <Text
                style={[
                  theme.typography.caption,
                  {color: theme.colors.textMuted, marginLeft: theme.spacing.xs},
                ]}>
                {formatPublishedDate(selectedArticle.published_at)}
              </Text>
            </View>
          </View>

          <Text
            style={[
              theme.typography.h1,
              {
                color: theme.colors.textPrimary,
                marginBottom: theme.spacing.sm,
              },
            ]}>
            {selectedArticle.title}
          </Text>

          <View style={[styles.authorRow, {marginBottom: theme.spacing.lg}]}>
            <Icon name="user" size={14} color={theme.colors.textSecondary} />
            <Text
              style={[
                theme.typography.bodySmall,
                {
                  color: theme.colors.textSecondary,
                  marginLeft: theme.spacing.xs,
                },
              ]}>
              By {authorNames}
            </Text>
          </View>

          <View
            style={[
              styles.summaryCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.md,
                padding: theme.spacing.lg,
                marginBottom: theme.spacing.lg,
              },
            ]}>
            <Text
              style={[
                theme.typography.body,
                {color: theme.colors.textPrimary},
              ]}>
              {selectedArticle.summary ||
                'No summary is available for this article. Open the source publication to read the complete report.'}
            </Text>
          </View>

          <View style={styles.actionsColumn}>
            <TouchableOpacity
              testID="details-favourite-button"
              accessibilityRole="button"
              onPress={handleToggleFavourite}
              style={[
                styles.actionButton,
                {
                  backgroundColor: isFavourite
                    ? theme.colors.primary
                    : theme.colors.surface,
                  borderColor: theme.colors.primary,
                  borderRadius: theme.radii.md,
                  minHeight: theme.minTouchTarget,
                  marginBottom: theme.spacing.md,
                },
              ]}>
              <Icon
                name="bookmark"
                size={18}
                color={
                  isFavourite ? theme.colors.onPrimary : theme.colors.primary
                }
              />
              <Text
                style={[
                  theme.typography.label,
                  {
                    color: isFavourite
                      ? theme.colors.onPrimary
                      : theme.colors.primary,
                    marginLeft: theme.spacing.sm,
                  },
                ]}>
                {isFavourite ? 'Saved in Favourites' : 'Add to Favourites'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              testID="details-open-url-button"
              accessibilityRole="button"
              onPress={handleOpenExternalUrl}
              style={[
                styles.actionButton,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radii.md,
                  minHeight: theme.minTouchTarget,
                },
              ]}>
              <Icon
                name="external-link"
                size={18}
                color={theme.colors.textPrimary}
              />
              <Text
                style={[
                  theme.typography.label,
                  {
                    color: theme.colors.textPrimary,
                    marginLeft: theme.spacing.sm,
                  },
                ]}>
                Read Full Article
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
  },
  contentWrapper: {
    width: '100%',
  },
  heroContainer: {
    width: '100%',
    height: 240,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {},
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryCard: {
    borderWidth: 1,
  },
  actionsColumn: {
    width: '100%',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
  },
  boldText: {
    fontWeight: '700',
  },
});
