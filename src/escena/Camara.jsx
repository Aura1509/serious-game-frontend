import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import {
  actualizarCamara,
  atenuarAvatar,
  crearEstadoCamara,
  desplazarVista,
  encuadreDelReto,
  limitar,
  proyectarTablero,
  salirDeLaVitrina,
  vistaDePortada,
  vistaDeVitrina,
} from './camara.js';

function desplazamientoDe(modo, vista, ancho) {
  if (modo === 'eleccion') return ancho > 760 ? Math.min(0.2, 230 / ancho) : 0;
  if (modo === 'ejercicio') return encuadreDelReto(ancho, 0.5, 960);
  return vista ? encuadreDelReto(ancho) : 0;
}

export default function Camara({ campus, modo, teclas, giro, vista, marcoTablero, reducirMovimiento }) {
  const lienzo = useThree((estado) => estado.gl.domElement);
  const estado = useRef(null);
  const cinematica = useRef(null);
  const anterior = useRef(modo);
  const modoActual = useRef(modo);

  useEffect(() => {
    modoActual.current = modo;
  }, [modo]);

  useEffect(() => {
    estado.current ??= crearEstadoCamara();
    const actual = estado.current;
    let x = 0;
    let y = 0;
    const bajar = (evento) => {
      if (evento.button !== 0) return;
      actual.arrastrando = true;
      actual.yawObjetivo = null;
      x = evento.clientX;
      y = evento.clientY;
      lienzo.setPointerCapture(evento.pointerId);
    };
    const mover = (evento) => {
      if (!actual.arrastrando) return;
      if (modoActual.current === 'eleccion') {
        const datos = campus.avatar.userData;
        datos.giroManual = (datos.giroManual ?? 0) + (evento.clientX - x) * 0.009;
        x = evento.clientX;
        y = evento.clientY;
        return;
      }
      actual.yaw -= (evento.clientX - x) * 0.005;
      actual.pitch = limitar(actual.pitch + (evento.clientY - y) * 0.004, 0.05, 1.25);
      x = evento.clientX;
      y = evento.clientY;
    };
    const soltar = () => {
      actual.arrastrando = false;
    };
    const rueda = (evento) => {
      evento.preventDefault();
      actual.yawObjetivo = null;
      actual.distancia = limitar(actual.distancia + evento.deltaY * 0.004, 2.5, 10);
    };
    lienzo.addEventListener('pointerdown', bajar);
    lienzo.addEventListener('pointermove', mover);
    lienzo.addEventListener('pointerup', soltar);
    lienzo.addEventListener('pointercancel', soltar);
    lienzo.addEventListener('wheel', rueda, { passive: false });
    return () => {
      lienzo.removeEventListener('pointerdown', bajar);
      lienzo.removeEventListener('pointermove', mover);
      lienzo.removeEventListener('pointerup', soltar);
      lienzo.removeEventListener('pointercancel', soltar);
      lienzo.removeEventListener('wheel', rueda);
    };
  }, [lienzo, campus]);

  useFrame((state, delta) => {
    if (!estado.current) return;
    const paso = Math.min(delta, 0.05);
    cinematica.current ??= { posicion: new THREE.Vector3(), mirar: new THREE.Vector3(), tiempo: 0 };
    const toma = cinematica.current;
    if (anterior.current !== modo) {
      if (anterior.current === 'eleccion' && modo === 'explorar' && !reducirMovimiento) {
        salirDeLaVitrina(estado.current, campus.avatar);
      }
      anterior.current = modo;
    }
    let vistaActual = vista;
    if (modo === 'titulo') {
      toma.tiempo += reducirMovimiento ? 0 : paso;
      vistaActual = vistaDePortada(toma.tiempo, toma);
    } else if (modo === 'eleccion') {
      vistaActual = vistaDeVitrina(campus.avatar, toma);
    }
    actualizarCamara(state.camera, estado.current, {
      objetivo: campus.avatar.position,
      bvh: campus.bvhCamara ?? campus.colisionador.geometry.boundsTree,
      teclas: teclas.current,
      giro,
      vista: vistaActual,
      delta: paso,
      reducirMovimiento,
    });
    atenuarAvatar(campus.avatar, state.camera, vistaActual);
    const { width, height } = state.size;
    desplazarVista(state.camera, estado.current, desplazamientoDe(modo, vista, width), width, height, paso);
    proyectarTablero(marcoTablero?.current, vista, state.camera, width, height);
  });

  return null;
}
