import {useAppSelector} from '../app/store';
import {getAppTheme, type AppTheme} from './tokens';

export function useAppTheme(): AppTheme {
  const mode = useAppSelector(state => state.theme.mode);
  return getAppTheme(mode);
}
