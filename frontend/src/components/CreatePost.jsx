import { useRef, useState } from 'react';
import { Alert, Box, Button, Card, IconButton, InputBase, Stack, Typography } from '@mui/material';
import Stars from '@mui/icons-material/Stars';
import CameraAltOutlined from '@mui/icons-material/CameraAltOutlined';
import Close from '@mui/icons-material/Close';
import Send from '@mui/icons-material/Send';
import { compressImage } from '../utils';

export default function CreatePost({ onCreate, onError, inputRef, firstPostRewarded }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const pickImage = async (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // allow picking the same file again
    if (!file) return;
    try {
      setImage(await compressImage(file));
    } catch (err) {
      onError(err);
    }
  };

  const submit = async () => {
    setBusy(true);
    try {
      await onCreate({ text, image });
      setText('');
      setImage('');
    } catch (err) {
      onError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card sx={{ p: 2 }}>
      <Typography variant="h6" sx={{ fontWeight: 700 }}>Create Post</Typography>
      {!firstPostRewarded && (
        <Alert icon={<Stars />} severity="warning" sx={{ mt: 1, py: 0 }}>
          Your first post today earns +100 points
        </Alert>
      )}
      <InputBase
        inputRef={inputRef}
        multiline
        minRows={2}
        fullWidth
        placeholder="What's on your mind?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        inputProps={{ maxLength: 2000, 'aria-label': 'Post text' }}
        sx={{ py: 1, borderBottom: 1, borderColor: 'divider' }}
      />
      {image && (
        <Box sx={{ position: 'relative', mt: 1 }}>
          <Box component="img" src={image} alt="Selected" sx={{ width: '100%', borderRadius: 2, display: 'block' }} />
          <IconButton
            aria-label="Remove image"
            onClick={() => setImage('')}
            sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'background.paper', '&:hover': { bgcolor: 'background.paper' } }}
          >
            <Close />
          </IconButton>
        </Box>
      )}
      <Stack direction="row" sx={{ mt: 1.5, justifyContent: 'space-between', alignItems: 'center' }}>
        <IconButton color="primary" aria-label="Add image" onClick={() => fileRef.current.click()}>
          <CameraAltOutlined />
        </IconButton>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickImage} />
        <Button variant="outlined" color="inherit" size="large" startIcon={<Send />} sx={{ px: 3 }} disabled={busy || (!text.trim() && !image)} onClick={submit}>
          {busy ? 'Posting…' : 'Post'}
        </Button>
      </Stack>
    </Card>
  );
}