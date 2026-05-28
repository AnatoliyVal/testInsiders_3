import { useState } from 'react';
import {
  AppBar,
  Autocomplete,
  Avatar,
  Box,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  TextField,
  Toolbar,
  Typography,
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import SwitchAccountIcon from '@mui/icons-material/SwitchAccount';
import { useAuth } from '../../contexts/AuthContext.tsx';
import type { HeaderProps } from '../../interfaces/header';

export default function Header({ events = [], onSearchSelect }: HeaderProps) {
  const { user, logout, switchGoogleAccount } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [searchKey, setSearchKey] = useState(0);

  const open = Boolean(anchorEl);
  function handleOpen(e: React.MouseEvent<HTMLElement>) { setAnchorEl(e.currentTarget); }
  function handleClose() { setAnchorEl(null); }

  const isGoogleUser = user?.providerData.some((p) => p.providerId === 'google.com') ?? false;

  async function handleLogout() { handleClose(); await logout(); }
  async function handleSwitchAccount() { handleClose(); await switchGoogleAccount(); }

  const avatarLetter = user?.displayName?.[0] ?? user?.email?.[0] ?? '?';
  const avatarSrc = user?.photoURL ?? undefined;

  return (
    <AppBar position="fixed" sx={{ left: 64, width: 'calc(100% - 64px)' }}>
      <Toolbar sx={{ gap: 2, px: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: 0.5, flexShrink: 0 }}>
          Calendar
        </Typography>

        <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <Autocomplete
            key={searchKey}
            options={events}
            getOptionLabel={(option) => option.title}
            onChange={(_, value) => {
              if (value && onSearchSelect) {
                onSearchSelect(value);
                setSearchKey((k) => k + 1);
              }
            }}
            sx={{ width: { xs: 200, sm: 320, md: 420 } }}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Search events..."
                size="small"
              />
            )}
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
          <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
            <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
              {user?.displayName ?? user?.email?.split('@')[0] ?? 'User'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {user?.email}
            </Typography>
          </Box>
          <IconButton onClick={handleOpen} size="small">
            <Avatar
              src={avatarSrc}
              sx={{ width: 36, height: 36, bgcolor: 'primary.main', color: '#0D0D0D', fontSize: 15, fontWeight: 700 }}
            >
              {!avatarSrc && avatarLetter.toUpperCase()}
            </Avatar>
          </IconButton>
        </Box>

        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          slotProps={{ paper: { sx: { mt: 1, minWidth: 220 } } }}
        >
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600 }}>
              {user?.displayName ?? 'Користувач'}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {user?.email}
            </Typography>
          </Box>
          <Divider />
          {isGoogleUser && (
            <MenuItem onClick={handleSwitchAccount}>
              <ListItemIcon><SwitchAccountIcon fontSize="small" /></ListItemIcon>
              Змінити акаунт
            </MenuItem>
          )}
          <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
            <ListItemIcon><LogoutIcon fontSize="small" color="error" /></ListItemIcon>
            Вийти
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}
