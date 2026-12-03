import React from 'react';
import { useNavigate } from 'react-router-dom';

import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';

import '../../styles/Sociales.css';

const juegos = [
  {
    id: 1,
    nombre: 'El Crucigrama Social',
    imagen: '/juegos/Sociales/juego1-crucigrama.png',
    ruta: '/juegos/sociales/crucigrama',
    clase: 'juego-1',
  },
  {
    id: 2,
    nombre: 'Reconocé las banderas',
    imagen: '/juegos/Sociales/juego2-banderas.png',
    ruta: '/juegos/sociales/banderas',
    clase: 'juego-2',
  },
  {
    id: 3,
    nombre: '¿Dónde pertenece?',
    imagen: '/juegos/Sociales/juego3-mundo.png',
    ruta: '/juegos/sociales/donde-pertenece',
    clase: 'juego-3',
  },
];

export default function Sociales() {
  const navigate = useNavigate();

  const entrarAlJuego = (juego) => {
    navigate(juego.ruta);
  };

  return (
    <div className="sociales-mundo">

      {/* FONDO */}
      <img
        src="/juegos/Sociales/fondo-sociales.png"
        alt=""
        className="fondo-sociales"
      />

      {/* VOLVER A MATERIAS */}
      <button
        type="button"
        className="sociales-volver-btn"
        onClick={() => navigate('/juegos')}
      >
        <ArrowBackRoundedIcon fontSize="small" />
        Volver a materias
      </button>

      {/* TÍTULO */}
      <header className="sociales-titulo">
        <h1>Ciencias Sociales</h1>
        <p>Explorá, aprendé y divertite</p>
      </header>

      <div className="sociales-mapa">
        <img
          src="/juegos/Sociales/tablero-sociales.png"
          alt=""
          className="tablero-sociales"
        />
        <section className="sociales-juegos" aria-label="Juegos de Ciencias Sociales">
          {juegos.map((juego) => (
            <button
              key={juego.id}
              type="button"
              className={`sociales-juego ${juego.clase}`}
              onClick={() => entrarAlJuego(juego)}
              aria-label={`Abrir ${juego.nombre}`}
            >
              <img src={juego.imagen} alt="" />
              <span className="sociales-juego-nombre">{juego.nombre}</span>
            </button>
          ))}
        </section>
      </div>

    </div>
  );
}
