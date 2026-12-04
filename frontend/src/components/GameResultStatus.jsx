import { useState } from 'react';
import { Button, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { requestApi } from '../api';

export function useSavedResult(gameKey) {
  const { usuario } = useAuth();
  const [result, setResult] = useState(null);
  const userId = usuario?.id_usuario;

  async function save(score, level) {
    if (!userId) return;

    const pending = { score, level, userId, status: 'saving' };
    setResult(pending);
    const finish = (status) => {
      setResult((current) => current === pending ? { ...pending, status } : current);
    };

    try {
      await requestApi('progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ game_key: gameKey, score, level }),
      });
      finish('saved');
    } catch (error) {
      finish(error.status === 401 ? 'expired' : 'failed');
    }
  }

  const current = result?.userId === userId ? result : null;
  return {
    save,
    status: current?.status,
    retry: () => { if (current?.status === 'failed') void save(current.score, current.level); },
  };
}

export default function GameResultStatus({ result }) {
  if (!result.status) return null;

  return (
    <Typography component="div" role="status" variant="body2" color="text.secondary"
      sx={{ my: 1, px: 1.5, py: 0.5, display: 'inline-block', borderRadius: 2, bgcolor: 'background.paper' }}>
      {result.status === 'saving' && 'Guardando progreso…'}
      {result.status === 'saved' && 'Progreso guardado en Mi panel.'}
      {result.status === 'expired' && 'La sesión venció. Volvé a iniciar sesión para guardar nuevas partidas.'}
      {result.status === 'failed' && (
        <>
          El progreso quedó pendiente.
          <Button onClick={result.retry} size="small">Reintentar</Button>
        </>
      )}
    </Typography>
  );
}
