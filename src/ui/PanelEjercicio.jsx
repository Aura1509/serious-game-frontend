import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useControladorEjercicio } from '../ejercicios/useControladorEjercicio.js';
import Editor from './Editor.jsx';

const ARCHIVOS = { html: 'pagina.html', css: 'estilos.css', js: 'script.js' };
const TEMAS = { html: 'HTML', css: 'CSS', js: 'JavaScript' };

export default function PanelEjercicio({
  ejercicio,
  persona,
  repaso = false,
  progreso,
  alSuperar,
  alSalir,
  alRobot,
}) {
  const { codigo, retro, superado, vistaPrevia, escribir, ejecutar, reiniciar } = useControladorEjercicio({
    ejercicio,
    progreso,
    alSuperar,
  });
  const [pistaVista, setPistaVista] = useState(false);
  const titulo = useRef(null);
  const panel = useRef(null);
  const aviso = useRef(null);
  const nombre = persona?.nombre ?? ejercicio.estudiante;
  const acento = persona?.acento;

  const presentar = useEffectEvent(() => {
    alRobot({
      texto: repaso
        ? `Mira otra vez el ejercicio de ${nombre}. Ya lo resolviste una vez: hoy intenta hacerlo sin la pista.`
        : `Mira el ejercicio de ${nombre}: lee lo que te pide, corrige el código en el editor y pulsa Ejecutar.`,
      expresion: 'feliz',
      gesto: 'saludar',
      etiqueta: ejercicio.id,
    });
  });

  const comentar = useEffectEvent((resultado) => {
    if (resultado.aprobado) {
      alRobot({
        texto: `¡${nombre} ya puede seguir! Ayudar a otros también enseña: explicar algo es la mejor forma de entenderlo.`,
        expresion: 'feliz',
        gesto: 'saludar',
        etiqueta: 'Ejercicio resuelto',
      });
      return;
    }
    alRobot([
      { texto: resultado.mensajes[0], expresion: 'preocupado', etiqueta: 'Revisa esto' },
      !pistaVista && {
        texto: 'Si te atascas, pídeme la pista con el botón Pedir pista.',
        expresion: 'pensar',
      },
    ]);
  });

  useEffect(() => {
    titulo.current?.focus();
    presentar();
  }, []);

  useEffect(() => {
    if (retro) comentar(retro);
  }, [retro]);

  useEffect(() => {
    if (!superado) return;
    panel.current?.scrollTo({ top: 0 });
    aviso.current?.focus();
  }, [superado]);

  function pedirPista() {
    if (pistaVista) return;
    setPistaVista(true);
    alRobot({ texto: ejercicio.pista, expresion: 'pensar', etiqueta: 'Pista' });
  }

  return (
    <aside ref={panel} className="panel panel-ejercicio" aria-labelledby="titulo-ejercicio">
      <div className="panel-cabecera">
        <p className="lugar">Zona de estudio · Ejercicio de {TEMAS[ejercicio.tema]}</p>
        <button type="button" onClick={alSalir}>
          Volver al campus (Esc)
        </button>
      </div>
      <h1 id="titulo-ejercicio" ref={titulo} tabIndex={-1}>
        <span className="chip-reto">{ejercicio.id}</span> {ejercicio.titulo}
        {ejercicio.previo && <span className="distintivo-repaso">Repaso</span>}
      </h1>
      <section
        className="peticion"
        style={{ '--acento-estudiante': acento }}
        aria-labelledby="nombre-estudiante"
      >
        <h2 id="nombre-estudiante" className="peticion-nombre">
          {nombre}
          {persona?.rol && <span className="rol">{persona.rol}</span>}
        </h2>
        <p>{ejercicio.peticion}</p>
      </section>
      {superado ? (
        <section className="parte-superada" aria-labelledby="titulo-listo">
          <span className="parte-superada-sello" aria-hidden="true">
            ✓
          </span>
          <h2 id="titulo-listo" ref={aviso} tabIndex={-1}>
            ¡Listo!
          </h2>
          <div className="peticion gracias" style={{ '--acento-estudiante': acento }}>
            <p className="peticion-nombre">{nombre}</p>
            <p>{ejercicio.gracias}</p>
          </div>
          <button type="button" className="principal" onClick={alSalir}>
            Volver al campus
          </button>
        </section>
      ) : (
        <details className="tarjeta-reto consigna" open>
          <summary>Qué debes hacer</summary>
          <p>{ejercicio.consigna}</p>
        </details>
      )}
      <div className="vista-ejercicio">
        <span className="tablero-etiqueta" aria-hidden="true">
          Vista previa
        </span>
        <iframe ref={vistaPrevia} title={`Vista previa de la página de ${nombre}`} />
      </div>
      <Editor codigo={codigo} archivo={ARCHIVOS[ejercicio.editable]} alEscribir={escribir} />
      <div className="acciones">
        <button type="button" className="principal" onClick={ejecutar}>
          <span aria-hidden="true">▶</span> Ejecutar
        </button>
        <button type="button" onClick={reiniciar}>
          Reiniciar
        </button>
      </div>
      <div className="retroalimentacion" aria-live="polite">
        {retro?.mensajes.map((mensaje, i) => (
          <p key={i} className={retro.aprobado ? 'ok' : 'error'}>
            <span aria-hidden="true">{retro.aprobado ? '✓' : '✗'}</span> {mensaje}
          </p>
        ))}
      </div>
      {!superado && (
        <section className="tarjeta-reto pistas" aria-labelledby="titulo-pista">
          <h2 id="titulo-pista">Pista del robot</h2>
          <div aria-live="polite">{pistaVista && <p>{ejercicio.pista}</p>}</div>
          <button type="button" onClick={pedirPista} disabled={pistaVista}>
            {pistaVista ? 'Ya tienes la pista' : 'Pedir pista'}
          </button>
        </section>
      )}
    </aside>
  );
}
