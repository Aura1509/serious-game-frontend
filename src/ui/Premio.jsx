import { useEffect, useRef } from 'react';
import { textoDelPremio } from '../logros/premios.js';
import Icono from './Icono.jsx';

const CHISPAS = Array.from({ length: 14 }, (_, i) => i);

export default function Premio({ premio, alCerrar }) {
  const boton = useRef(null);
  const texto = textoDelPremio(premio);
  const mascara = `url("${texto.imagen}")`;

  useEffect(() => {
    boton.current?.focus();
  }, []);

  function alPulsarTecla(evento) {
    if (evento.key !== 'Escape') return;
    evento.stopPropagation();
    alCerrar();
  }

  return (
    <div
      className={`premio premio-${premio.tipo}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="premio-nombre"
      aria-describedby={premio.robot ? 'premio-detalle premio-robot' : 'premio-detalle'}
      onKeyDown={alPulsarTecla}
    >
      <div className="premio-rayos" aria-hidden="true" />
      <div className="premio-centro">
        <div className="premio-insignia">
          <img src={texto.imagen} alt="" width="240" height="240" />
          <span
            className="premio-brillo"
            style={{ maskImage: mascara, WebkitMaskImage: mascara }}
            aria-hidden="true"
          />
          {CHISPAS.map((i) => (
            <span key={i} className="premio-chispa" style={{ '--i': i }} aria-hidden="true" />
          ))}
        </div>
        <p className="premio-aviso">{texto.aviso}</p>
        <h2 id="premio-nombre" className="premio-nombre">
          {texto.nombre}
        </h2>
        <p id="premio-detalle" className="premio-detalle">
          {texto.detalle}
          <br />
          {texto.cierre}
        </p>
        {premio.robot && (
          <div className="premio-robot">
            <span className="premio-robot-cara" aria-hidden="true">
              <Icono nombre="robot" />
            </span>
            <p id="premio-robot">
              <span className="premio-robot-nombre">Robot asistente</span>
              {premio.robot}
            </p>
          </div>
        )}
        <button ref={boton} type="button" className="boton-juego premio-boton" onClick={alCerrar}>
          {premio.ultimo ? 'Volver al campus' : 'Continuar'}
        </button>
      </div>
    </div>
  );
}
