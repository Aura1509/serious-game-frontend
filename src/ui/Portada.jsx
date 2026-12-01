import { useEffect, useRef } from 'react';

export default function Portada({ cargando, porcentaje, superados, alComenzar }) {
  const boton = useRef(null);
  const avance = Math.round(cargando ? porcentaje : 100);

  useEffect(() => {
    if (!cargando) boton.current?.focus({ focusVisible: false });
  }, [cargando]);

  return (
    <section className="portada" aria-labelledby="titulo-juego">
      <div className="portada-contenido">
        <p className="portada-lugar">Universidad del Valle · Facultad de Ingeniería</p>
        <h1 id="titulo-juego" className="portada-titulo">
          <span className="portada-linea">Serious Game</span>
          <span className="portada-linea portada-destacado">Web 3D</span>
        </h1>
        <p className="portada-lema">
          Recorre el campus, supera los retos y construye la cartelera web de la Facultad.
        </p>
        {cargando ? (
          <div className="portada-carga">
            <div
              className="barra-carga"
              role="progressbar"
              aria-label="Cargando el campus"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={avance}
            >
              <span style={{ width: `${avance}%` }} />
            </div>
            <p>Cargando el campus… {avance} %</p>
          </div>
        ) : (
          <div className="portada-listo">
            <button ref={boton} type="button" className="boton-juego" onClick={alComenzar}>
              Comenzar
            </button>
            <p className="portada-pista" aria-hidden="true">
              Pulsa Enter para comenzar
            </p>
          </div>
        )}
        {superados.length > 0 && (
          <p className="portada-logros">Retos superados en este navegador: {superados.join(', ')}</p>
        )}
      </div>
      <p className="visually-hidden" aria-live="polite">
        {cargando ? '' : 'El campus está listo. Pulsa Comenzar.'}
      </p>
    </section>
  );
}
