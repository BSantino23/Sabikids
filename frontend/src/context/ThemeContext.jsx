import { createContext, useContext, useLayoutEffect, useMemo, useState } from 'react';
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material';

const ThemeContext = createContext(null);
export const useThemeMode = () => useContext(ThemeContext);

const palettes = Object.freeze({
  light: {
    primary: { main: '#1565c0' },
    background: { default: '#f8fafc', paper: '#ffffff' },
    text: { primary: '#17253a', secondary: '#465972' },
  },
  dark: {
    mode: 'dark',
    primary: { main: '#a6caff', contrastText: '#101c31' },
    background: { default: '#101826', paper: '#1b2a40' },
    text: { primary: '#f2f6ff', secondary: '#c1cfe3' },
    success: { main: '#a4e6bd' },
    error: { main: '#ffb6af' },
  },
  colorblind: {
    primary: { main: '#004781', contrastText: '#fff' },
    secondary: { main: '#694000' },
    background: { default: '#f3f6fc', paper: '#ffffff' },
    text: { primary: '#12233a', secondary: '#384d67' },
    success: { main: '#00569a' },
    error: { main: '#894000' },
    warning: { main: '#894000' },
  },
});

export function CustomThemeProvider({ children }) {
  const [mode, setMode] = useState(() => {
    try {
      const stored = localStorage.getItem('themeMode');
      return Object.hasOwn(palettes, stored) ? stored : 'light';
    } catch {
      return 'light';
    }
  });
  const theme = useMemo(() => createTheme({ palette: palettes[mode] }), [mode]);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = mode;
    try {
      localStorage.setItem('themeMode', mode);
    } catch {
      // El tema sigue activo mientras la página esté abierta.
    }
  }, [mode]);

  return (
    <ThemeContext.Provider value={{ mode, setMode }}>
      <ThemeProvider theme={theme}>
        <CssBaseline enableColorScheme />
        <div className="site-shell">{children}</div>
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}
