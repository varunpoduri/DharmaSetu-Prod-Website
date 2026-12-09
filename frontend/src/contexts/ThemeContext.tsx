import React, { createContext, useState, useContext, ReactNode, useMemo, useEffect, useCallback } from 'react';
import { ChakraTheme } from '../types';
import { CHAKRA_DATA } from '../constants';

/**
 * The site has one look: the Dharma Setu brand theme (maroon, gold and parchment,
 * defined in index.css). Chakra "themes" used to recolour the whole app; they no
 * longer change any site colours. The context is kept only so the Chakra Sanctuary
 * module can still track which chakra a visitor is focusing on.
 */
interface ThemeContextType {
  /** Name of the site theme. Always the brand theme. */
  siteTheme: 'brand';
  /** Chakra the visitor last focused on in Chakra Sanctuary (informational only). */
  theme: ChakraTheme;
  setTheme: (themeName: string) => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const defaultChakra = CHAKRA_DATA[0];
const LEGACY_THEME_KEY = 'dharma-setu-theme';

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setThemeState] = useState<ChakraTheme>(defaultChakra);

  // Drop the old stored chakra theme so returning visitors are not left on a recoloured site.
  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_THEME_KEY);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const setTheme = useCallback((themeName: string) => {
    const next = CHAKRA_DATA.find(c => c.name === themeName);
    if (next) setThemeState(next);
  }, []);

  const value = useMemo(() => ({ siteTheme: 'brand' as const, theme, setTheme }), [theme, setTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
