import { useEffect, useState } from 'react';
import {
  Alert, Avatar, Button, Chip, InputAdornment, Pagination, Paper, TextField,
} from '@mui/material';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { requestApi } from '../api';
import { useAuth } from '../context/AuthContext';
import '../styles/AccountPanels.css';

const games = new Map([
  ['memory_tables', ['Memotest de Tablas', '/juegos/matematica/memotest', '/juegos/matematica/memotest.png']],
  ['sumas_restas', ['Sumas y Restas', '/juegos/matematica/sumas-restas', '/juegos/matematica/sumas-restas.png']],
  ['fracciones_visuales', ['Fracciones Visuales', '/juegos/matematica/fracciones-visuales', '/juegos/matematica/fracciones-visuales.png']],
  ['mayor_menor_igual', ['Mayor, menor o igual', '/juegos/matematica/mayor-menor-igual', '/juegos/matematica/mayor-menor-igual.png']],
  ['geometria', ['Geometría', '/juegos/matematica/geometria', '/juegos/matematica/geometria.png']],
  ['piano-magico', ['Piano Mágico', '/juegos/musica/piano-magico', '/juegos/musica/isla_musica.png']],
]);

const numberFormat = new Intl.NumberFormat('es-AR');

function initials(user) {
  return `${user.nombre.trim().charAt(0)}${user.apellido.trim().charAt(0)}`.toLocaleUpperCase('es');
}

function usePanelData(path) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    requestApi(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ path, attempt, data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ path, attempt, error });
      });
    return () => controller.abort();
  }, [path, attempt]);

  const current = result?.path === path && result.attempt === attempt ? result : null;
  return { ...current, loading: !current, retry: () => setAttempt((previous) => previous + 1) };
}

function PanelFrame({ title, admin = false, action, children }) {
  const Icon = admin ? AdminPanelSettingsOutlinedIcon : PersonOutlineRoundedIcon;

  return (
    <div className="account-page">
      <div className="account-content">
        <header className="panel-banner">
          <div className="panel-banner-title">
            <span className="panel-banner-icon"><Icon /></span>
            <h1>{title}</h1>
          </div>
          {action}
        </header>
        {children}
      </div>
    </div>
  );
}

function PanelStatus({ result }) {
  const { pathname } = useLocation();
  if (result.loading) return <p role="status" className="panel-state">Cargando…</p>;
  if (result.error?.status === 401) {
    return <Navigate to="/login" state={{ from: pathname }} replace />;
  }
  if (!result.error) return null;
  return (
    <Alert
      severity="error"
      action={result.error.status !== 403 && <Button onClick={result.retry}>Reintentar</Button>}
    >
      {result.error.message}
    </Alert>
  );
}

function ProgressCard({ entry }) {
  const [name, path, image] = games.get(entry.game_key) ?? [entry.game_key.replace(/[_-]/g, ' ')];

  return (
    <li className="progress-card">
      <div className="progress-card-title">
        <span className="panel-symbol">
          {image ? <img src={image} alt="" loading="lazy" /> : <SportsEsportsOutlinedIcon />}
        </span>
        <h3>
          {path ? <Link to={path}>{name}</Link> : name}
        </h3>
      </div>
      <dl className="progress-card-stats">
        <div>
          <dt>Nivel desbloqueado</dt>
          <dd>{numberFormat.format(entry.max_level)}</dd>
        </div>
        <div>
          <dt>Mejor puntaje</dt>
          <dd>{numberFormat.format(entry.best_score)}</dd>
        </div>
        {entry.best_moves != null && (
          <div>
            <dt>Menos movimientos</dt>
            <dd>{numberFormat.format(entry.best_moves)}</dd>
          </div>
        )}
      </dl>
    </li>
  );
}

function UserPanel({ usuario }) {
  const result = usePanelData('auth/me/progress');
  const progress = result.data?.progreso;

  return (
    <PanelFrame
      title="Mi panel"
      action={(
        <Button component={Link} to="/juegos" className="panel-banner-action" startIcon={<SportsEsportsOutlinedIcon />}>
          Explorar juegos
        </Button>
      )}
    >
      <div className="user-panel-layout">
        <Paper component="section" variant="outlined" className="panel-surface" aria-labelledby="profile-heading">
          <h2 id="profile-heading">Mi perfil</h2>
          <div className="panel-profile">
            <Avatar aria-hidden="true" className="panel-avatar">{initials(usuario)}</Avatar>
            <p>{usuario.nombre} {usuario.apellido}</p>
          </div>
          <dl className="panel-profile-details">
            <div>
              <dt><EmailOutlinedIcon /> Correo</dt>
              <dd>{usuario.email}</dd>
            </div>
            <div>
              <dt><SchoolOutlinedIcon /> Colegio</dt>
              <dd>{usuario.colegio}</dd>
            </div>
          </dl>
        </Paper>

        <Paper component="section" variant="outlined" className="panel-surface" aria-labelledby="progress-heading">
          <div className="panel-section-heading">
            <span className="panel-symbol"><BarChartRoundedIcon /></span>
            <h2 id="progress-heading">Mi progreso</h2>
          </div>
          <PanelStatus result={result} />
          {progress?.length === 0 && (
            <div className="panel-empty">
              <SportsEsportsOutlinedIcon />
              <p>Todavía no hay partidas guardadas.</p>
            </div>
          )}
          {progress?.length > 0 && (
            <ul className="progress-grid">
              {progress.map((entry) => <ProgressCard key={entry.game_key} entry={entry} />)}
            </ul>
          )}
        </Paper>
      </div>
    </PanelFrame>
  );
}

function AdminPanel() {
  const [draft, setDraft] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ page, search });
  const result = usePanelData(`auth/admin/users?${params}`);
  const data = result.data;

  return (
    <PanelFrame
      title="Administración"
      admin
      action={<Button component={Link} to="/mi-cuenta" className="panel-banner-action" startIcon={<PersonOutlineRoundedIcon />}>Mi panel</Button>}
    >
      <Paper component="section" variant="outlined" className="panel-surface account-directory" aria-labelledby="directory-heading">
        <div className="panel-directory-heading">
          <div className="panel-section-heading">
            <span className="panel-symbol"><GroupsOutlinedIcon /></span>
            <h2 id="directory-heading">Cuentas registradas</h2>
          </div>
          {data && <strong className="panel-count" aria-label={`${data.total} cuentas`}>{numberFormat.format(data.total)}</strong>}
        </div>
        <form
          className="panel-search"
          role="search"
          aria-label="Buscar cuentas"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(draft.trim());
            setPage(1);
          }}
        >
          <TextField
            type="search"
            size="small"
            label="Nombre, apellido o correo"
            fullWidth
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              if (!event.target.value) {
                setSearch('');
                setPage(1);
              }
            }}
            slotProps={{
              htmlInput: { maxLength: 120 },
              input: {
                startAdornment: <InputAdornment position="start"><SearchRoundedIcon /></InputAdornment>,
              },
            }}
            sx={{ minWidth: 0 }}
          />
          <Button type="submit" variant="contained">Buscar</Button>
        </form>
        <PanelStatus result={result} />
        {data && (
          <>
            {search && (
              <p className="panel-state" role="status">
                {numberFormat.format(data.coincidencias)} {data.coincidencias === 1 ? 'coincidencia' : 'coincidencias'}
              </p>
            )}
            {data.usuarios.length === 0 && (
              <div className="panel-empty">
                <SearchRoundedIcon />
                <p>{search ? 'No se encontraron cuentas para esa búsqueda.' : 'No hay cuentas en esta página.'}</p>
              </div>
            )}
            <ul className="panel-account-list">
              {data.usuarios.map((user) => (
                <li key={user.id_usuario} className="panel-account-row">
                  <Avatar aria-hidden="true" className="panel-avatar">{initials(user)}</Avatar>
                  <div className="panel-account-identity">
                    <strong>{user.nombre} {user.apellido}</strong>
                    <span>{user.email}</span>
                  </div>
                  <Chip
                    label={user.role === 'admin' ? 'Administrador' : 'Usuario'}
                    icon={user.role === 'admin' ? <AdminPanelSettingsOutlinedIcon /> : undefined}
                    color={user.role === 'admin' ? 'primary' : 'default'}
                    variant="outlined"
                    size="small"
                    className="panel-account-role"
                  />
                </li>
              ))}
            </ul>
            {data.coincidencias > data.porPagina && (
              <Pagination
                aria-label="Páginas de usuarios"
                count={Math.ceil(data.coincidencias / data.porPagina)}
                page={page}
                onChange={(_, next) => setPage(next)}
                siblingCount={0}
                size="small"
                className="panel-pagination"
                getItemAriaLabel={(type, number) => ({
                  previous: 'Página anterior',
                  next: 'Página siguiente',
                  page: `Página ${number}`,
                })[type]}
              />
            )}
          </>
        )}
      </Paper>
    </PanelFrame>
  );
}

export default function AccountPanel({ admin = false }) {
  const { usuario, loading } = useAuth();
  const { pathname } = useLocation();
  if (loading) {
    return (
      <PanelFrame title={admin ? 'Administración' : 'Mi panel'} admin={admin}>
        <p className="panel-state" role="status">Cargando sesión…</p>
      </PanelFrame>
    );
  }
  if (!usuario) return <Navigate to="/login" state={{ from: pathname }} replace />;
  if (admin && usuario.role !== 'admin') {
    return (
      <PanelFrame title="Administración" admin>
        <Alert severity="error">Tu cuenta no tiene acceso al panel de administración.</Alert>
        <Button sx={{ alignSelf: 'flex-start' }} component={Link} to="/mi-cuenta">Ir a mi panel</Button>
      </PanelFrame>
    );
  }
  return admin ? <AdminPanel /> : <UserPanel usuario={usuario} />;
}
