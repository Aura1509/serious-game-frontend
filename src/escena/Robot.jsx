import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, Sparkles } from '@react-three/drei';
import { alturaDelTecho } from './camara.js';
import {
  crearEstadoRobot,
  crearRobot,
  liberarRobot,
  moverRobot,
  puntoDeDescanso,
  puntoDeVuelo,
  presenciaDelRobot,
  puntoEnElAula,
} from './robot.js';
import VinetaRobot from '../ui/VinetaRobot.jsx';

const TECHO_INTERIOR = 3.4;
const ALTO_VINETA = 0.66;
const ESPERA_PARA_ALEJARSE = 6;

export default function Robot({
  campus,
  capa,
  vista,
  mensaje,
  destino,
  celebrar,
  acompanar = false,
  lejos = false,
  reducirMovimiento,
}) {
  const robot = useMemo(() => crearRobot(), []);
  const raiz = useRef(null);
  const vineta = useRef(null);

  useEffect(() => () => liberarRobot(robot), [robot]);

  useFrame((state, delta) => {
    const grupo = raiz.current;
    if (!grupo) return;
    const datos = grupo.userData;
    datos.estado ??= crearEstadoRobot();
    datos.objetivo ??= new THREE.Vector3();
    datos.origen ??= new THREE.Vector3();
    datos.interior ??= 0;
    const paso = Math.min(delta, 0.05);
    const jugador = campus.avatar.position;
    const bvh = campus.bvhCamara ?? campus.colisionador.geometry.boundsTree;
    datos.origen.set(jugador.x, jugador.y + 1.45, jugador.z);
    let origen = datos.origen;
    if (vista) {
      puntoEnElAula(datos.objetivo, vista, state.camera, bvh);
      origen = null;
    } else {
      const techo = alturaDelTecho(bvh, datos.origen);
      datos.interior += (Number(techo < TECHO_INTERIOR) - datos.interior) * (1 - Math.exp(-paso * 3));
      datos.silencio = mensaje || celebrar ? 0 : (datos.silencio ?? 0) + paso;
      const cerca = !lejos && (acompanar || mensaje || celebrar || datos.silencio < ESPERA_PARA_ALEJARSE);
      if (cerca) puntoDeVuelo(datos.objetivo, jugador, state.camera, datos.interior);
      else puntoDeDescanso(datos.objetivo, jugador, state.camera, datos.interior);
    }
    const ausente =
      !vista && (lejos || (!acompanar && !mensaje && !celebrar && datos.silencio >= ESPERA_PARA_ALEJARSE));
    datos.presencia = presenciaDelRobot(datos.presencia ?? 1, ausente, paso, reducirMovimiento);
    grupo.scale.setScalar(Math.max(0.001, datos.presencia));
    grupo.visible = datos.presencia > 0.02;
    const senalar = mensaje?.gesto === 'senalar' && destino && !vista;
    moverRobot(datos.partes, datos.estado, {
      objetivo: datos.objetivo,
      origen,
      mirar: senalar ? destino : state.camera.position,
      bvh,
      dt: paso,
      reducir: reducirMovimiento,
      hablando: Boolean(mensaje?.hablando),
      expresion: mensaje?.expresion ?? null,
      gesto: mensaje?.gesto ?? null,
      fiesta: celebrar,
    });
    const caja = vineta.current;
    if (!caja) return;
    datos.punto ??= new THREE.Vector3();
    datos.punto.copy(grupo.position);
    datos.punto.y += ALTO_VINETA;
    datos.punto.project(state.camera);
    const arriba = ((1 - datos.punto.y) / 2) * state.size.height;
    caja.style.setProperty('--empuje', `${Math.round(Math.max(0, caja.offsetHeight + 26 - arriba))}px`);
  });

  return (
    <>
      <primitive object={robot.grupo} ref={raiz}>
        {capa && mensaje && !(lejos && !vista) && (
          <Html portal={capa} position={[0, ALTO_VINETA, 0]} zIndexRange={[30, 20]}>
            <VinetaRobot
              ref={vineta}
              mensaje={mensaje}
              animar={!reducirMovimiento}
              izquierda={Boolean(vista)}
            />
          </Html>
        )}
        {mensaje?.expresion === 'averiado' && !reducirMovimiento && (
          <>
            <Sparkles count={36} scale={[0.9, 0.8, 0.9]} size={5} speed={2.6} color="#ff8a1f" />
            <Sparkles count={10} scale={[0.7, 0.9, 0.7]} size={4} speed={3.2} color="#ff3b2f" />
            <Sparkles
              position={[0, 0.55, 0]}
              count={14}
              scale={[0.9, 1.1, 0.9]}
              size={22}
              speed={0.35}
              opacity={0.45}
              color="#8f949b"
            />
          </>
        )}
      </primitive>
      {celebrar && !reducirMovimiento && vista && (
        <Sparkles
          position={[vista.mirar.x, vista.mirar.y, vista.mirar.z]}
          count={70}
          scale={[vista.ancho * 1.1, vista.alto * 1.3, 1.6]}
          size={6}
          speed={0.8}
          color="#ffd84d"
        />
      )}
    </>
  );
}
