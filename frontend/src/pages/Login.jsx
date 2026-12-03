import { useState } from 'react';
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(state?.from ?? '/mi-cuenta', { replace: true });
    } catch (error) {
      setError(error.message || 'No se pudo iniciar sesión');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{
      flex: 1, display: 'grid', placeItems: 'center', p: { xs: 2, sm: 3 },
      backgroundImage: "linear-gradient(var(--auth-overlay-start), var(--auth-overlay-end)), url('/inicio/fondo-login.png')",
      backgroundSize: 'cover', backgroundPosition: 'center',
    }}>
      <Paper elevation={6} sx={{ width: '100%', maxWidth: 420, p: { xs: 2.5, sm: 4 }, borderRadius: 4 }}>
        <Stack component="form" onSubmit={handleLogin} spacing={2}>
          <Typography component="h1" variant="h4" align="center" fontWeight="bold">Iniciar sesión</Typography>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Correo electrónico"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <TextField
            label="Contraseña"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Ingresando…' : 'Iniciar sesión'}
          </Button>
          <Typography variant="body2" align="center">
            ¿No tenés una cuenta? <Link className="panel-link" to="/register">Registrate</Link>
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}
