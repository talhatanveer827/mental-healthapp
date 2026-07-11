import { darkTheme, lightTheme } from '@app/design-tokens';
import { useColorScheme } from 'react-native';
export function useTheme() { return useColorScheme() === 'dark' ? darkTheme : lightTheme; }
