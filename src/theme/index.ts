import React, { createContext, useContext, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { lightColors, darkColors, ThemeColors } from './colors';
import { spacing, borderRadius, elevation } from './spacing';
import { typography } from './typography';

export * from './colors';
export * from './spacing';
export * from './typography';

export interface Theme {
  colors: ThemeColors;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  elevation: typeof elevation;
  typography: typeof typography;
  isDark: boolean;
  // toggle to switch dark / light mode
  toggle: () => void;
  // expose the current scheme for UI components
  scheme: 'light' | 'dark';
}

const ThemeContext = createContext<Theme>({
  colors: lightColors,
  spacing,
  borderRadius,
  elevation,
  typography,
  isDark: false,
  toggle: () => {},
  scheme: 'light',
});

export const ThemeProvider: React.FC<{ children: React.ReactNode; forceDark?: boolean }> = ({
  children,
  forceDark,
}) => {
  const systemScheme = useColorScheme();
  const [scheme, setScheme] = useState<'light' | 'dark'>(
    forceDark !== undefined ? (forceDark ? 'dark' : 'light') : systemScheme === 'dark' ? 'dark' : 'light'
  );

  const toggle = () => setScheme(prev => (prev === 'dark' ? 'light' : 'dark'));

  const isDark = scheme === 'dark';

  const theme = useMemo<Theme>(
    () => ({
      colors: isDark ? darkColors : lightColors,
      spacing,
      borderRadius,
      elevation,
      typography,
      isDark,
      toggle,
      scheme,
    }),
    [isDark, scheme]
  );

  return React.createElement(ThemeContext.Provider, { value: theme }, children);
};

export const useTheme = (): Theme => {
  const context = useContext(ThemeContext);
  return context;
};
