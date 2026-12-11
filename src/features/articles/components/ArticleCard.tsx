import React, {useState} from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {useAppTheme} from '../../../theme/useAppTheme';
import {formatPublishedDate} from '../../../utils/date';
import type {SpaceArticle} from '../types';

interface ArticleCardProps {
  article: SpaceArticle;
  isFavourite: boolean;
  onPress: (articleId: number) => void;
  onToggleFavourite: (article: SpaceArticle) => void;
  style?: StyleProp<ViewStyle>;
}

export function ArticleCard({
  article,
  isFavourite,
  onPress,
  onToggleFavourite,
  style,
}: ArticleCardProps) {
  const theme = useAppTheme();
  const [imageError, setImageError] = useState(false);

  const showImage = Boolean(article.image_url) && !imageError;

  return (
    <TouchableOpacity
      testID={`article-card-${article.id}`}
      accessibilityRole="button"
      activeOpacity={0.85}
      onPress={() => onPress(article.id)}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.lg,
        },
        style,
      ]}>
      <View
        style={[
          styles.imageContainer,
          {backgroundColor: theme.colors.surfaceElevated},
        ]}>
        {showImage ? (
          <Image
            source={{uri: article.image_url}}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <View style={styles.imageFallback}>
            <Icon name="image" size={32} color={theme.colors.textMuted} />
          </View>
        )}

        <View style={styles.topOverlayRow}>
          <View
            style={[
              styles.sourceBadge,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.radii.full,
                paddingHorizontal: theme.spacing.md,
                paddingVertical: theme.spacing.xs,
              },
            ]}>
            <Text
              numberOfLines={1}
              style={[
                theme.typography.caption,
                styles.boldText,
                {color: theme.colors.primary},
              ]}>
              {article.news_site}
            </Text>
          </View>

          <TouchableOpacity
            testID={`favourite-toggle-${article.id}`}
            accessibilityRole="button"
            accessibilityLabel={
              isFavourite ? 'Remove from favourites' : 'Add to favourites'
            }
            onPress={() => onToggleFavourite(article)}
            hitSlop={{top: 4, bottom: 4, left: 4, right: 4}}
            style={[
              styles.favouriteButton,
              {
                backgroundColor: isFavourite
                  ? theme.colors.primary
                  : theme.colors.surface,
                borderRadius: theme.radii.full,
                minWidth: theme.minTouchTarget,
                minHeight: theme.minTouchTarget,
              },
            ]}>
            <Icon
              name="bookmark"
              size={20}
              color={isFavourite ? theme.colors.onPrimary : theme.colors.textPrimary}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.body, {padding: theme.spacing.lg}]}>
        <View style={[styles.metaRow, {marginBottom: theme.spacing.xs}]}>
          <Icon name="clock" size={13} color={theme.colors.textMuted} />
          <Text
            style={[
              theme.typography.caption,
              {color: theme.colors.textMuted, marginLeft: theme.spacing.xs},
            ]}>
            {formatPublishedDate(article.published_at)}
          </Text>
          {article.featured ? (
            <View
              style={[
                styles.featuredBadge,
                {
                  backgroundColor: theme.colors.primarySoft,
                  borderRadius: theme.radii.sm,
                  marginLeft: theme.spacing.sm,
                  paddingHorizontal: theme.spacing.sm,
                },
              ]}>
              <Text
                style={[
                  theme.typography.caption,
                  styles.boldText,
                  {color: theme.colors.primary},
                ]}>
                Featured
              </Text>
            </View>
          ) : null}
        </View>

        <Text
          numberOfLines={2}
          style={[
            theme.typography.h2,
            {color: theme.colors.textPrimary, marginBottom: theme.spacing.xs},
          ]}>
          {article.title}
        </Text>

        <Text
          numberOfLines={3}
          style={[
            theme.typography.bodySmall,
            {color: theme.colors.textSecondary},
          ]}>
          {article.summary || 'Tap to read the full spaceflight briefing.'}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 14,
  },
  imageContainer: {
    height: 172,
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topOverlayRow: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sourceBadge: {
    maxWidth: '72%',
  },
  favouriteButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {},
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featuredBadge: {
    paddingVertical: 2,
  },
  boldText: {
    fontWeight: '700',
  },
});
