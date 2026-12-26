import { useState } from 'react';
import { Alert, Button, Card, Container, Stack, TextField, Typography } from '@mui/material';
import { api } from '../api';

export default function AuthPage({ onAuth }) {
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const field = (name, label, props) => (
    <TextField
      label={label}
      value={form[name]}
      onChange={(e) => setForm({ ...form, [name]: e.target.value })}
      required
      fullWidth
      {...props}
    />
  );

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onAuth(await api(`/auth/${isSignup ? 'signup' : 'login'}`, { body: form }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ minHeight: '100dvh', display: 'flex', alignItems: 'center' }}>
      <Card sx={{ p: 3, width: '100%' }}>
        <Stack component="form" spacing={2} onSubmit={submit}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 800 }}>Social</Typography>
          <Typography color="text.secondary">
            {isSignup ? 'Create your account' : 'Log in to see the feed'}
          </Typography>
          {error && <Alert severity="error">{error}</Alert>}
          {isSignup && field('username', 'Username', { autoComplete: 'username' })}
          {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
          {field('password', 'Password', { type: 'password', autoComplete: isSignup ? 'new-password' : 'current-password' })}
          <Button type="submit" variant="contained" size="large" disabled={busy}>
            {busy ? 'Please wait…' : isSignup ? 'Sign up' : 'Log in'}
          </Button>
          <Button onClick={() => { setIsSignup(!isSignup); setError(''); }}>
            {isSignup ? 'Have an account? Log in' : 'New here? Sign up'}
          </Button>
        </Stack>
      </Card>
    </Container>
  );
}
