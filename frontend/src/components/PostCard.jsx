import { useState } from 'react';
import { Box, Button, Card, Collapse, Divider, IconButton, Stack, TextField, Tooltip, Typography } from '@mui/material';
import ChatBubbleOutlineOutlined from '@mui/icons-material/ChatBubbleOutlineOutlined';
import Favorite from '@mui/icons-material/Favorite';
import FavoriteBorder from '@mui/icons-material/FavoriteBorder';
import ShareOutlined from '@mui/icons-material/ShareOutlined';
import Send from '@mui/icons-material/Send';
import UserAvatar from './UserAvatar.jsx';
import { timeAgo } from '../utils';

export default function PostCard({ post, me, onLike, onComment }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const liked = post.likes.some((l) => l.username === me);
  const likers = post.likes.map((l) => l.username).join(', ');

  // Uses the phone's share sheet; falls back to copying on desktop
  const share = async () => {
    const data = { title: `Post by @${post.username}`, text: post.text, url: window.location.origin };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(`${data.text}\n${data.url}`.trim());
        setCopied(true);
      }
    } catch {
      // The user closed the share sheet or the browser blocked it
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    if (await onComment(post._id, text)) setText('');
    setSending(false);
  };

  return (
    <Card sx={{ p: 2 }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <UserAvatar name={post.username} size={56} />
        <Box>
          <Typography sx={{ fontWeight: 700, lineHeight: 1.3, textTransform: 'capitalize' }}>{post.username.replaceAll('_', ' ')}</Typography>
          <Typography variant="body2" color="text.secondary">@{post.username}</Typography>
          <Typography variant="caption" color="text.secondary">{timeAgo(post.createdAt)}</Typography>
        </Box>
      </Stack>

      {post.text && (
        <Typography sx={{ mt: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{post.text}</Typography>
      )}
      {post.image && (
        <Box component="img" src={post.image} alt={`Posted by ${post.username}`} loading="lazy"
          sx={{ mt: 1.5, width: '100%', maxHeight: 520, objectFit: 'contain', borderRadius: 2, display: 'block' }} />
      )}

      {likers && (
        <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1.5, overflowWrap: 'anywhere' }}>
          Liked by {likers}
        </Typography>
      )}
      <Divider sx={{ my: 1 }} />
      <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
        <Tooltip title={likers || 'No likes yet'}>
          <Button color={liked ? 'error' : 'inherit'} aria-pressed={liked} aria-label="Like"
            startIcon={liked ? <Favorite /> : <FavoriteBorder />} onClick={() => onLike(post._id)}>
            {post.likeCount}
          </Button>
        </Tooltip>
        <Button color="inherit" aria-label="Comments" aria-expanded={open}
          startIcon={<ChatBubbleOutlineOutlined />} onClick={() => setOpen(!open)}>
          {post.commentCount}
        </Button>
        <Button color="inherit" aria-label="Share" startIcon={<ShareOutlined />} onClick={share}>
          {copied ? 'Copied' : 'Share'}
        </Button>
      </Stack>

      <Collapse in={open} unmountOnExit>
        <Stack spacing={1.5} sx={{ mt: 1.5 }}>
          {post.comments.map((c) => (
            <Stack key={c._id} direction="row" spacing={1}>
              <UserAvatar name={c.username} size={30} />
              <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, px: 1.5, py: 0.75, minWidth: 0 }}>
                <Typography variant="caption" sx={{ fontWeight: 700 }}>@{c.username} · {timeAgo(c.createdAt)}</Typography>
                <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{c.text}</Typography>
              </Box>
            </Stack>
          ))}
          <Stack component="form" direction="row" spacing={1} onSubmit={submit} sx={{ scrollMarginBottom: '160px' }}>
            <TextField size="small" fullWidth placeholder="Write a comment…" value={text}
              onChange={(e) => setText(e.target.value)}
              slotProps={{ htmlInput: { maxLength: 500, 'aria-label': 'Comment' } }} />
            <IconButton type="submit" color="primary" aria-label="Send comment" disabled={sending || !text.trim()}>
              <Send />
            </IconButton>
          </Stack>
        </Stack>
      </Collapse>
    </Card>
  );
}