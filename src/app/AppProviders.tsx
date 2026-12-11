import React, {useEffect, type ReactNode} from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {Provider} from 'react-redux';
import {restoreSessionThunk} from '../features/auth/authSlice';
import {loadFavouritesThunk} from '../features/favourites/favouritesSlice';
import {loadThemeModeThunk} from '../theme/themeSlice';
import {store, useAppDispatch} from './store';

function AppHydrator({children}: {children: ReactNode}) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(loadThemeModeThunk());
    dispatch(loadFavouritesThunk());
    dispatch(restoreSessionThunk());
  }, [dispatch]);

  return <>{children}</>;
}

export function AppProviders({children}: {children: ReactNode}) {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <AppHydrator>{children}</AppHydrator>
      </Provider>
    </SafeAreaProvider>
  );
}
