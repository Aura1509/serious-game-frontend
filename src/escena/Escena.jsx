import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor, useGLTF, useTexture } from '@react-three/drei';
import { procesarCampus } from './procesarCampus.js';
import { crearMateriales, rutasDeTexturas } from './superficies.js';
import { crearPaisaje } from './paisaje.js';
import { crearAsientos } from './asientos.js';
import { vestirAvatar } from './avatar.js';
import { AVATARES, avatarPorId } from './avatares.js';
import { retratarAvatares } from './retratos.js';
import { clipsPorSexo, urlsDeAnimaciones } from './personajes.js';
import { DECODIFICADOR_DRACO, modelosPorNombre, prepararAnimaciones, urlsDelElenco } from './elenco.js';
import { crearReloj } from './horario.js';
import Ambiente, { Sol } from './Ambiente.jsx';
import Animados from './Animados.jsx';
import Baliza from './Baliza.jsx';
import Anfiteatro from './Anfiteatro.jsx';
import Bienvenida from './Bienvenida.jsx';
import Camara from './Camara.jsx';
import Cartelera from './Cartelera.jsx';
import Efectos from './Efectos.jsx';
import Jugador from './Jugador.jsx';
import LogoCupula from './LogoCupula.jsx';
import LucesDeNoche from './LucesDeNoche.jsx';
import NeonDeNoche from './NeonDeNoche.jsx';
import LuzInterior from './LuzInterior.jsx';
import Paisaje from './Paisaje.jsx';
import Pasto from './Pasto.jsx';
import Pedestal from './Pedestal.jsx';
import Personas from './Personas.jsx';
import Robot from './Robot.jsx';

const URL_CAMPUS = './models/campus.glb';
const TEXTURAS = rutasDeTexturas();
const ANIMACIONES = urlsDeAnimaciones();
const ELENCO = urlsDelElenco();
const COLORES = ['#e8743b', '#2bb5a8', '#e2b41c', '#2b3a67'];
const SOMBRAS = { enabled: true, type: THREE.PCFShadowMap };
const RENDER = {
  toneMapping: THREE.NeutralToneMapping,
  toneMappingExposure: 1,
  powerPreference: 'high-performance',
};
const CAMARA = { fov: 60, near: 0.1, far: 1300, position: [0, 4, 32] };

class SiFalla extends Component {
  state = { fallo: false };

  static getDerivedStateFromError() {
    return { fallo: true };
  }

  render() {
    return this.state.fallo ? this.props.alternativa : this.props.children;
  }
}

function CampusProvisional() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[14, 48]} />
        <meshStandardMaterial color="#c9b79c" />
      </mesh>
      {COLORES.map((color, i) => {
        const angulo = (i / COLORES.length) * Math.PI * 2;
        return (
          <mesh key={color} position={[Math.cos(angulo) * 9, 3, Math.sin(angulo) * 9]} castShadow>
            <boxGeometry args={[4, 6, 4]} />
            <meshStandardMaterial color={color} />
          </mesh>
        );
      })}
    </group>
  );
}

function Mundo({
  modo,
  activo,
  objetivo,
  teclas,
  giro,
  correr,
  ligera,
  capa,
  charla,
  cercana,
  accionCercana = 'Hablar',
  marcoTablero,
  robot,
  acompanarRobot = false,
  robotLejos = false,
  celebrar,
  reducirMovimiento,
  reloj,
  avatar,
  asiento,
  superados,
  recientes,
  cerrados,
  alRetratos,
  alCambiarCercano,
  alCambiarZona,
  alLlegarAlBorde,
  alLevantarse,
}) {
  const { scene } = useGLTF(URL_CAMPUS, false);
  const texturas = useTexture(TEXTURAS);
  const clips = useGLTF(ANIMACIONES, false);
  const modelos = useGLTF(ELENCO, DECODIFICADOR_DRACO);
  const materiales = useMemo(() => crearMateriales(texturas), [texturas]);
  const animaciones = useMemo(() => prepararAnimaciones(clipsPorSexo(clips, ANIMACIONES)), [clips]);
  const personajes = useMemo(
    () => ({ modelos: modelosPorNombre(modelos, ELENCO), animaciones }),
    [modelos, animaciones],
  );
  const campus = useMemo(() => {
    const procesado = procesarCampus(scene, { materiales });
    vestirAvatar(procesado, personajes, avatarPorId(avatar).aspecto);
    return procesado;
  }, [scene, materiales, personajes, avatar]);
  useEffect(() => {
    alRetratos?.(retratarAvatares(personajes, AVATARES));
  }, [personajes, alRetratos]);
  const paisaje = useMemo(() => crearPaisaje(campus, materiales), [campus, materiales]);
  const asientos = useMemo(() => crearAsientos(paisaje), [paisaje]);
  const registro = useMemo(() => ({ lista: [] }), []);
  const vista = modo === 'reto' && activo ? (campus.vistas[activo] ?? null) : null;
  const baliza = modo === 'explorar' && objetivo ? campus.puntos[objetivo] : null;

  return (
    <>
      <primitive object={campus.escenario} />
      <Sol key={ligera ? 'ligera' : 'alta'} objetivo={campus.avatar.position} ligera={ligera} reloj={reloj} />
      <LuzInterior campus={campus} reloj={reloj} />
      <LucesDeNoche campus={campus} materiales={materiales} reloj={reloj} ligera={ligera} />
      <NeonDeNoche campus={campus} reloj={reloj} />
      <Cartelera campus={campus} superados={superados} recientes={recientes} />
      <Bienvenida campus={campus} superados={superados} />
      <Anfiteatro campus={campus} />
      <LogoCupula campus={campus} />
      <Paisaje paisaje={paisaje} reducirMovimiento={reducirMovimiento} />
      {!ligera && (
        <Pasto
          campus={campus}
          rejilla={paisaje.rejilla}
          excluir={paisaje.estudio?.pisado}
          reducirMovimiento={reducirMovimiento}
        />
      )}
      <Personas
        campus={campus}
        paisaje={paisaje}
        registro={registro}
        ligera={ligera}
        capa={capa}
        charla={charla}
        cercana={cercana}
        accionCercana={accionCercana}
        personajes={personajes}
        reducirMovimiento={reducirMovimiento}
      />
      <Jugador
        campus={campus}
        modo={modo}
        avatar={avatar}
        teclas={teclas}
        activo={modo === 'explorar'}
        correr={correr}
        obstaculos={paisaje.obstaculos}
        registro={registro}
        asientos={asientos}
        asiento={asiento}
        cerrados={cerrados}
        reducirMovimiento={reducirMovimiento}
        alCambiarCercano={alCambiarCercano}
        alCambiarZona={alCambiarZona}
        alLlegarAlBorde={alLlegarAlBorde}
        alLevantarse={alLevantarse}
      />
      {modo === 'eleccion' && <Pedestal avatar={campus.avatar} reducirMovimiento={reducirMovimiento} />}
      <Camara
        campus={campus}
        modo={modo}
        teclas={teclas}
        giro={giro}
        vista={vista}
        marcoTablero={marcoTablero}
        reducirMovimiento={reducirMovimiento}
      />
      <Robot
        campus={campus}
        capa={capa}
        vista={vista}
        mensaje={robot}
        acompanar={acompanarRobot}
        lejos={robotLejos}
        destino={objetivo ? campus.puntos[objetivo] : null}
        celebrar={celebrar}
        reducirMovimiento={reducirMovimiento}
      />
      <Animados lista={campus.animados} reducirMovimiento={reducirMovimiento} />
      {baliza && <Baliza posicion={baliza} reducirMovimiento={reducirMovimiento} />}
    </>
  );
}

export default function Escena({ ligera, alBajoRendimiento, horario = 'ciclo', reloj: relojDado, ...mundo }) {
  const capa = useRef(null);
  const [reloj] = useState(() => relojDado ?? crearReloj(horario));

  return (
    <>
      <Canvas shadows={SOMBRAS} dpr={ligera ? 1 : [1, 1.5]} gl={RENDER} camera={CAMARA}>
        <Ambiente
          ligera={ligera}
          reducirMovimiento={mundo.reducirMovimiento}
          reloj={reloj}
          horario={horario}
        />
        <SiFalla alternativa={<CampusProvisional />}>
          <Suspense fallback={null}>
            <Mundo ligera={ligera} capa={capa} reloj={reloj} {...mundo} />
          </Suspense>
        </SiFalla>
        {!ligera && <Efectos reloj={reloj} />}
        {alBajoRendimiento && (
          <PerformanceMonitor
            ms={400}
            iterations={12}
            bounds={() => [24, 50]}
            onDecline={alBajoRendimiento}
          />
        )}
      </Canvas>
      <div ref={capa} className="capa-3d" />
    </>
  );
}
