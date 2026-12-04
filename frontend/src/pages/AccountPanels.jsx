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

const subjects = [
  { name: 'Matemática', path: 'matematica', levels: true, games: [
    ['memory_tables', 'Memotest de Tablas', 'memotest', 'memotest.png'],
    ['sumas_restas', 'Sumas y Restas', 'sumas-restas', 'sumas-restas.png'],
    ['fracciones_visuales', 'Fracciones Visuales', 'fracciones-visuales', 'fracciones-visuales.png'],
    ['mayor_menor_igual', 'Mayor, menor o igual', 'mayor-menor-igual', 'mayor-menor-igual.png'],
    ['geometria', 'Geometría', 'geometria', 'geometria.png'],
  ] },
  { name: 'Lengua', path: 'lengua', games: [
    ['lengua_sopa_letras', 'Sopa de Letras', 'sopa-letras', 'mapa-lengua.png', 'Mejor resultado en estrellas'],
    ['lengua_crucigrama', 'Crucigrama', 'crucigrama', 'mapa-lengua.png', 'Más palabras completadas'],
  ] },
  { name: 'Ciencias Sociales', path: 'sociales', games: [
    ['sociales_crucigrama', 'El Crucigrama Social', 'crucigrama', '/juegos/Sociales/juego1-crucigrama.png', 'Más palabras completadas'],
    ['sociales_banderas', 'Reconocé las banderas', 'banderas', '/juegos/Sociales/juego2-banderas.png'],
    ['sociales_donde_pertenece', '¿Dónde pertenece?', 'donde-pertenece', '/juegos/Sociales/juego3-mundo.png'],
  ] },
  { name: 'Ciencias Naturales', path: 'naturales', games: [
    ['comida_saludable', 'Plato saludable', 'comida-saludable', 'estaciones/estacion-plato-saludable.png'],
    ['habitats', 'Hábitats', 'habitats', 'estaciones/estacion-habitats.png'],
    ['que_comen', 'Qué comen', 'que-comen', 'estaciones/estacion-que-comen.png'],
    ['sentidos', 'Los sentidos', 'sentidos', 'estaciones/estacion-sentidos.png'],
    ['ciclo_agua', 'Ciclo del agua', 'ciclo-agua', 'estaciones/estacion-ciclo-agua.png'],
  ] },
  { name: 'Inglés', path: 'ingles', games: [
    ['ingles_vocabulario', 'Vocabulario', 'vocabulario', 'estaciones/estacion-vocabulario.png'],
    ['ingles_animales', 'Animales', 'animales', 'estaciones/estacion-animales.png'],
    ['ingles_colores', 'Colores', 'colores', 'estaciones/estacion-colores.png'],
    ['ingles_deportes', 'Deportes', 'deportes', 'estaciones/estacion-deportes.png'],
    ['ingles_rutinas', 'Rutinas', 'rutinas', 'estaciones/estacion-rutinas.png'],
  ] },
  { name: 'Música', path: 'musica', levels: true, games: [
    ['piano-magico', 'Piano Mágico', 'piano-magico', 'isla_musica.png'],
  ] },
];

const knownGames = new Set(subjects.flatMap(({ games }) => games.map(([key]) => key)));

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

function ProgressCard({ entry, name, path, image, levels, scoreLabel = 'Mejor puntaje' }) {

  return (
    <li className="progress-card">
      <div className="progress-card-title">
        <span className="panel-symbol">
          {image ? <img src={image} alt="" loading="lazy" /> : <SportsEsportsOutlinedIcon />}
        </span>
        <h4>
          {path ? <Link to={path}>{name}</Link> : name}
        </h4>
      </div>
      <dl className="progress-card-stats">
        {levels && (
          <div>
            <dt>Nivel desbloqueado</dt>
            <dd>{numberFormat.format(entry.max_level)}</dd>
          </div>
        )}
        <div>
          <dt>{scoreLabel}</dt>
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

function SubjectProgress({ progress }) {
  const entries = new Map(progress.map((entry) => [entry.game_key, entry]));
  const otherGames = progress.filter((entry) => !knownGames.has(entry.game_key));

  return (
    <div className="progress-subjects">
      {subjects.map((subject) => {
        const saved = subject.games.filter(([key]) => entries.has(key));
        const base = `/juegos/${subject.path}`;
        return (
          <section key={subject.path}>
            <div className="progress-subject-heading">
              <h3><Link to={base}>{subject.name}</Link></h3>
              <span>{saved.length} de {subject.games.length} con progreso</span>
            </div>
            {saved.length > 0 && (
              <ul className="progress-grid">
                {saved.map(([key, name, route, image, scoreLabel]) => (
                  <ProgressCard
                    key={key}
                    entry={entries.get(key)}
                    name={name}
                    path={`${base}/${route}`}
                    image={image?.startsWith('/') ? image : image && `${base}/${image}`}
                    levels={subject.levels}
                    scoreLabel={scoreLabel}
                  />
                ))}
              </ul>
            )}
          </section>
        );
      })}
      {otherGames.length > 0 && (
        <section>
          <h3>Otros juegos</h3>
          <ul className="progress-grid">
            {otherGames.map((entry) => (
              <ProgressCard key={entry.game_key} entry={entry} name={entry.game_key.replace(/[_-]/g, ' ')} levels />
            ))}
          </ul>
        </section>
      )}
    </div>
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
          {progress && <SubjectProgress progress={progress} />}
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
