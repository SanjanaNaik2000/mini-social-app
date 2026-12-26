import { createTheme } from '@mui/material/styles';

// Deep navy dark theme (and a light one) modelled on the TaskPlanet social page
export const makeTheme = (mode) =>
  createTheme({
    palette: {
      mode,
      primary: { main: '#1478f2' },
      warning: { main: '#f59e0b' },
      background: mode === 'dark' ? { default: '#08101f', paper: '#0d1628' } : { default: '#eef2f8', paper: '#ffffff' },
    },
    shape: { borderRadius: 14 },
    typography: { fontFamily: 'Roboto, system-ui, -apple-system, sans-serif', button: { textTransform: 'none', fontWeight: 600 } },
    components: {
      MuiCard: { defaultProps: { variant: 'outlined' }, styleOverrides: { root: { borderRadius: 20 } } },
      MuiButton: { styleOverrides: { root: { borderRadius: 999 } } },
    },
  });
