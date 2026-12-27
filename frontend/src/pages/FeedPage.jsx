import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert, AppBar, BottomNavigation, BottomNavigationAction, Paper, Box, Button, Chip, CircularProgress, Container, Fab, IconButton,
  InputAdornment, Menu, MenuItem, Snackbar, Stack, TextField, Toolbar, Typography, useTheme,
} from '@mui/material';
import Add from '@mui/icons-material/Add';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import Groups from '@mui/icons-material/Groups';
import Whatshot from '@mui/icons-material/Whatshot';
import Logout from '@mui/icons-material/Logout';
import Search from '@mui/icons-material/Search';
import Stars from '@mui/icons-material/Stars';
import CreatePost from '../components/CreatePost.jsx';
import DailyRewards from '../components/DailyRewards.jsx';
import PostCard from '../components/PostCard.jsx';
import UserAvatar from '../components/UserAvatar.jsx';
import { api } from '../api';

const FILTERS = [
  ['latest', 'All Post'],
  ['liked', 'Most Liked'],
  ['commented', 'Most Commented'],
];

export default function FeedPage({ session, onLogout, onToggleMode }) {
  const { token, user } = session;
  const dark = useTheme().palette.mode === 'dark';
  const [sort, setSort] = useState('latest');
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [posts, setPosts] = useState([]);
  const [rewards, setRewards] = useState({
    points: 50,
    firstPostRewarded: false,
    completedPosts: 0,
    engagementLimit: 15,
    pointsRemaining: 175,
  });
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accountAnchor, setAccountAnchor] = useState(null);
  const postInput = useRef(null);
  const requestId = useRef(0); // ignores responses from an outdated filter or search

  const fail = useCallback(
    (err) => (err.status === 401 ? onLogout() : setError(err.message)),
    [onLogout]
  );

  const load = useCallback(
    async (after) => {
      const id = ++requestId.current;
      setLoading(true);
      try {
        const params = new URLSearchParams({ sort, search, ...(after && { cursor: after }) });
        const data = await api(`/posts?${params}`);
        if (id !== requestId.current) return;
        setPosts((old) => {
          if (!after) return data.posts;
          const seen = new Set(old.map((p) => p._id));
          return [...old, ...data.posts.filter((p) => !seen.has(p._id))];
        });
        setCursor(data.nextCursor);
      } catch (err) {
        if (id === requestId.current) fail(err);
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    [sort, search] // eslint-disable-line react-hooks/exhaustive-deps
  );

  useEffect(() => {
    setPosts([]);
    setCursor(null);
    load();
  }, [load]);

  useEffect(() => {
    let active = true;
    api('/auth/rewards', { token })
      .then((data) => {
        if (active) setRewards(data);
      })
      .catch((err) => {
        if (active) fail(err);
      });
    return () => { active = false; };
  }, [fail, token]);

  // Debounce typing so we don't send a request per keystroke
  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 400);
    return () => clearTimeout(timer);
  }, [query]);

  const replace = (updated) => setPosts((old) => old.map((p) => (p._id === updated._id ? updated : p)));

  const createPost = async (body) => {
    const { post, rewards: updatedRewards } = await api('/posts', { body, token });
    setRewards(updatedRewards);
    if (sort === 'latest' && !search) setPosts((old) => [post, ...old]);
    else {
      // Jump back to the newest posts so the new one is visible
      setQuery('');
      setSearch('');
      setSort('latest');
    }
  };

  // Optimistic like: update the screen first, roll back if the request fails
  const like = async (id) => {
    const original = posts.find((p) => p._id === id);
    const liked = original.likes.some((l) => l.username === user.username);
    const likes = liked
      ? original.likes.filter((l) => l.username !== user.username)
      : [...original.likes, { username: user.username }];
    replace({ ...original, likes, likeCount: likes.length });
    try {
      const { post, rewards: updatedRewards } = await api(`/posts/${id}/like`, { token, method: 'POST' });
      replace(post);
      setRewards(updatedRewards);
    } catch (err) {
      replace(original);
      fail(err);
    }
  };

  const comment = async (id, text) => {
    try {
      const { post, rewards: updatedRewards } = await api(`/posts/${id}/comments`, { token, body: { text } });
      replace(post);
      setRewards(updatedRewards);
      return true;
    } catch (err) {
      fail(err);
      return false;
    }
  };

  const focusComposer = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    postInput.current?.focus({ preventScroll: true });
  };

  return (
    <Box sx={{ pb: 20 }}>
      <AppBar position="sticky" elevation={0} color="transparent" sx={{ bgcolor: 'background.default' }}>
        <Container maxWidth="sm" disableGutters>
          <Toolbar sx={{ gap: 1 }}>
            <Typography variant="h5" component="h1" sx={{ fontWeight: 800, flexGrow: 1 }}>Social</Typography>
            <Chip icon={<Stars />} label={rewards.points} color="warning" size="small"
              aria-label={`${rewards.points} points`} sx={{ fontWeight: 700 }} />
            <IconButton color="warning" aria-label="Toggle light or dark mode" onClick={onToggleMode}>
              {dark ? <DarkModeOutlined /> : <LightModeOutlined />}
            </IconButton>
            <IconButton
              aria-label="Open account menu"
              aria-controls={accountAnchor ? 'account-menu' : undefined}
              aria-haspopup="menu"
              aria-expanded={Boolean(accountAnchor)}
              onClick={(event) => setAccountAnchor(event.currentTarget)}
              sx={{ p: 0.25 }}
            >
              <UserAvatar name={user.username} size={36} />
            </IconButton>
            <Menu
              id="account-menu"
              anchorEl={accountAnchor}
              open={Boolean(accountAnchor)}
              onClose={() => setAccountAnchor(null)}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
              <MenuItem disabled>@{user.username}</MenuItem>
              <MenuItem onClick={() => {
                setAccountAnchor(null);
                onLogout();
              }}>
                Log out
              </MenuItem>
            </Menu>
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth="sm" sx={{ px: 1.5 }}>
        <Stack spacing={2}>
          <Stack direction="row" spacing={1.5}>
          <TextField fullWidth placeholder="Search users, posts…" value={query}
            onChange={(e) => setQuery(e.target.value)}
            slotProps={{
              input: { startAdornment: <InputAdornment position="start"><Search /></InputAdornment> },
              htmlInput: { 'aria-label': 'Search' },
            }}
          />
          <IconButton color="primary" aria-label="Run search" onClick={() => setSearch(query.trim())}
            sx={{ border: 1, width: 56, height: 56, flexShrink: 0 }}>
            <Search />
          </IconButton>
          </Stack>
          <DailyRewards rewards={rewards} onCreatePost={focusComposer} />
          <CreatePost onCreate={createPost} onError={fail} inputRef={postInput}
            firstPostRewarded={rewards.firstPostRewarded} />
          <Stack direction="row" spacing={1} sx={{ overflowX: 'auto' }}>
            {FILTERS.map(([value, label]) => (
              <Chip key={value} label={label} sx={{ height: 44, borderRadius: 999, px: 1, fontWeight: 600 }} color={sort === value ? 'primary' : 'default'} variant="outlined" onClick={() => setSort(value)} />
            ))}
          </Stack>

          {posts.map((post) => (
            <PostCard key={post._id} post={post} me={user.username} onLike={like} onComment={comment} />
          ))}

          {loading && <CircularProgress sx={{ alignSelf: 'center' }} />}
          {!loading && posts.length === 0 && (
            <Typography color="text.secondary" align="center">
              {search ? 'No posts match your search.' : 'No posts yet. Be the first!'}
            </Typography>
          )}
          {!loading && cursor && <Button variant="outlined" onClick={() => load(cursor)}>Load more</Button>}
        </Stack>
      </Container>

      <Fab aria-label="New post" onClick={focusComposer}
        sx={{ position: 'fixed', right: 20, bottom: 80, color: 'primary.main', bgcolor: 'background.paper', border: 2, borderColor: 'primary.main', '&:hover': { bgcolor: 'background.paper' } }}>
        <Add />
      </Fab>

      <Paper elevation={8} square sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 'appBar' }}>
        <BottomNavigation
          showLabels
          value={sort === 'liked' ? 'liked' : 'latest'}
          onChange={(e, value) => {
            if (value === 'logout') return onLogout();
            setSort(value);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <BottomNavigationAction value="latest" label="Social" icon={<Groups />} />
          <BottomNavigationAction value="liked" label="Trending" icon={<Whatshot />} />
          <BottomNavigationAction value="logout" label="Log out" icon={<Logout />} />
        </BottomNavigation>
      </Paper>

      <Snackbar open={Boolean(error)} autoHideDuration={4000} onClose={() => setError('')}>
        <Alert severity="error" variant="filled" onClose={() => setError('')}>{error}</Alert>
      </Snackbar>
    </Box>
  );
}