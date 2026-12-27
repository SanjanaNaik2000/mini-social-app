import { Box, Button, Card, LinearProgress, Stack, Typography } from '@mui/material';
import AutoAwesome from '@mui/icons-material/AutoAwesome';
import EditNote from '@mui/icons-material/EditNote';
import Favorite from '@mui/icons-material/Favorite';
import Stars from '@mui/icons-material/Stars';

export default function DailyRewards({ rewards, onCreatePost }) {
  const progress = (rewards.completedPosts / rewards.engagementLimit) * 100;

  return (
    <Card sx={{ overflow: 'hidden' }}>
      <Box sx={{
        p: 2,
        background: 'linear-gradient(110deg, #15336f 0%, #34318a 100%)',
        color: '#fff',
      }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <AutoAwesome color="warning" />
          <Box sx={{ flexGrow: 1 }}>
            <Typography sx={{ fontWeight: 700 }}>Daily Social Rewards</Typography>
            <Typography variant="body2" sx={{ opacity: 0.8 }}>Share and connect to earn points</Typography>
          </Box>
          <ChipPoints points={rewards.pointsRemaining} />
        </Stack>
      </Box>

      <Stack spacing={1.25} sx={{ p: 1.5 }}>
        <Stack direction="row" spacing={1.5} sx={{
          alignItems: 'center', p: 1.5, borderRadius: 2,
          bgcolor: 'rgba(245, 158, 11, 0.09)', border: '1px solid rgba(245, 158, 11, 0.32)',
        }}>
          <EditNote color="warning" />
          <Box sx={{ flexGrow: 1 }}>
            <Typography sx={{ fontWeight: 700 }}>Publish your first post</Typography>
            <Typography variant="body2" color="text.secondary">
              {rewards.firstPostRewarded ? 'Daily post reward claimed' : 'Post text or an image today'}
            </Typography>
          </Box>
          <Button color="warning" variant="contained" size="small" onClick={onCreatePost}
            disabled={rewards.firstPostRewarded} sx={{ whiteSpace: 'nowrap' }}>
            {rewards.firstPostRewarded ? 'Earned' : '+100 pts'}
          </Button>
        </Stack>

        <Box sx={{
          p: 1.5, borderRadius: 2, bgcolor: 'rgba(20, 120, 242, 0.1)',
          border: '1px solid rgba(20, 120, 242, 0.3)',
        }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1 }}>
            <Favorite color="primary" />
            <Box sx={{ flexGrow: 1 }}>
              <Typography sx={{ fontWeight: 700 }}>Like and comment on posts</Typography>
              <Typography variant="body2" color="text.secondary">+5 points per post · up to 15 posts</Typography>
            </Box>
            <Typography variant="body2" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
              {rewards.completedPosts}/{rewards.engagementLimit}
            </Typography>
          </Stack>
          <LinearProgress variant="determinate" value={progress} sx={{ borderRadius: 999, height: 7 }} />
        </Box>
      </Stack>
    </Card>
  );
}

function ChipPoints({ points }) {
  return (
    <Stack direction="row" spacing={0.5} sx={{
      alignItems: 'center', px: 1.25, py: 0.5, borderRadius: 999,
      bgcolor: 'success.main', color: 'success.contrastText', whiteSpace: 'nowrap',
    }}>
      <Stars fontSize="small" />
      <Typography variant="body2" sx={{ fontWeight: 700 }}>{points} pts left</Typography>
    </Stack>
  );
}
