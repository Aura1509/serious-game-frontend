import { useEffect, useRef, useState } from 'react';
import { GRUPOS, avatarPorId, avataresDelGrupo } from '../escena/avatares.js';
import Controles from './Controles.jsx';

export default function EleccionAvatar({ avatar, retratos = {}, alElegirAvatar, alJugar }) {
  const lista = useRef(null);
  const elegido = avatarPorId(avatar);
  const [grupo, setGrupo] = useState(elegido.grupo);
  const opciones = avataresDelGrupo(grupo);
  const indice = Math.max(
    0,
    opciones.findIndex((opcion) => opcion.id === elegido.id),
  );

  useEffect(() => {
    lista.current?.querySelector('input:checked')?.focus({ focusVisible: false });
  }, []);

  const cambiarGrupo = (nuevo) => {
    setGrupo(nuevo);
    if (elegido.grupo !== nuevo) alElegirAvatar(avataresDelGrupo(nuevo)[0].id);
  };
  const pasar = (paso) => alElegirAvatar(opciones[(indice + paso + opciones.length) % opciones.length].id);

  return (
    <section className="eleccion-avatar" aria-labelledby="titulo-eleccion">
      <div className="panel-eleccion">
        <p className="paso-eleccion">Antes de empezar</p>
        <h2 id="titulo-eleccion">Elige tu avatar</h2>
        <fieldset className="eleccion">
          <legend>¿Tu avatar es mujer u hombre?</legend>
          <div className="grupos">
            {GRUPOS.map((opcion) => (
              <label key={opcion.id} className="opcion-grupo">
                <input
                  type="radio"
                  name="grupo-avatar"
                  value={opcion.id}
                  checked={grupo === opcion.id}
                  onChange={() => cambiarGrupo(opcion.id)}
                />
                <span>{opcion.nombre}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="eleccion">
          <legend>Avatares</legend>
          <div ref={lista} className="avatares">
            {opciones.map((opcion) => (
              <label key={opcion.id} className="opcion-avatar">
                <input
                  type="radio"
                  name="avatar"
                  value={opcion.id}
                  checked={elegido.id === opcion.id}
                  onChange={() => alElegirAvatar(opcion.id)}
                />
                {retratos[opcion.id] ? (
                  <img src={retratos[opcion.id]} alt="" width="90" height="120" />
                ) : (
                  <span className="retrato-vacio" aria-hidden="true" />
                )}
                <span>{opcion.nombre}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <button type="button" className="boton-juego" onClick={alJugar}>
          ¡A jugar!
        </button>
        <details className="ver-controles">
          <summary>Ver los controles</summary>
          <Controles />
        </details>
      </div>
      <div className="vitrina">
        <button type="button" className="flecha" aria-label="Avatar anterior" onClick={() => pasar(-1)}>
          ‹
        </button>
        <p className="nombre-avatar" aria-live="polite">
          {elegido.nombre}
        </p>
        <button type="button" className="flecha" aria-label="Avatar siguiente" onClick={() => pasar(1)}>
          ›
        </button>
      </div>
    </section>
  );
}
