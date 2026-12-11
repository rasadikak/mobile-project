import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Feather';
import {useAppSelector} from '../app/store';
import {ArticleDetailsScreen} from '../features/articles/screens/ArticleDetailsScreen';
import {HomeScreen} from '../features/articles/screens/HomeScreen';
import {FavouritesScreen} from '../features/favourites/screens/FavouritesScreen';
import {useAppTheme} from '../theme/useAppTheme';
import type {
  FavouritesStackParamList,
  HomeStackParamList,
  MainTabParamList,
} from './types';

const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const FavouritesStack = createNativeStackNavigator<FavouritesStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function HomeStackNavigator() {
  const theme = useAppTheme();

  return (
    <HomeStack.Navigator
      screenOptions={{
        headerStyle: {backgroundColor: theme.colors.surface},
        headerTintColor: theme.colors.textPrimary,
        headerShadowVisible: false,
      }}>
      <HomeStack.Screen
        name="HomeFeed"
        component={HomeScreen}
        options={{headerShown: false}}
      />
      <HomeStack.Screen
        name="ArticleDetails"
        component={ArticleDetailsScreen}
        options={{title: 'Mission Briefing'}}
      />
    </HomeStack.Navigator>
  );
}

function FavouritesStackNavigator() {
  const theme = useAppTheme();

  return (
    <FavouritesStack.Navigator
      screenOptions={{
        headerStyle: {backgroundColor: theme.colors.surface},
        headerTintColor: theme.colors.textPrimary,
        headerShadowVisible: false,
      }}>
      <FavouritesStack.Screen
        name="FavouritesList"
        component={FavouritesScreen}
        options={{headerShown: false}}
      />
      <FavouritesStack.Screen
        name="ArticleDetails"
        component={ArticleDetailsScreen}
        options={{title: 'Mission Briefing'}}
      />
    </FavouritesStack.Navigator>
  );
}

function renderTabBarIcon(
  routeName: keyof MainTabParamList,
  color: string,
  size: number,
) {
  const iconName = routeName === 'HomeTab' ? 'home' : 'bookmark';
  return <Icon name={iconName} size={size} color={color} />;
}

export function MainNavigator() {
  const theme = useAppTheme();
  const favouritesCount = useAppSelector(state => state.favourites.items.length);

  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.tabBar,
          borderTopColor: theme.colors.border,
          minHeight: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarItemStyle: {
          minHeight: theme.minTouchTarget,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarIcon: ({color, size}) => renderTabBarIcon(route.name, color, size),
      })}>
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{title: 'Home'}}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesStackNavigator}
        options={{
          title: 'Favourites',
          tabBarBadge: favouritesCount > 0 ? favouritesCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: theme.colors.primary,
            color: theme.colors.onPrimary,
          },
        }}
      />
    </Tab.Navigator>
  );
}
