import { useMemo, useState } from 'react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { makeTheme } from './theme';
import AuthPage from './pages/AuthPage.jsx';
import FeedPage from './pages/FeedPage.jsx';

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

export default function App() {
  const [session, setSession] = useState(() => read('session'));
  const [mode, setMode] = useState(() => read('mode') || 'dark');
  const theme = useMemo(() => makeTheme(mode), [mode]);

  const saveSession = (value) => {
    localStorage.setItem('session', JSON.stringify(value));
    setSession(value);
  };
  const toggleMode = () => {
    const next = mode === 'dark' ? 'light' : 'dark';
    localStorage.setItem('mode', JSON.stringify(next));
    setMode(next);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {session ? (
        <FeedPage session={session} onLogout={() => saveSession(null)} onToggleMode={toggleMode} />
      ) : (
        <AuthPage onAuth={saveSession} />
      )}
    </ThemeProvider>
  );
}
