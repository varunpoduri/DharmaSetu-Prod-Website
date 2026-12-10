import React, { createContext, useState, useContext, ReactNode, useMemo, useEffect, useCallback } from 'react';
import { ChakraTheme, ChakraName } from '../types';
import { CHAKRA_DATA } from '../constants';

/**
 * Site theme.
 *
 * The site always uses the Dharma Setu brand theme: maroon, gold and parchment,
 * defined in index.css. There is no site-wide theme picker: `siteTheme` is always
 * 'brand' and `themeClassName` is always ''.
 *
 * The context still tracks the chakra the visitor last focused on (Chakra Sanctuary).
 * Focusing a chakra never recolours the site.
 */
export type SiteThemeName = 'brand' | ChakraName;

interface ThemeContextType {
  /** Site theme. Always 'brand'. */
  siteTheme: SiteThemeName;
  /** Class to put on the app root. Always '' (brand theme). */
  themeClassName: string;
  /** Kept for API compatibility: only updates the focused chakra; the site theme stays 'brand'. */
  setSiteTheme: (name: SiteThemeName) => void;
  /** Chakra the visitor last focused on (Chakra Sanctuary). */
  theme: ChakraTheme;
  /** Focus a chakra. Does not change the site theme. */
  setTheme: (themeName: string) => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const defaultChakra = CHAKRA_DATA[0];
/** Storage keys from earlier theme pickers; cleared so they do not linger. */
const LEGACY_THEME_KEYS = ['dharma-setu-theme', 'dharma-setu-site-theme'];

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setThemeState] = useState<ChakraTheme>(defaultChakra);

  useEffect(() => {
    try {
      LEGACY_THEME_KEYS.forEach(key => localStorage.removeItem(key));
    } catch {
      /* storage unavailable */
    }
  }, []);

  const setTheme = useCallback((themeName: string) => {
    const next = CHAKRA_DATA.find(c => c.name === themeName);
    if (next) setThemeState(next);
  }, []);

  const setSiteTheme = useCallback((name: SiteThemeName) => setTheme(name), [setTheme]);

  const value = useMemo<ThemeContextType>(
    () => ({ siteTheme: 'brand', themeClassName: '', setSiteTheme, theme, setTheme }),
    [setSiteTheme, theme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
