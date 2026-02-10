import React, { createContext, useContext, useEffect, useState } from 'react';

// Define the theme types
type Theme = 'dark' | 'light';

// Define the colors for each theme
interface EverforestColors {
  bg_dim: string;
  bg0: string;
  bg1: string;
  bg2: string;
  bg3: string;
  bg4: string;
  bg5: string;
  bg_red: string;
  bg_yellow: string;
  bg_green: string;
  bg_blue: string;
  bg_purple: string;
  bg_visual: string;
  fg: string;
  red: string;
  yellow: string;
  green: string;
  blue: string;
  purple: string;
  aqua: string;
  orange: string;
  grey0: string;
  grey1: string;
  grey2: string;
  statusline1: string;
  statusline2: string;
  statusline3: string;
}

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  colors: EverforestColors;
}

// Everforest color definitions
const everforestDark: EverforestColors = {
  bg_dim: '#1E2326',
  bg0: '#272E33',
  bg1: '#2E383C',
  bg2: '#374145',
  bg3: '#414850',
  bg4: '#495156',
  bg5: '#4F5B58',
  bg_red: '#493840',
  bg_yellow: '#45443C',
  bg_green: '#3C4841',
  bg_blue: '#384855',
  bg_purple: '#463F48',
  bg_visual: '#4C3743',
  fg: '#D3C6AA',
  red: '#E67E80',
  yellow: '#DBBC7F',
  green: '#A7C080',
  blue: '#7FBBB3',
  purple: '#D699B6',
  aqua: '#83C092',
  orange: '#E69875',
  grey0: '#7A8478',
  grey1: '#859289',
  grey2: '#9DA9A0',
  statusline1: '#A7C080',
  statusline2: '#D3C6AA',
  statusline3: '#E67E80',
};

const everforestLight: EverforestColors = {
  bg_dim: '#F2EFDF',
  bg0: '#FFFBEF',
  bg1: '#F8F5E4',
  bg2: '#F2EFDF',
  bg3: '#EDEADA',
  bg4: '#E8E5D5',
  bg5: '#BEC5B2',
  bg_red: '#FFE7DE',
  bg_yellow: '#FEF2D5',
  bg_green: '#F3F5D9',
  bg_blue: '#ECF5ED',
  bg_purple: '#FCECED',
  bg_visual: '#F0F2D4',
  fg: '#5C6A72',
  red: '#F85552',
  yellow: '#DFA000',
  green: '#8DA101',
  blue: '#3A94C5',
  purple: '#DF69BA',
  aqua: '#35A77C',
  orange: '#F57D26',
  grey0: '#A6B0A0',
  grey1: '#939F91',
  grey2: '#829181',
  statusline1: '#93B259',
  statusline2: '#708089',
  statusline3: '#E66868',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>('light'); // Default to light theme

  // Load theme preference from localStorage on initial load
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDark ? 'dark' : 'light');
    }
  }, []);

  // Apply theme to document root
  useEffect(() => {
    // Remove any existing theme attributes
    document.documentElement.removeAttribute('data-theme');

    // Add the current theme as a data attribute
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }

    // Save theme preference to localStorage
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const colors = theme === 'dark' ? everforestDark : everforestLight;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};