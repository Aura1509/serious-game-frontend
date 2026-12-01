import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { asientoLibreCercano } from './asientos.js';
import {
  animarAvatar,
  colocarEnInicio,
  crearEstadoJugador,
  levantarJugador,
  moverJugador,
  reiniciarGiroManual,
  presentarAvatar,
  quiereMoverse,
  sentarJugador,
} from './fisica.js';
import { animarPuertas } from './puertas.js';
import { buscarPersonaCercana } from './personas.js';
import { buscarCercano, zonaDe } from './proximidad.js';

function elegirCercano(posicion, persona, punto, silla, lista = []) {
  if (persona && silla) {
    const id = Number(persona.split('_')[1]);
    const otra = lista.find((candidata) => candidata.id === id)?.grupo.position;
    const aSilla = Math.hypot(silla.x - posicion.x, silla.z - posicion.z);
    if (otra && aSilla < Math.hypot(otra.x - posicion.x, otra.z - posicion.z)) return silla.nombre;
  }
  return persona ?? punto ?? silla?.nombre ?? null;
}

export default function Jugador({
  campus,
  modo,
  avatar,
  teclas,
  activo,
  correr,
  obstaculos,
  registro,
  asientos = [],
  asiento = null,
  cerrados = [],
  reducirMovimiento,
  alCambiarCercano,
  alCambiarZona,
  alLlegarAlBorde,
  alLevantarse,
}) {
  const estado = useRef(null);
  const cerradas = useMemo(
    () => cerrados.map((id) => campus.cierres?.[id]).filter(Boolean),
    [campus, cerrados],
  );

  useEffect(() => {
    estado.current = crearEstadoJugador();
    colocarEnInicio(campus);
  }, [campus]);

  useEffect(() => {
    if (!estado.current) return;
    estado.current.saludo = 0;
    estado.current.vuelta = modo === 'eleccion' ? 0 : -1;
    reiniciarGiroManual(campus.avatar);
  }, [campus, modo, avatar]);

  useFrame((state, delta) => {
    const actual = estado.current;
    if (!actual) return;
    const paso = Math.min(delta, 0.05);
    const elegido = asiento ? asientos.find((opcion) => opcion.nombre === asiento) : null;
    if (elegido && actual.sentado !== elegido) sentarJugador(campus, actual, elegido);
    if (!elegido && actual.sentado) levantarJugador(campus, actual);
    if (actual.sentado) {
      if (activo && quiereMoverse(teclas.current)) alLevantarse?.();
    } else {
      const hablando = actual.cercano?.startsWith('PERSONA_');
      moverJugador(campus, actual, activo ? teclas.current : null, state.camera, paso, {
        correr,
        obstaculos,
        saltar: !hablando,
        cerradas,
      });
    }
    presentarAvatar(campus.avatar, actual, modo === 'eleccion', paso, reducirMovimiento);
    animarAvatar(campus.avatar, actual, paso, reducirMovimiento);
    animarPuertas(campus.puertas ?? [], [campus.avatar.position], paso, reducirMovimiento, cerrados);
    if (actual.enElBorde !== Boolean(actual.avisado)) {
      actual.avisado = actual.enElBorde;
      if (actual.enElBorde) alLlegarAlBorde?.();
    }
    const posicion = campus.avatar.position;
    const libre = activo && !actual.sentado;
    const persona = libre ? buscarPersonaCercana(posicion, registro?.lista) : null;
    const punto = libre ? buscarCercano(posicion, campus.puntos) : null;
    const silla = libre ? asientoLibreCercano(posicion, asientos, registro?.lista) : null;
    const cercano = elegirCercano(posicion, persona, punto, silla, registro?.lista);
    if (cercano !== actual.cercano) {
      actual.cercano = cercano;
      alCambiarCercano(cercano);
    }
    const zona = zonaDe(posicion, campus.zonas);
    if (zona !== actual.zona) {
      actual.zona = zona;
      alCambiarZona(zona);
    }
  });

  return <primitive object={campus.avatar} />;
}
