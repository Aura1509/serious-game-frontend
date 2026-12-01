import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { mensajesDelCortocircuito, mensajesDeTeoria, pistasDisponibles } from '../asistente/guion.js';
import { detenerLectura, leerEnVozAlta, regionesDe, transcribir } from '../ejecucion/lector.js';
import { useControladorReto } from '../retos/useControladorReto.js';
import Editor from './Editor.jsx';
import Icono from './Icono.jsx';

const ARCHIVOS = { html: 'cartelera.html', css: 'estilos.css', js: 'script.js' };

export default function PanelReto({ reto, progreso, alSuperar, alSalir, marcoTablero, alRobot }) {
  const {
    codigo,
    parte,
    retro,
    superado,
    transicion,
    fallos,
    vistaPrevia,
    conVariantes,
    variante,
    averiado,
    cortes,
    averiar,
    escribir,
    ejecutar,
    continuar,
    reiniciar,
  } = useControladorReto({ reto, progreso, alSuperar });
  const [pistas, setPistas] = useState({ parte: 0, vistas: 0 });
  const [lectura, setLectura] = useState(null);
  const titulo = useRef(null);
  const panel = useRef(null);
  const aviso = useRef(null);
  const avisoCaidas = useRef(null);
  const teoriaRef = useRef(null);
  const actual = reto.partes[parte];
  const { teoria, consigna, ejemplo } = actual;
  const total = reto.partes.length;
  const lista = (conVariantes && averiado ? variante?.pistas : null) ?? actual.pistas ?? [];
  const vistas = pistas.parte === parte ? pistas.vistas : 0;
  const disponibles = pistasDisponibles({ pistas: lista }, fallos);
  const sonando = Boolean(lectura?.sonando);
  const esperando = conVariantes && !averiado;
  const lector = useMemo(() => (reto.lector ? regionesDe(codigo) : null), [reto.lector, codigo]);
  const reconocidas = lector?.regiones.filter((region) => region.presente).length ?? 0;
  const claseTablero = ['tablero-vivo', sonando && 'sonando', cortes > 0 && `corte-${cortes % 2 ? 'a' : 'b'}`]
    .filter(Boolean)
    .join(' ');

  const presentar = useEffectEvent(() => {
    if (conVariantes) {
      alRobot([
        ...(reto.repaso ?? []).map((texto, i) => ({
          texto,
          expresion: i === 0 ? 'feliz' : null,
          gesto: i === 0 ? 'saludar' : null,
          etiqueta: i === 0 ? reto.id : 'Repaso',
        })),
        ...mensajesDelCortocircuito(averiar),
      ]);
      return;
    }
    alRobot([
      {
        texto: 'Tu cartelera se proyecta en el tablero: cada cambio en el código se ve aquí.',
        expresion: 'feliz',
        gesto: 'saludar',
        etiqueta: reto.id,
      },
      total > 1 && {
        texto: `Este reto tiene ${total} partes. Empecemos por la parte 1.`,
        etiqueta: reto.id,
      },
      ...mensajesDeTeoria(reto.partes[0], 1, total),
    ]);
  });

  const comentar = useEffectEvent((resultado) => {
    if (resultado.aprobado) {
      alRobot({
        texto: `¡Muy bien! Superaste la parte ${parte} de ${total}, pero el reto sigue. Pulsa «Empezar la parte ${parte + 1}» para ver lo que falta.`,
        expresion: 'feliz',
        gesto: 'saludar',
        etiqueta: 'Parte superada',
      });
      return;
    }
    alRobot([
      { texto: resultado.mensajes[0], expresion: 'preocupado', etiqueta: 'Revisa esto' },
      vistas < disponibles && {
        texto: 'Si te atascas, pídeme una pista con el botón Pedir pista.',
        expresion: 'pensar',
      },
    ]);
  });

  useEffect(() => {
    titulo.current?.focus();
    presentar();
    return () => detenerLectura();
  }, []);

  useEffect(() => {
    if (retro && !superado) comentar(retro);
  }, [retro, superado]);

  useEffect(() => {
    if (!transicion) return;
    panel.current?.scrollTo({ top: 0 });
    aviso.current?.focus();
  }, [transicion]);

  useEffect(() => {
    if (cortes > 0) avisoCaidas.current?.focus();
  }, [cortes]);

  function saltarRepaso() {
    alRobot(mensajesDelCortocircuito(averiar));
  }

  function empezarParte() {
    continuar();
    alRobot(mensajesDeTeoria(actual, parte + 1, total));
    requestAnimationFrame(() => {
      const resumen = teoriaRef.current?.querySelector('summary');
      resumen?.focus();
      resumen?.scrollIntoView({ block: 'start' });
    });
  }

  function pedirPista() {
    if (vistas >= disponibles) return;
    setPistas({ parte, vistas: vistas + 1 });
    alRobot({
      texto: lista[vistas],
      expresion: 'pensar',
      etiqueta: `Pista ${vistas + 1} de ${lista.length}`,
    });
  }

  function detener() {
    detenerLectura();
    setLectura((previa) => (previa ? { ...previa, sonando: false, actual: -1 } : previa));
  }

  function escuchar() {
    if (sonando) {
      detener();
      return;
    }
    const lineas = transcribir(reto.editable === 'html' ? codigo : reto.base.html);
    setLectura({ lineas, actual: -1, sonando: true, sinVoz: false });
    const conVoz = leerEnVozAlta(lineas, {
      alLinea: (actual) => setLectura((previa) => (previa ? { ...previa, actual } : previa)),
      alTerminar: () => setLectura((previa) => (previa ? { ...previa, sonando: false, actual: -1 } : previa)),
    });
    if (!conVoz) setLectura({ lineas, actual: -1, sonando: false, sinVoz: true });
  }

  function reiniciarTodo() {
    detener();
    setLectura(null);
    setPistas({ parte: 0, vistas: 0 });
    reiniciar();
    if (conVariantes && averiado) alRobot(mensajesDelCortocircuito(null, { otra: true }));
  }

  return (
    <>
      <div ref={marcoTablero} className={claseTablero}>
        <span className="tablero-etiqueta" aria-hidden="true">
          En vivo
        </span>
        <iframe
          ref={vistaPrevia}
          id="vista-previa"
          title="Vista previa de la cartelera, proyectada en el tablero"
        />
      </div>
      {lector && (
        <section className="hud-lector" aria-labelledby="titulo-lector">
          <h2 id="titulo-lector">Lo que reconoce el lector de pantalla</h2>
          <p className="hud-lector-cuenta" aria-live="polite">
            {reconocidas} de {lector.regiones.length} regiones reconocidas
          </p>
          <ul>
            {lector.regiones.map((region) => (
              <li key={region.etiqueta} className={region.presente ? 'reconocida' : ''}>
                <span aria-hidden="true">{region.presente ? '✓' : '○'}</span> {region.nombre}{' '}
                <code>&lt;{region.etiqueta}&gt;</code>
                <span className="visually-hidden">{region.presente ? ', reconocida' : ', todavía no'}</span>
              </li>
            ))}
          </ul>
          {lector.contenidos.length > 0 && (
            <>
              <p className="hud-lector-dentro">Dentro del contenido principal</p>
              <ul>
                {lector.contenidos.map((contenido, i) => (
                  <li key={`${i}-${contenido.titulo}`} className="reconocida">
                    <span aria-hidden="true">✓</span> {contenido.nombre}
                    {contenido.titulo ? `: ${contenido.titulo}` : ''}{' '}
                    <code>&lt;{contenido.etiqueta}&gt;</code>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
      <aside ref={panel} className="panel" aria-labelledby="titulo-reto">
        <div className="panel-cabecera">
          <p className="lugar">{reto.lugar}</p>
          <button type="button" onClick={alSalir}>
            Volver al campus (Esc)
          </button>
        </div>
        <h1 id="titulo-reto" ref={titulo} tabIndex={-1}>
          <span className="chip-reto">{reto.id}</span> {reto.titulo}
        </h1>
        {total > 1 && (
          <ol className="pasos" aria-label={`Partes del reto: vas en la parte ${parte + 1} de ${total}`}>
            {reto.partes.map((_, i) => (
              <li
                key={i}
                className={i < parte || superado ? 'hecho' : i === parte ? 'actual' : ''}
                aria-current={i === parte && !superado ? 'step' : undefined}
              >
                <span aria-hidden="true">{i < parte || superado ? '✓' : i + 1}</span>
                Parte {i + 1} de {total}
              </li>
            ))}
          </ol>
        )}
        {transicion ? (
          <section className="parte-superada" aria-labelledby="titulo-parte-superada">
            <span className="parte-superada-sello" aria-hidden="true">
              ✓
            </span>
            <h2 id="titulo-parte-superada" ref={aviso} tabIndex={-1}>
              ¡Parte {parte} de {total} superada!
            </h2>
            {retro?.mensajes[0] && <p>{retro.mensajes[0]}</p>}
            <p className="parte-superada-sigue">
              El reto todavía no termina: falta la parte {parte + 1}, con su propia teoría y lo que debes
              hacer.
            </p>
            <button type="button" className="principal" onClick={empezarParte}>
              Empezar la parte {parte + 1} <span aria-hidden="true">→</span>
            </button>
          </section>
        ) : (
          <>
            <details ref={teoriaRef} className="tarjeta-reto teoria" open>
              <summary>{total > 1 ? `Teoría de la parte ${parte + 1}` : 'Teoría'}</summary>
              <p>{teoria}</p>
              {ejemplo && (
                <div className="ejemplo-teoria">
                  <p className="ejemplo-titulo">Ejemplo</p>
                  <code>{ejemplo.antes}</code>
                  <span className="visually-hidden">se cambia por</span>
                  <code>{ejemplo.despues}</code>
                </div>
              )}
              <button
                type="button"
                className="secundario"
                onClick={() => alRobot(mensajesDeTeoria(actual, parte + 1, total))}
              >
                Que el robot la explique otra vez
              </button>
            </details>
            {esperando ? (
              <section className="tarjeta-reto antes-del-corte" aria-labelledby="titulo-antes">
                <h2 id="titulo-antes">El robot va a guardar la cartelera</h2>
                <p>
                  Mira la cartelera completa en el tablero mientras el robot repasa el edificio. Cuando
                  termine, intentará guardarla.
                </p>
                <button type="button" className="principal" onClick={saltarRepaso}>
                  Guardar la cartelera ahora
                </button>
              </section>
            ) : (
              <>
                <details className="tarjeta-reto consigna" open>
                  <summary>
                    {total > 1 ? `Qué debes hacer en la parte ${parte + 1}` : 'Qué debes hacer'}
                  </summary>
                  <p>{consigna}</p>
                </details>
                {conVariantes && variante && (
                  <section className="tarjeta-reto caidas" aria-labelledby="titulo-caidas">
                    <h2 id="titulo-caidas" ref={avisoCaidas} tabIndex={-1}>
                      Etiquetas que cayeron al piso
                    </h2>
                    <p className="nota">Se perdieron en el cortocircuito. No dicen dónde iba cada una.</p>
                    <ul className="fichas-caidas">
                      {variante.caidas.map((ficha, i) => (
                        <li key={`${variante.nombre}-${i}`} style={{ '--i': i }}>
                          <code>{ficha}</code>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </>
            )}
          </>
        )}
        {!transicion && !esperando && (
          <>
            <Editor codigo={codigo} archivo={ARCHIVOS[reto.editable]} alEscribir={escribir} />
            <div className="acciones">
              <button type="button" className="principal" onClick={ejecutar}>
                <span aria-hidden="true">▶</span> Ejecutar
              </button>
              <button type="button" onClick={reiniciarTodo}>
                Reiniciar
              </button>
              {reto.lectura && (
                <button
                  type="button"
                  className={sonando ? 'escuchar sonando' : 'escuchar'}
                  onClick={escuchar}
                >
                  <Icono nombre={sonando ? 'detener' : 'altavoz'} />
                  {sonando ? 'Detener la lectura' : 'Escuchar como lector de pantalla'}
                </button>
              )}
            </div>
            <div className="retroalimentacion" aria-live="polite">
              {retro?.mensajes.map((mensaje, i) => (
                <p key={i} className={retro.aprobado ? 'ok' : 'error'}>
                  <span aria-hidden="true">{retro.aprobado ? '✓' : '✗'}</span> {mensaje}
                </p>
              ))}
            </div>
            {lectura && (
              <section className="tarjeta-reto lectura" aria-labelledby="titulo-lectura">
                <div className="lectura-cabecera">
                  <h2 id="titulo-lectura">Lo que oye un lector de pantalla</h2>
                  {sonando && (
                    <span className="ondas-sonido" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                </div>
                {lectura.sinVoz && (
                  <p className="nota">Tu navegador no tiene voz para leerla; esta es la transcripción.</p>
                )}
                <ol className="transcripcion">
                  {lectura.lineas.map((linea, i) => (
                    <li
                      key={`${i}-${linea}`}
                      className={[i === lectura.actual && 'actual', linea.startsWith('Imagen') && 'imagen']
                        .filter(Boolean)
                        .join(' ')}
                      aria-current={i === lectura.actual ? 'true' : undefined}
                    >
                      {linea}
                    </li>
                  ))}
                </ol>
              </section>
            )}
            {lista.length > 0 && !superado && (
              <section className="tarjeta-reto pistas" aria-labelledby="titulo-pistas">
                <h2 id="titulo-pistas">Pistas del robot</h2>
                <div aria-live="polite">
                  {vistas > 0 && (
                    <ol>
                      {lista.slice(0, vistas).map((pista) => (
                        <li key={pista}>{pista}</li>
                      ))}
                    </ol>
                  )}
                </div>
                <button type="button" onClick={pedirPista} disabled={vistas >= disponibles}>
                  {vistas >= lista.length
                    ? 'Ya tienes todas las pistas'
                    : `Pedir pista ${vistas + 1} de ${lista.length}`}
                </button>
                {vistas < lista.length && vistas >= disponibles && (
                  <p className="nota">La siguiente pista se desbloquea después de tu próximo intento.</p>
                )}
              </section>
            )}
          </>
        )}
      </aside>
    </>
  );
}
