import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { HORIZONTE, actualizarCielo, crearCapturaDelCielo, crearMaterialCielo } from './cielo.js';
import { avanzarReloj } from './horario.js';

const ARRIBA = new THREE.Vector3(0, 1, 0);
const haciaAbajo = new THREE.Vector3();
const derecha = new THREE.Vector3();
const arribaLuz = new THREE.Vector3();
const centro = new THREE.Vector3();
const LUZ_DEL_SOL = 3.1;
const LUZ_DE_LA_LUNA = 2;
const LUZ_DIFUSA = 0.35;
const PASO_DE_CAPTURA = 0.03;

function Reloj({ reloj, modo }) {
  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    globalThis.reloj = reloj;
    return () => {
      if (globalThis.reloj === reloj) delete globalThis.reloj;
    };
  }, [reloj]);

  useFrame((_, delta) => {
    avanzarReloj(reloj, Math.min(delta, 0.1), modo);
  }, -1);

  return null;
}

function Cielo({ reloj, reducirMovimiento }) {
  const material = useMemo(() => crearMaterialCielo(), []);
  const cupula = useRef(null);
  useEffect(() => () => material.dispose(), [material]);
  useFrame((state, delta) => {
    const malla = cupula.current;
    malla.position.copy(state.camera.position);
    actualizarCielo(malla.material.uniforms, reloj);
    state.scene.fog?.color.copy(reloj.cielo.bruma);
    if (!reducirMovimiento) malla.material.uniforms.uTiempo.value += delta;
  });
  return (
    <mesh ref={cupula} material={material} frustumCulled={false} renderOrder={-1}>
      <sphereGeometry args={[1000, 48, 24]} />
    </mesh>
  );
}

function LuzDifusa({ reloj }) {
  const luz = useRef(null);
  useFrame(() => {
    const actual = luz.current;
    const { cielo } = reloj;
    actual.color.copy(cielo.luzCielo);
    actual.groundColor.copy(cielo.luzSuelo);
    actual.intensity = LUZ_DIFUSA * cielo.ambiente;
  });
  return <hemisphereLight ref={luz} args={['#cfe6ff', '#5d7445', LUZ_DIFUSA]} />;
}

function Luz({ reloj, cuerpo }) {
  const gl = useThree((estado) => estado.gl);
  const scene = useThree((estado) => estado.scene);
  const captura = useMemo(() => crearCapturaDelCielo(), []);

  useEffect(() => {
    captura.montar(scene, cuerpo ? 0.85 : 0.95);
    return () => captura.desmontar(scene);
  }, [scene, captura, cuerpo]);

  useEffect(() => () => captura.liberar(), [captura]);

  useFrame(() => {
    if (Math.abs(reloj.hora - captura.hora) >= PASO_DE_CAPTURA) captura.capturar(gl, reloj);
  });

  return null;
}

export function Sol({ objetivo, ligera, reloj }) {
  const luz = useRef(null);
  const scene = useThree((estado) => estado.scene);
  const alcance = ligera ? 20 : 32;
  const resolucion = ligera ? 1024 : 2048;
  const texel = (alcance * 2) / resolucion;

  useEffect(() => {
    const destino = luz.current.target;
    scene.add(destino);
    return () => scene.remove(destino);
  }, [scene]);

  useFrame(() => {
    const actual = luz.current;
    const { sol, luna } = reloj;
    const astro = sol.intensidad > 0 ? sol : luna;
    haciaAbajo.copy(astro.direccion).negate();
    derecha.crossVectors(haciaAbajo, ARRIBA).normalize();
    arribaLuz.crossVectors(derecha, haciaAbajo).normalize();
    const u = Math.round(objetivo.dot(derecha) / texel) * texel;
    const v = Math.round(objetivo.dot(arribaLuz) / texel) * texel;
    centro
      .copy(derecha)
      .multiplyScalar(u)
      .addScaledVector(arribaLuz, v)
      .addScaledVector(haciaAbajo, objetivo.dot(haciaAbajo));
    actual.target.position.copy(centro);
    actual.position.copy(centro).addScaledVector(astro.direccion, 90);
    actual.color.copy(astro.color);
    actual.intensity = astro.intensidad * (astro === sol ? LUZ_DEL_SOL : LUZ_DE_LA_LUNA);
  });

  return (
    <directionalLight
      ref={luz}
      castShadow
      color="#fff3df"
      intensity={LUZ_DEL_SOL}
      shadow-mapSize={[resolucion, resolucion]}
      shadow-bias={-0.0004}
      shadow-normalBias={0.035}
      shadow-radius={ligera ? 2 : 4}
    >
      <orthographicCamera
        key={alcance}
        attach="shadow-camera"
        args={[-alcance, alcance, alcance, -alcance, 1, 200]}
      />
    </directionalLight>
  );
}

export default function Ambiente({ ligera, reducirMovimiento, reloj, horario }) {
  return (
    <>
      <Reloj reloj={reloj} modo={horario} />
      <fog attach="fog" args={[HORIZONTE, 120, 1100]} />
      <LuzDifusa reloj={reloj} />
      <Cielo reloj={reloj} reducirMovimiento={reducirMovimiento} />
      <Luz reloj={reloj} cuerpo={!ligera} />
    </>
  );
}
