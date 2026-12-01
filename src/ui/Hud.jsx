import { useEffect, useState } from 'react';
import { CUPULA, EDIFICIOS, ORDEN_DE_MEDALLAS, llavesGanadas } from '../logros/logros.js';
import { imagenDeLlave, imagenDeMedalla } from '../logros/dibujos.js';
import Icono from './Icono.jsx';

const DESPLEGABLE = '.hud-desplegable';

function enfocarBoton(id) {
  document.querySelector(`[aria-controls="${id}"]`)?.focus();
}

function Desplegable({ id, clase, icono, etiqueta, abierto, alAlternar, novedad = false, children }) {
  return (
    <div className={`hud-desplegable hud-${clase}`}>
      <button
        type="button"
        className="hud-icono"
        aria-label={novedad ? `${etiqueta}, nuevo` : etiqueta}
        aria-expanded={abierto}
        aria-controls={id}
        onClick={alAlternar}
      >
        <Icono nombre={icono} />
        {novedad && <span className="hud-novedad" aria-hidden="true" />}
      </button>
      <div id={id} className="hud-panel" hidden={!abierto}>
        {children}
      </div>
    </div>
  );
}

function Logros({ superados }) {
  const llaves = llavesGanadas(superados);
  const ganadas = ORDEN_DE_MEDALLAS.filter((id) => superados.includes(id)).length;
  const grupos = [...EDIFICIOS, CUPULA];
  return (
    <>
      <strong className="hud-titulo">Medallas y llaves</strong>
      <p>
        {ganadas} de {ORDEN_DE_MEDALLAS.length} medallas · {llaves.length} de {EDIFICIOS.length} llaves
      </p>
      <ul className="hud-medallas">
        {grupos.map((grupo) => {
          const propias = grupo.retos.filter((id) => superados.includes(id)).length;
          const conLlave = llaves.includes(grupo.id);
          const resumen = grupo.llave
            ? `${grupo.corto}: ${propias} de ${grupo.retos.length} medallas, ${conLlave ? 'con' : 'sin'} ${grupo.llave.toLowerCase()}.`
            : `${grupo.corto}: ${propias} de ${grupo.retos.length} medallas.`;
          return (
            <li key={grupo.id}>
              <span className="visually-hidden">{resumen}</span>
              <span className="hud-medallas-nombre" aria-hidden="true">
                {grupo.corto}
              </span>
              <span className="hud-medallas-fila" aria-hidden="true">
                {grupo.retos.map((id) => (
                  <img
                    key={id}
                    src={imagenDeMedalla(id, !superados.includes(id))}
                    alt=""
                    width="30"
                    height="30"
                  />
                ))}
                {grupo.llave && (
                  <img
                    className="hud-medallas-llave"
                    src={imagenDeLlave(grupo.id, !conLlave)}
                    alt=""
                    width="30"
                    height="30"
                  />
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default function Hud({
  zona,
  objetivo,
  objetivoNuevo,
  alLeerObjetivo,
  superados = [],
  logrosNuevos = false,
  alLeerLogros,
  accion,
  alInteractuar,
  alAyuda,
  alPedirConsejo,
  alGirar,
  alVolverAlJuego,
  pausa,
  pausaDelSistema,
  alAlternarPausa,
  deNoche = false,
  alAlternarDiaNoche,
}) {
  const [abierto, setAbierto] = useState(null);

  useEffect(() => {
    if (!abierto) return undefined;
    const alPulsarFuera = (evento) => {
      if (!evento.target.closest?.(DESPLEGABLE)) setAbierto(null);
    };
    const alEscape = (evento) => {
      if (evento.key !== 'Escape') return;
      evento.stopPropagation();
      setAbierto(null);
      if (evento.target.closest?.(DESPLEGABLE)) enfocarBoton(abierto);
    };
    document.addEventListener('pointerdown', alPulsarFuera);
    document.addEventListener('keydown', alEscape);
    return () => {
      document.removeEventListener('pointerdown', alPulsarFuera);
      document.removeEventListener('keydown', alEscape);
    };
  }, [abierto]);

  const alternar = (id, volver) => (evento) => {
    const abrir = abierto !== id;
    setAbierto(abrir ? id : null);
    if (abrir && id === 'hud-objetivo') alLeerObjetivo();
    if (abrir && id === 'hud-logros') alLeerLogros?.();
    if (volver && evento.detail > 0) alVolverAlJuego();
  };

  const elegir =
    (accionElegida, seguirAbierto = false) =>
    (evento) => {
      accionElegida();
      if (!seguirAbierto) setAbierto(null);
      if (evento.detail > 0) alVolverAlJuego();
      else if (!seguirAbierto) enfocarBoton('hud-menu');
    };

  const opciones = [
    { id: 'ayuda', icono: 'ayuda', texto: 'Ayuda y opciones', tecla: 'H', alElegir: elegir(alAyuda) },
    {
      id: 'consejo',
      icono: 'robot',
      texto: 'Pedir un consejo al robot',
      tecla: 'R',
      alElegir: elegir(alPedirConsejo),
    },
    {
      id: 'izquierda',
      icono: 'girarIzquierda',
      texto: 'Girar a la izquierda',
      tecla: 'Q',
      alElegir: elegir(() => alGirar(1), true),
    },
    {
      id: 'derecha',
      icono: 'girarDerecha',
      texto: 'Girar a la derecha',
      tecla: 'E',
      alElegir: elegir(() => alGirar(-1), true),
    },
    {
      id: 'horario',
      icono: deNoche ? 'sol' : 'luna',
      texto: deNoche ? 'Cambiar a día' : 'Cambiar a noche',
      tecla: 'N',
      alElegir: elegir(alAlternarDiaNoche),
    },
    {
      id: 'pausa',
      icono: pausa && !pausaDelSistema ? 'reanudar' : 'pausa',
      texto: pausaDelSistema
        ? 'Animaciones en pausa por tu sistema'
        : pausa
          ? 'Reanudar animaciones'
          : 'Pausar animaciones',
      alElegir: elegir(alAlternarPausa),
      desactivada: pausaDelSistema,
    },
  ];

  return (
    <div className="hud">
      <section className="hud-info" aria-label="Estado del recorrido">
        <Desplegable
          id="hud-lugar"
          clase="lugar"
          icono="lugar"
          etiqueta="Dónde estás"
          abierto={abierto === 'hud-lugar'}
          alAlternar={alternar('hud-lugar', true)}
        >
          <strong className="hud-titulo">Dónde estás</strong>
          <p>{zona ? `Estás en ${zona}.` : 'Estás en el campus.'}</p>
        </Desplegable>
        <Desplegable
          id="hud-objetivo"
          clase="objetivo"
          icono="objetivo"
          etiqueta="Objetivo"
          novedad={objetivoNuevo}
          abierto={abierto === 'hud-objetivo'}
          alAlternar={alternar('hud-objetivo', true)}
        >
          <strong className="hud-titulo">Objetivo</strong>
          <p>{objetivo}</p>
        </Desplegable>
        <Desplegable
          id="hud-logros"
          clase="logros"
          icono="medalla"
          etiqueta="Medallas y llaves"
          novedad={logrosNuevos}
          abierto={abierto === 'hud-logros'}
          alAlternar={alternar('hud-logros', true)}
        >
          <Logros superados={superados} />
        </Desplegable>
      </section>
      {accion && (
        <div className="hud-accion">
          <button type="button" onClick={alInteractuar}>
            <span className="tecla">{accion.startsWith('Hablar') ? 'Espacio o Enter' : 'Enter'}</span>{' '}
            {accion}
          </button>
        </div>
      )}
      <Desplegable
        id="hud-menu"
        clase="menu"
        icono={abierto === 'hud-menu' ? 'cerrar' : 'menu'}
        etiqueta="Menú"
        abierto={abierto === 'hud-menu'}
        alAlternar={alternar('hud-menu', false)}
      >
        <ul className="hud-opciones">
          {opciones.map((opcion) => (
            <li key={opcion.id}>
              <button
                type="button"
                onClick={opcion.alElegir}
                disabled={opcion.desactivada}
                aria-keyshortcuts={opcion.tecla}
              >
                <Icono nombre={opcion.icono} />
                <span>{opcion.texto}</span>
                {opcion.tecla && (
                  <span className="tecla" aria-hidden="true">
                    {opcion.tecla}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </Desplegable>
    </div>
  );
}
