import { useState } from 'react';
import {
  Alert, AppBar, Box, Button, IconButton, Menu, MenuItem, Snackbar,
  ToggleButton, ToggleButtonGroup, Toolbar, Tooltip, Typography,
} from '@mui/material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import VisibilityIcon from '@mui/icons-material/Visibility';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useThemeMode } from '../context/ThemeContext';

const modes = [
  { value: 'light', label: 'Modo claro', Icon: WbSunnyIcon },
  { value: 'dark', label: 'Modo oscuro', Icon: DarkModeIcon },
  { value: 'colorblind', label: 'Modo daltónico', Icon: VisibilityIcon },
];

export default function Navbar() {
  const { usuario, loading, logout } = useAuth();
  const { mode, setMode } = useThemeMode();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState(null);
  const [logoutError, setLogoutError] = useState('');
  const gamesActive = pathname === '/juegos' || pathname.startsWith('/juegos/');

  const closeMenu = () => setAnchor(null);

  const handleLogout = async () => {
    closeMenu();
    try {
      await logout();
      navigate('/');
    } catch {
      setLogoutError('No se pudo cerrar la sesión. Intentá de nuevo.');
    }
  };

  return (
    <AppBar position="sticky" elevation={2} sx={{ bgcolor: 'var(--navbar-bg)', color: '#fff', backgroundImage: 'none' }}>
      <Toolbar
        component="nav"
        aria-label="Navegación principal"
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr) auto auto', sm: '1fr auto 1fr' },
          gap: { xs: 0.25, sm: 2 },
          px: { xs: 1, sm: 3 },
          minHeight: '64px !important',
        }}
      >
        <Box component={Link} to="/" sx={{
          minWidth: 0, width: 'fit-content', display: 'flex', alignItems: 'center',
          gap: 0.75, color: 'inherit', textDecoration: 'none',
        }}>
          <Box component="img" src="/inicio/logo.png" alt="" sx={{
            width: { xs: 30, sm: 44 }, height: { xs: 30, sm: 44 },
            bgcolor: '#fff', p: 0.3, borderRadius: '50%', objectFit: 'cover',
          }} />
          <Typography component="span" sx={{ fontSize: { xs: '0.92rem', sm: '1.25rem' }, fontWeight: 800 }}>
            Sabikids
          </Typography>
        </Box>

        <Button
          component={Link}
          to="/juegos"
          color="inherit"
          aria-current={gamesActive ? 'page' : undefined}
          aria-label="Juegos"
          sx={{
            minWidth: 40, minHeight: 40, gap: 0.75, px: { xs: 1, sm: 2 },
            fontWeight: 800, textTransform: 'none', borderRadius: 3,
            bgcolor: gamesActive ? 'rgba(255,255,255,.24)' : 'transparent',
          }}
        >
          <SportsEsportsIcon />
          <Box component="span" sx={{ display: 'none', '@media (min-width: 375px)': { display: 'inline' } }}>
            Juegos
          </Box>
        </Button>

        <Box sx={{ justifySelf: 'end', display: 'flex', alignItems: 'center', gap: { xs: 0.25, sm: 1 } }}>
          <ToggleButtonGroup
            value={mode}
            exclusive
            onChange={(_, value) => value && setMode(value)}
            aria-label="Modo de visualización"
            sx={{
              bgcolor: 'rgba(255,255,255,.12)', borderRadius: 6, p: 0.25,
              '& .MuiToggleButton-root': {
                color: '#fff', border: 0, borderRadius: '50%', p: 0,
                width: { xs: 36, sm: 40 }, height: { xs: 36, sm: 40 },
              },
              '& .MuiToggleButton-root.Mui-selected': {
                bgcolor: '#fff', color: '#142b51',
                '&:hover': { bgcolor: '#e2ecff' },
              },
            }}
          >
            {modes.map(({ value, label, Icon }) => (
              <ToggleButton key={value} value={value} aria-label={label} title={label}>
                <Icon fontSize="small" />
              </ToggleButton>
            ))}
          </ToggleButtonGroup>

          <Tooltip title={usuario ? 'Mi cuenta' : 'Ingresar'}>
            <IconButton
              color="inherit"
              id="account-button"
              aria-label={usuario ? 'Mi cuenta' : 'Ingresar'}
              aria-haspopup={usuario ? 'menu' : undefined}
              aria-expanded={usuario ? Boolean(anchor) : undefined}
              aria-controls={anchor ? 'account-menu' : undefined}
              onClick={(event) => {
                if (usuario) setAnchor(event.currentTarget);
                else navigate('/login');
              }}
              disabled={loading}
            >
              <AccountCircleIcon sx={{ fontSize: { xs: 24, sm: 30 } }} />
            </IconButton>
          </Tooltip>
          {usuario && (
            <Menu
              anchorEl={anchor}
              open={Boolean(anchor)}
              onClose={closeMenu}
              slotProps={{ list: { id: 'account-menu', 'aria-labelledby': 'account-button' } }}
            >
              <MenuItem component={Link} to="/mi-cuenta" onClick={closeMenu}>Mi panel</MenuItem>
              {usuario.role === 'admin' && (
                <MenuItem component={Link} to="/admin" onClick={closeMenu}>Administración</MenuItem>
              )}
              <MenuItem onClick={handleLogout}>Cerrar sesión</MenuItem>
            </Menu>
          )}
        </Box>
      </Toolbar>
      <Snackbar open={Boolean(logoutError)} autoHideDuration={6000} onClose={() => setLogoutError('')}>
        <Alert severity="error" onClose={() => setLogoutError('')}>{logoutError}</Alert>
      </Snackbar>
    </AppBar>
  );
}
