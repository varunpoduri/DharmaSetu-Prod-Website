import React, { createContext, useState, useContext, ReactNode, useMemo, useEffect, useCallback } from 'react';
import { ChakraTheme, ChakraName } from '../types';
import { CHAKRA_DATA } from '../constants';
import { useContentVersion } from './ContentVersion';

/**
 * Site theme.
 *
 * The default (and, with the "New" content version, the only) look is the Dharma Setu
 * brand theme: maroon, gold and parchment, defined in index.css.
 *
 * With the "Old" content version the chakra theme picker in Settings is available again:
 * a visitor can switch the site's accent colour to one of the seven chakras (the
 * `.theme-*` classes in index.css). The brand theme stays the default, and the chosen
 * chakra theme is only applied while "Old" is selected.
 */
export type SiteThemeName = 'brand' | ChakraName;

interface ThemeContextType {
  /** Theme picked in Settings: 'brand' (default) or a chakra name. */
  siteTheme: SiteThemeName;
  /** Class to put on the app root for the picked theme ('' for brand, or when "New" is selected). */
  themeClassName: string;
  /** Pick the site theme (Settings picker). */
  setSiteTheme: (name: SiteThemeName) => void;
  /** Chakra the visitor last focused on (Chakra Sanctuary). */
  theme: ChakraTheme;
  /**
   * Focus a chakra. As before the redesign, this also switches the site theme to that
   * chakra, but only while the "Old" content version is selected.
   */
  setTheme: (themeName: string) => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const defaultChakra = CHAKRA_DATA[0];
/** Pre-redesign storage key. It defaulted to Sahasrara (purple), so it is not reused. */
const LEGACY_THEME_KEY = 'dharma-setu-theme';
const SITE_THEME_KEY = 'dharma-setu-site-theme';

const isSiteThemeName = (name: string | null): name is SiteThemeName =>
  name === 'brand' || CHAKRA_DATA.some(c => c.name === name);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const { isOld } = useContentVersion();
  const [theme, setThemeState] = useState<ChakraTheme>(defaultChakra);
  const [siteTheme, setSiteThemeState] = useState<SiteThemeName>(() => {
    try {
      const saved = localStorage.getItem(SITE_THEME_KEY);
      return isSiteThemeName(saved) ? saved : 'brand';
    } catch {
      return 'brand';
    }
  });

  // Drop the old stored chakra theme so returning visitors are not left on a recoloured site.
  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_THEME_KEY);
    } catch {
      /* storage unavailable */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SITE_THEME_KEY, siteTheme);
    } catch {
      /* storage unavailable */
    }
  }, [siteTheme]);

  const setSiteTheme = useCallback((name: SiteThemeName) => {
    setSiteThemeState(name);
    const chakra = CHAKRA_DATA.find(c => c.name === name);
    if (chakra) setThemeState(chakra);
  }, []);

  const setTheme = useCallback((themeName: string) => {
    const next = CHAKRA_DATA.find(c => c.name === themeName);
    if (!next) return;
    setThemeState(next);
    if (isOld) setSiteThemeState(next.name);
  }, [isOld]);

  const themeClassName = useMemo(() => {
    if (!isOld || siteTheme === 'brand') return '';
    return CHAKRA_DATA.find(c => c.name === siteTheme)?.className ?? '';
  }, [isOld, siteTheme]);

  const value = useMemo(
    () => ({ siteTheme, themeClassName, setSiteTheme, theme, setTheme }),
    [siteTheme, themeClassName, setSiteTheme, theme, setTheme],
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
