import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {useAppTheme} from '../../../theme/useAppTheme';

interface LoadingStateViewProps {
  message?: string;
}

export function LoadingStateView({
  message = 'Loading spaceflight feed...',
}: LoadingStateViewProps) {
  const theme = useAppTheme();
  return (
    <View style={[styles.centered, {padding: theme.spacing.xl}]}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <Text
        style={[
          theme.typography.body,
          {color: theme.colors.textSecondary, marginTop: theme.spacing.md},
        ]}>
        {message}
      </Text>
    </View>
  );
}

interface ErrorStateViewProps {
  message: string;
  onRetry: () => void;
}

export function ErrorStateView({message, onRetry}: ErrorStateViewProps) {
  const theme = useAppTheme();
  return (
    <View style={[styles.centered, {padding: theme.spacing.xl}]}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: theme.colors.dangerSoft,
            borderRadius: theme.radii.full,
          },
        ]}>
        <Icon name="alert-triangle" size={26} color={theme.colors.danger} />
      </View>
      <Text
        style={[
          theme.typography.h2,
          styles.centerText,
          {color: theme.colors.textPrimary, marginTop: theme.spacing.md},
        ]}>
        Connection issue
      </Text>
      <Text
        style={[
          theme.typography.bodySmall,
          styles.centerText,
          {
            color: theme.colors.textSecondary,
            marginTop: theme.spacing.xs,
            marginBottom: theme.spacing.lg,
          },
        ]}>
        {message}
      </Text>
      <TouchableOpacity
        testID="retry-button"
        accessibilityRole="button"
        onPress={onRetry}
        style={[
          styles.actionButton,
          {
            backgroundColor: theme.colors.primary,
            borderRadius: theme.radii.md,
            minHeight: theme.minTouchTarget,
            paddingHorizontal: theme.spacing.xl,
          },
        ]}>
        <Icon name="refresh-cw" size={16} color={theme.colors.onPrimary} />
        <Text
          style={[
            theme.typography.label,
            {color: theme.colors.onPrimary, marginLeft: theme.spacing.sm},
          ]}>
          Retry
        </Text>
      </TouchableOpacity>
    </View>
  );
}

interface EmptyStateViewProps {
  iconName?: string;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyStateView({
  iconName = 'inbox',
  title,
  subtitle,
  actionLabel,
  onAction,
}: EmptyStateViewProps) {
  const theme = useAppTheme();
  return (
    <View style={[styles.centered, {padding: theme.spacing.xl}]}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: theme.colors.primarySoft,
            borderRadius: theme.radii.full,
          },
        ]}>
        <Icon name={iconName} size={26} color={theme.colors.primary} />
      </View>
      <Text
        style={[
          theme.typography.h2,
          styles.centerText,
          {color: theme.colors.textPrimary, marginTop: theme.spacing.md},
        ]}>
        {title}
      </Text>
      <Text
        style={[
          theme.typography.bodySmall,
          styles.centerText,
          {
            color: theme.colors.textSecondary,
            marginTop: theme.spacing.xs,
          },
        ]}>
        {subtitle}
      </Text>
      {actionLabel && onAction ? (
        <TouchableOpacity
          accessibilityRole="button"
          onPress={onAction}
          style={[
            styles.actionButton,
            {
              backgroundColor: theme.colors.primary,
              borderRadius: theme.radii.md,
              minHeight: theme.minTouchTarget,
              paddingHorizontal: theme.spacing.xl,
              marginTop: theme.spacing.lg,
            },
          ]}>
          <Text
            style={[theme.typography.label, {color: theme.colors.onPrimary}]}>
            {actionLabel}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

interface InfiniteScrollFooterProps {
  loadingMore: boolean;
  loadMoreError: string | null;
  hasMore: boolean;
  itemCount: number;
  onRetryMore: () => void;
}

export function InfiniteScrollFooter({
  loadingMore,
  loadMoreError,
  hasMore,
  itemCount,
  onRetryMore,
}: InfiniteScrollFooterProps) {
  const theme = useAppTheme();

  if (itemCount === 0) {
    return null;
  }

  if (loadingMore) {
    return (
      <View style={[styles.footerContainer, {paddingVertical: theme.spacing.lg}]}>
        <ActivityIndicator size="small" color={theme.colors.primary} />
        <Text
          style={[
            theme.typography.bodySmall,
            {color: theme.colors.textSecondary, marginLeft: theme.spacing.sm},
          ]}>
          Loading more space stories...
        </Text>
      </View>
    );
  }

  if (loadMoreError) {
    return (
      <View style={[styles.footerErrorBox, {paddingVertical: theme.spacing.md}]}>
        <Text
          style={[
            theme.typography.bodySmall,
            {color: theme.colors.danger, marginBottom: theme.spacing.sm},
          ]}>
          {loadMoreError}
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={onRetryMore}
          style={[
            styles.retryMoreButton,
            {
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radii.md,
              minHeight: theme.minTouchTarget,
              paddingHorizontal: theme.spacing.lg,
            },
          ]}>
          <Icon name="refresh-cw" size={14} color={theme.colors.primary} />
          <Text
            style={[
              theme.typography.label,
              {color: theme.colors.primary, marginLeft: theme.spacing.xs},
            ]}>
            Retry loading more
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!hasMore) {
    return (
      <View style={[styles.footerContainer, {paddingVertical: theme.spacing.lg}]}>
        <Icon name="check-circle" size={16} color={theme.colors.textMuted} />
        <Text
          style={[
            theme.typography.caption,
            {color: theme.colors.textMuted, marginLeft: theme.spacing.xs},
          ]}>
          You have reached the end of the feed
        </Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerText: {
    textAlign: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerErrorBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
