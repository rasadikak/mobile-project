import React from 'react';
import {ActivityIndicator, StatusBar, StyleSheet, Text, View} from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import {useAppSelector} from '../app/store';
import {useAppTheme} from '../theme/useAppTheme';
import {AuthNavigator} from './AuthNavigator';
import {MainNavigator} from './MainNavigator';

export function RootNavigator() {
  const theme = useAppTheme();
  const {isAuthenticated, restoringSession} = useAppSelector(
    state => state.auth,
  );

  const navigationTheme = {
    ...(theme.isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(theme.isDark ? DarkTheme.colors : DefaultTheme.colors),
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.textPrimary,
      border: theme.colors.border,
    },
  };

  if (restoringSession) {
    return (
      <View
        style={[
          styles.splashContainer,
          {backgroundColor: theme.colors.background},
        ]}>
        <StatusBar
          barStyle={theme.colors.statusBarStyle}
          backgroundColor={theme.colors.background}
        />
        <Icon name="compass" size={40} color={theme.colors.primary} />
        <Text
          style={[
            theme.typography.h1,
            {color: theme.colors.textPrimary, marginTop: theme.spacing.md},
          ]}>
          Orbit
        </Text>
        <ActivityIndicator
          size="small"
          color={theme.colors.primary}
          style={{marginTop: theme.spacing.lg}}
        />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar
        barStyle={theme.colors.statusBarStyle}
        backgroundColor={theme.colors.surface}
      />
      {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
