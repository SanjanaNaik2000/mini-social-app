import { Avatar } from '@mui/material';

const COLORS = ['#f59e0b', '#0f766e', '#7c3aed', '#db2777', '#2563eb', '#dc2626'];

// Initial-letter avatar with a stable colour per username
export default function UserAvatar({ name, size = 44 }) {
  const color = COLORS[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % COLORS.length];
  return (
    <Avatar sx={{ width: size, height: size, bgcolor: color, color: '#fff', fontSize: size * 0.45 }}>
      {name[0].toUpperCase()}
    </Avatar>
  );
}
