import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { cargarBanco } from './retos/banco.js';
import { ejercicioDe } from './ejercicios/asignacion.js';
import {
  conEjercicio,
  consejoDeEjercicio,
  consejoPedidoDeEjercicio,
  lineasDespues,
} from './ejercicios/interaccion.js';
import { cargarProgreso } from './progreso/guardado.js';
import { consejoDeLugar, consejoDeZona, consejoPedido, saludo, siguienteConsejo } from './asistente/guion.js';
import { useAsistente } from './asistente/useAsistente.js';
import { avatarPorId } from './escena/avatares.js';
import { crearReloj, esDeNoche, horaFija, modoDeHorario } from './escena/horario.js';
import { describirInteraccion, puntoDelReto } from './escena/interacciones.js';
import { EDIFICIOS, MEDALLAS, edificiosAbiertos, premiosDelReto } from './logros/logros.js';
import { palabrasDelPremio, proximoPaso } from './logros/recorrido.js';
import { useTeclado } from './escena/useTeclado.js';
import {
  guardarAvatar,
  guardarOpcion,
  guardarPausaAnimaciones,
  leerAvatar,
  leerPausaAnimaciones,
  leerPreferencia,
  leerTexto,
} from './ui/preferencias.js';
import { useReducirMovimiento } from './ui/useReducirMovimiento.js';
import Escena from './escena/Escena.jsx';
import Ayuda from './ui/Ayuda.jsx';
import EleccionAvatar from './ui/EleccionAvatar.jsx';
import Hud from './ui/Hud.jsx';
import PanelEjercicio from './ui/PanelEjercicio.jsx';
import PanelReto from './ui/PanelReto.jsx';
import Portada from './ui/Portada.jsx';
import Premio from './ui/Premio.jsx';

const banco = cargarBanco();
const progreso = cargarProgreso();
const ESCRIBIENDO = 'input, textarea, select, [contenteditable="true"]';
const OPCIONES = {
  correr: 'correr-siempre',
  ligera: 'graficos-ligeros',
  consejos: 'consejos-del-robot',
  voz: 'voz-del-robot',
  robot: 'robot-siempre-cerca',
  horario: 'hora-del-dia',
};
const ESPERA_CONSEJO = 25000;
const ESPERA_BORDE = 20000;
const OBJETIVO_INICIAL =
  'Ve al edificio HTML, a la izquierda de la plaza, y entra al aula 1 para el reto H1.';
const puntoDisponible = (id) => (banco.has(id) ? puntoDelReto(id) : null);
const puertaDe = (clave) => `INT_${clave}_Puerta`;

const leerOpciones = () => ({
  correr: leerPreferencia(OPCIONES.correr),
  ligera: leerPreferencia(OPCIONES.ligera),
  consejos: leerPreferencia(OPCIONES.consejos, undefined, true),
  voz: leerPreferencia(OPCIONES.voz),
  robot: leerPreferencia(OPCIONES.robot),
  horario: modoDeHorario(leerTexto(OPCIONES.horario)),
});

export default function App() {
  const [modo, setModo] = useState('titulo');
  const [cercano, setCercano] = useState(null);
  const [zona, setZona] = useState(null);
  const [activo, setActivo] = useState(null);
  const [retoActivo, setRetoActivo] = useState(null);
  const [linea, setLinea] = useState(0);
  const [lineasDeCharla, setLineasDeCharla] = useState(null);
  const [recienAyudado, setRecienAyudado] = useState(false);
  const [ejercicioActivo, setEjercicioActivo] = useState(null);
  const [ayuda, setAyuda] = useState(false);
  const [anuncio, setAnuncio] = useState('');
  const [destello, setDestello] = useState(false);
  const [fiesta, setFiesta] = useState(false);
  const marcoTablero = useRef(null);
  const vistos = useRef(new Set());
  const ultimoBorde = useRef(0);
  const [superados, setSuperados] = useState(() => progreso.superados());
  const [ayudados, setAyudados] = useState(() => progreso.ayudados());
  const [pausa, setPausa] = useState(leerPausaAnimaciones);
  const [opciones, setOpciones] = useState(leerOpciones);
  const [reloj] = useState(() => crearReloj(opciones.horario));
  const [nocheDelCiclo, setNocheDelCiclo] = useState(() => esDeNoche(reloj.hora));
  const [ajusteManual, setAjusteManual] = useState(false);
  const [avatar, setAvatar] = useState(() => avatarPorId(leerAvatar()).id);
  const [retratos, setRetratos] = useState({});
  const [asiento, setAsiento] = useState(null);
  const [objetivoLeido, setObjetivoLeido] = useState('');
  const [premios, setPremios] = useState([]);
  const [robotLejos, setRobotLejos] = useState(false);
  const [recientes, setRecientes] = useState([]);
  const [logrosLeidos, setLogrosLeidos] = useState(() => progreso.superados().length);
  const focoAntesDelPremio = useRef(null);
  const juego = useRef(null);
  const giro = useRef(0);
  const teclas = useTeclado(juego, modo === 'explorar' && !ayuda);
  const prefiereReducir = useReducirMovimiento();
  const reducirMovimiento = prefiereReducir || pausa;
  const { active: cargando, progress: porcentaje } = useProgress();
  const asistente = useAsistente({ voz: opciones.voz });
  const { decir, callar } = asistente;

  const h1Superado = superados.includes('H1');
  const paso = proximoPaso(superados, puntoDisponible, puertaDe);
  const objetivo = superados.length ? paso.objetivo : OBJETIVO_INICIAL;
  const abiertos = edificiosAbiertos(superados);
  const cerrados = EDIFICIOS.map((edificio) => edificio.id).filter((id) => !abiertos.includes(id));
  const describir = (nombre) => conEjercicio(describirInteraccion(nombre, { abiertos, superados }), ayudados);
  const infoCercano = cercano ? describir(cercano) : null;
  const infoActivo = activo ? describir(activo) : null;
  const horaFijada = horaFija(opciones.horario);
  const deNoche = horaFijada === null ? nocheDelCiclo : esDeNoche(horaFijada);

  function enfocarJuego() {
    requestAnimationFrame(() => juego.current?.focus());
  }

  function comenzar() {
    setModo('eleccion');
    setAnuncio('Elige tu avatar y pulsa A jugar.');
    if (opciones.consejos) decir(saludo(h1Superado)[0]);
  }

  function empezar() {
    setModo('explorar');
    setAnuncio('Empezaste en la entrada del campus. La plaza central está al frente.');
    if (opciones.consejos) decir(saludo(h1Superado).slice(1));
    enfocarJuego();
  }

  function interactuar(nombre) {
    const info = describir(nombre);
    if (info.tipo === 'reto') {
      callar();
      setRobotLejos(false);
      setActivo(nombre);
      setRetoActivo(info.reto);
      setModo('reto');
    } else if (info.tipo === 'ejercicio') {
      callar();
      setRobotLejos(false);
      setActivo(nombre);
      setEjercicioActivo(info.ejercicio);
      setModo('ejercicio');
    } else if (info.tipo === 'charla') {
      callar();
      setActivo(nombre);
      setLinea(0);
      setLineasDeCharla(info.lineas ?? null);
      setModo('charla');
    } else if (info.tipo === 'ayuda') {
      setAyuda(true);
    } else if (info.tipo === 'asiento') {
      setAsiento(nombre);
      setAnuncio('Te sentaste. Pulsa Enter o muévete para levantarte.');
    } else {
      setAnuncio(info.aviso);
    }
  }

  function levantarse() {
    setAsiento(null);
    setAnuncio('Te levantaste.');
  }

  function despedirRobot() {
    setRobotLejos(true);
    callar();
    setAnuncio('El robot se aleja. Pulsa R cuando lo necesites.');
  }

  function pedirConsejo() {
    setRobotLejos(false);
    if (infoCercano?.tipo === 'ejercicio') {
      decir(consejoPedidoDeEjercicio(infoCercano));
      return;
    }
    decir(consejoPedido({ info: infoCercano, superado: h1Superado, siguiente: paso.robot }));
  }

  function salirDelReto() {
    callar();
    setModo('explorar');
    setActivo(null);
    setRetoActivo(null);
    setEjercicioActivo(null);
    setAnuncio('Volviste al campus.');
    enfocarJuego();
  }

  function terminarCharla() {
    const persona = infoActivo?.persona;
    setModo('explorar');
    setActivo(null);
    setLineasDeCharla(null);
    setAnuncio(persona ? `Terminaste la conversación con ${persona.nombre}.` : 'Volviste al campus.');
    enfocarJuego();
  }

  function salirDelEjercicio() {
    const ejercicio = infoActivo?.persona && ejercicioDe(infoActivo.persona.nombre);
    if (!recienAyudado || !ejercicio) {
      salirDelReto();
      return;
    }
    callar();
    setRecienAyudado(false);
    setEjercicioActivo(null);
    setLinea(0);
    setLineasDeCharla(lineasDespues(ejercicio));
    setModo('charla');
    setAnuncio(`${infoActivo.persona.nombre} te habla.`);
  }

  function agradecer() {
    setRecienAyudado(true);
    setAyudados(progreso.ayudados());
    const persona = infoActivo?.persona;
    setAnuncio(persona ? `Ayudaste a ${persona.nombre} con su ejercicio.` : 'Ejercicio resuelto.');
  }

  function contarPremio(premio) {
    decir({
      texto: premio.robot,
      expresion: 'feliz',
      gesto: 'saludar',
      etiqueta: premio.tipo === 'llave' ? 'Nueva llave' : 'Nueva medalla',
    });
  }

  function celebrar() {
    setRobotLejos(false);
    const id = retoActivo;
    const despues = progreso.superados();
    const nuevos = premiosDelReto(id, superados, despues).map((premio, i, lista) => ({
      ...premio,
      robot: palabrasDelPremio(premio, despues),
      ultimo: i === lista.length - 1,
    }));
    const medalla = MEDALLAS[id]?.nombre ?? 'la medalla del reto';
    setDestello(true);
    setTimeout(() => setDestello(false), 600);
    setFiesta(true);
    setTimeout(() => setFiesta(false), 3500);
    setSuperados(despues);
    if (id) setRecientes((actuales) => (actuales.includes(id) ? actuales : [...actuales, id]));
    setAnuncio(`Reto superado. Ganaste la ${medalla}.`);
    if (!nuevos.length) return;
    focoAntesDelPremio.current = document.activeElement;
    setPremios(nuevos);
    contarPremio(nuevos[0]);
  }

  function cerrarPremio() {
    const [, ...resto] = premios;
    setPremios(resto);
    if (resto.length) {
      contarPremio(resto[0]);
      return;
    }
    if (modo === 'reto') {
      setModo('explorar');
      setActivo(null);
      setRetoActivo(null);
      setAnuncio(`Volviste al campus. ${paso.objetivo}`);
      decir({
        texto: paso.robot,
        expresion: 'feliz',
        gesto: 'senalar',
        etiqueta: 'Siguiente paso',
        anunciar: true,
      });
      enfocarJuego();
      return;
    }
    const foco = focoAntesDelPremio.current;
    requestAnimationFrame(() => (foco?.isConnected ? foco.focus() : juego.current?.focus()));
  }

  function recordar(clave, mensaje) {
    if (!mensaje || !opciones.consejos || robotLejos || modo !== 'explorar' || vistos.current.has(clave))
      return;
    vistos.current.add(clave);
    decir(mensaje, { reemplazar: false });
  }

  function cambiarCercano(nombre) {
    setCercano(nombre);
    if (nombre) {
      const info = describir(nombre);
      setAnuncio(`${info.lugar}. Pulsa Enter para: ${info.accion}.`);
      if (info.tipo === 'ejercicio') recordar('lugar:ejercicio', consejoDeEjercicio(info));
      else recordar(info.tipo === 'charla' ? 'lugar:persona' : `lugar:${nombre}`, consejoDeLugar(info));
    }
  }

  function cambiarZona(nombre) {
    setZona(nombre);
    if (nombre) {
      setAnuncio(`Estás en ${nombre}.`);
      recordar(`zona:${nombre}`, consejoDeZona(nombre, h1Superado));
    }
  }

  function llegarAlBorde() {
    const ahora = Date.now();
    if (ahora - ultimoBorde.current < ESPERA_BORDE) return;
    ultimoBorde.current = ahora;
    const texto =
      'Por ahora el recorrido llega hasta aquí; lo que sigue lo abriremos más adelante. Volvamos a la plazoleta: allá están los profesores y los retos.';
    if (robotLejos) {
      setAnuncio(texto);
      return;
    }
    decir({ texto, expresion: 'pensar', anunciar: true });
  }

  function alternarPausa() {
    setPausa(!pausa);
    guardarPausaAnimaciones(!pausa);
    setAnuncio(pausa ? 'Animaciones reanudadas.' : 'Animaciones en pausa.');
  }

  function alternarDiaNoche() {
    const noche = !deNoche;
    const horario = noche ? 'noche' : 'manana';
    setOpciones((actuales) => ({ ...actuales, horario }));
    guardarOpcion(OPCIONES.horario, horario);
    setAnuncio(noche ? 'Ahora es de noche.' : 'Ahora es de día.');
  }

  function cerrarAyuda() {
    setAyuda(false);
    if (modo === 'explorar') enfocarJuego();
  }

  function cambiarOpcion(nombre, valor) {
    setOpciones((actuales) => ({ ...actuales, [nombre]: valor }));
    guardarOpcion(OPCIONES[nombre], valor);
    setAjusteManual(true);
    if (nombre === 'voz' && valor) {
      decir({ texto: 'Así suena mi voz. Puedes apagarla aquí mismo cuando quieras.', voz: true });
    }
  }

  function aligerar() {
    setOpciones((actuales) => ({ ...actuales, ligera: true }));
    setAnuncio(
      'Activé los gráficos ligeros porque el campus iba lento. Puedes cambiarlo en Ayuda y opciones.',
    );
    decir({
      texto:
        'El campus iba lento, así que activé los gráficos ligeros. Puedes cambiarlo en Ayuda y opciones.',
      expresion: 'pensar',
    });
  }

  function alTeclaEnJuego(evento) {
    if (modo !== 'explorar') return;
    const hablar = evento.code === 'Space' && cercano?.startsWith('PERSONA_');
    if (asiento && (evento.key === 'Enter' || evento.code === 'Space')) {
      evento.preventDefault();
      levantarse();
    } else if ((evento.key === 'Enter' || hablar) && cercano) {
      evento.preventDefault();
      interactuar(cercano);
    } else if (evento.code === 'KeyH') {
      setAyuda(true);
    } else if (evento.code === 'KeyR' && !evento.repeat) {
      pedirConsejo();
    } else if (evento.code === 'KeyX' && !evento.repeat) {
      despedirRobot();
    } else if (evento.code === 'KeyN' && !evento.repeat) {
      alternarDiaNoche();
    }
  }

  const alTecla = useEffectEvent((evento) => {
    if (evento.key !== 'Escape' || ayuda || premios.length) return;
    if (modo === 'explorar' && asiento) {
      levantarse();
      return;
    }
    if (modo === 'charla') {
      terminarCharla();
      return;
    }
    const enPanel = modo === 'reto' || modo === 'ejercicio';
    if (!enPanel || evento.target.closest?.(ESCRIBIENDO)) return;
    if (modo === 'ejercicio') salirDelEjercicio();
    else salirDelReto();
  });

  const darConsejo = useEffectEvent(() => {
    const consejo = siguienteConsejo(vistos.current, opciones);
    if (!consejo) return;
    vistos.current.add(consejo.id);
    decir(consejo, { reemplazar: false });
  });

  useEffect(() => {
    const escuchar = (evento) => alTecla(evento);
    window.addEventListener('keydown', escuchar);
    return () => window.removeEventListener('keydown', escuchar);
  }, []);

  const callado = !asistente.mensaje;
  useEffect(() => {
    if (modo !== 'explorar' || ayuda || !opciones.consejos || !callado || robotLejos) return undefined;
    const espera = setTimeout(darConsejo, ESPERA_CONSEJO);
    return () => clearTimeout(espera);
  }, [modo, ayuda, opciones.consejos, callado, robotLejos]);

  useEffect(() => {
    if (horaFijada !== null) return undefined;
    const intervalo = setInterval(() => setNocheDelCiclo(esDeNoche(reloj.hora)), 1000);
    return () => clearInterval(intervalo);
  }, [reloj, horaFijada]);

  return (
    <div className={`app${modo === 'reto' ? ' en-reto' : ''}${reducirMovimiento ? ' quieta' : ''}`}>
      <main className="zona-juego">
        <div
          ref={juego}
          className="juego"
          tabIndex={0}
          role="application"
          aria-label="Campus 3D de la Facultad de Ingeniería"
          aria-describedby="instrucciones-juego"
          onKeyDown={alTeclaEnJuego}
          onPointerDown={() => juego.current?.focus()}
        >
          <Escena
            alBajoRendimiento={modo === 'explorar' && !opciones.ligera && !ajusteManual ? aligerar : null}
            modo={modo}
            activo={activo}
            charla={
              modo === 'charla' && activo
                ? {
                    id: Number(activo.split('_')[1]),
                    linea,
                    lineas: lineasDeCharla,
                    alSiguiente: () => setLinea(linea + 1),
                    alTerminar: terminarCharla,
                  }
                : null
            }
            cercana={
              modo === 'explorar' && cercano?.startsWith('PERSONA_') ? Number(cercano.split('_')[1]) : null
            }
            accionCercana={infoCercano?.tipo === 'ejercicio' ? 'Ayudar' : 'Hablar'}
            objetivo={paso.punto}
            teclas={teclas}
            giro={giro}
            correr={opciones.correr}
            ligera={opciones.ligera}
            horario={opciones.horario}
            reloj={reloj}
            reducirMovimiento={reducirMovimiento}
            marcoTablero={marcoTablero}
            robot={modo === 'charla' ? null : asistente.mensaje}
            acompanarRobot={opciones.robot}
            robotLejos={robotLejos}
            celebrar={fiesta}
            avatar={avatar}
            asiento={modo === 'explorar' ? asiento : null}
            superados={superados}
            recientes={recientes}
            cerrados={cerrados}
            alRetratos={setRetratos}
            alCambiarCercano={cambiarCercano}
            alCambiarZona={cambiarZona}
            alLlegarAlBorde={llegarAlBorde}
            alLevantarse={levantarse}
          />
        </div>
        {modo === 'reto' && retoActivo && (
          <PanelReto
            key={retoActivo}
            reto={banco.get(retoActivo)}
            progreso={progreso}
            marcoTablero={marcoTablero}
            alRobot={decir}
            alSuperar={celebrar}
            alSalir={salirDelReto}
          />
        )}
        {modo === 'ejercicio' && ejercicioActivo && infoActivo?.persona && (
          <PanelEjercicio
            key={ejercicioActivo}
            ejercicio={ejercicioDe(infoActivo.persona.nombre)}
            persona={infoActivo.persona}
            repaso={infoActivo.repaso}
            progreso={progreso}
            alRobot={decir}
            alSuperar={agradecer}
            alSalir={salirDelEjercicio}
          />
        )}
        {destello && <div className="destello" aria-hidden="true" />}
        <p id="instrucciones-juego" className="visually-hidden">
          Con el foco en el campus, muévete con W A S D o las flechas, corre manteniendo Shift, salta con
          Espacio (junto a una persona, Espacio o Enter abren la conversación), gira la cámara con Q y E,
          interactúa con Enter, pide un consejo al robot con R, despídelo con X, cambia entre el día y la
          noche con N y abre la ayuda y las opciones con H.
        </p>
        {modo === 'explorar' && (
          <Hud
            zona={zona}
            objetivo={objetivo}
            objetivoNuevo={objetivoLeido !== objetivo}
            alLeerObjetivo={() => setObjetivoLeido(objetivo)}
            superados={superados}
            logrosNuevos={superados.length > logrosLeidos}
            alLeerLogros={() => setLogrosLeidos(superados.length)}
            accion={asiento ? 'Levantarte' : infoCercano?.accion}
            alInteractuar={asiento ? levantarse : () => interactuar(cercano)}
            alAyuda={() => setAyuda(true)}
            alPedirConsejo={pedirConsejo}
            alVolverAlJuego={enfocarJuego}
            pausa={reducirMovimiento}
            pausaDelSistema={prefiereReducir}
            alAlternarPausa={alternarPausa}
            deNoche={deNoche}
            alAlternarDiaNoche={alternarDiaNoche}
            alGirar={(sentido) => {
              giro.current += sentido;
            }}
          />
        )}
        {modo === 'titulo' && (
          <Portada cargando={cargando} porcentaje={porcentaje} superados={superados} alComenzar={comenzar} />
        )}
        {modo === 'eleccion' && (
          <EleccionAvatar
            avatar={avatar}
            retratos={retratos}
            alElegirAvatar={(id) => {
              setAvatar(id);
              guardarAvatar(id);
            }}
            alJugar={empezar}
          />
        )}
      </main>
      {premios.length > 0 && (
        <Premio key={`${premios[0].tipo}-${premios[0].id}`} premio={premios[0]} alCerrar={cerrarPremio} />
      )}
      <Ayuda abierta={ayuda} alCerrar={cerrarAyuda} opciones={opciones} alCambiarOpcion={cambiarOpcion} />
      <p className="visually-hidden" aria-live="polite">
        {anuncio}
      </p>
      <p className="visually-hidden" aria-live="polite">
        {asistente.mensaje?.anunciar ? `El robot dice: ${asistente.mensaje.texto}` : ''}
      </p>
    </div>
  );
}
