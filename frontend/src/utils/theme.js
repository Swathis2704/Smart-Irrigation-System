import { createTheme } from '@mui/material/styles';

export const agriTheme = createTheme({
  palette: {
    primary: {
      main: '#1B4D38',
      light: '#52B788',
      dark: '#0B2419',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#52B788',
      light: '#D8F3DC',
      dark: '#2A7B58',
      contrastText: '#0B2419',
    },
    background: {
      default: '#F6F8F7',
      paper: '#FFFFFF',
    },
    success: {
      main: '#16A34A',
    },
    warning: {
      main: '#D97706',
    },
    error: {
      main: '#DC2626',
    },
  },
  typography: {
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
    h1: { fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", fontWeight: 700 },
    h2: { fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", fontWeight: 700 },
    h3: { fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", fontWeight: 600 },
  },
  shape: {
    borderRadius: 12,
  },
});
