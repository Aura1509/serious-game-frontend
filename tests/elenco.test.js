import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { AVATARES, avataresDelGrupo } from '../src/escena/avatares.js';
import {
  ENTRADA,
  ESTUDIO,
  JUGADOR,
  JUGADORA,
  PERSONAJES,
  PROFESORES,
  SENTADOS,
} from '../src/escena/conversaciones.js';
import {
  HUESOS,
  MODELOS,
  alturaDeHombros,
  animarCara,
  crearEstadoCara,
  crearPersonaje,
  limpiarCarrera,
  paletaDe,
  prepararAnimaciones,
  prepararModelo,
} from '../src/escena/elenco.js';
import { animarPersonaje, clipsPorSexo, ponerGafas, RUTA_ANIMACIONES } from '../src/escena/personajes.js';
import { expresionDelSaludo, mostrarLetrero } from '../src/escena/personas.js';

const cargador = new GLTFLoader();
const CLIPS = [
  'f_idle_neutral_01',
  'f_walk_neutral_01',
  'f_walk_fast_01',
  'f_run_neutral_01',
  'f_sit_chair_idle_neutral_01',
  'm_idle_neutral_01',
  'm_walk_neutral_01',
];
const GESTOS = ['parpadeo', 'boca_A', 'boca_O', 'boca_E', 'boca_M', 'sonrisa', 'triste', 'sorpresa', 'enojo'];
const REPOSO = {
  Hips: [null, 0, 0.937, 0],
  Spine: ['Hips', 0, 1.03, 0],
  Spine1: ['Spine', 0, 1.13, 0],
  Spine2: ['Spine1', 0, 1.23, 0],
  Neck: ['Spine2', 0, 1.33, 0],
  Head: ['Neck', 0, 1.384, 0],
  LeftShoulder: ['Spine2', 0.06, 1.28, 0],
  LeftArm: ['LeftShoulder', 0.149, 1.278, 0],
  LeftForeArm: ['LeftArm', 0.345, 1.272, 0],
  LeftHand: ['LeftForeArm', 0.532, 1.272, 0],
  LeftHandMiddle1: ['LeftHand', 0.58, 1.272, 0],
  LeftHandMiddle2: ['LeftHandMiddle1', 0.61, 1.272, 0],
  RightShoulder: ['Spine2', -0.06, 1.28, 0],
  RightArm: ['RightShoulder', -0.149, 1.278, 0],
  RightForeArm: ['RightArm', -0.345, 1.272, 0],
  RightHand: ['RightForeArm', -0.532, 1.272, 0],
  RightHandMiddle1: ['RightHand', -0.58, 1.272, 0],
  RightHandMiddle2: ['RightHandMiddle1', -0.61, 1.272, 0],
  LeftUpLeg: ['Hips', 0.085, 0.86, 0],
  LeftLeg: ['LeftUpLeg', 0.085, 0.48, 0],
  LeftFoot: ['LeftLeg', 0.085, 0.09, 0],
  LeftToeBase: ['LeftFoot', 0.085, 0.02, 0.1],
  RightUpLeg: ['Hips', -0.085, 0.86, 0],
  RightLeg: ['RightUpLeg', -0.085, 0.48, 0],
  RightFoot: ['RightLeg', -0.085, 0.09, 0],
  RightToeBase: ['RightFoot', -0.085, 0.02, 0.1],
};
const posicion = (objeto) => objeto.getWorldPosition(new THREE.Vector3());

function cargar(url) {
  const datos = new Uint8Array(readFileSync(resolve('public', url.replace('./', ''))));
  return cargador.parseAsync(datos.buffer, '');
}

function pieza(
  nombre,
  caja,
  centro,
  hueso,
  { color = '#ffffff', gestos = false, uv = false, base = null } = {},
) {
  const geometria = new THREE.BoxGeometry(...caja).translate(...centro);
  if (!uv) geometria.deleteAttribute('uv');
  const cantidad = geometria.getAttribute('position').count;
  const indices = new Uint16Array(cantidad * 4);
  const pesos = new Float32Array(cantidad * 4);
  for (let i = 0; i < cantidad; i++) {
    indices[i * 4] = hueso;
    pesos[i * 4] = 1;
  }
  geometria.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(indices, 4));
  geometria.setAttribute('skinWeight', new THREE.Float32BufferAttribute(pesos, 4));
  if (base)
    geometria.setAttribute('color', new THREE.Float32BufferAttribute(new Array(cantidad * 3).fill(base), 3));
  if (gestos) {
    const vacio = () => new THREE.Float32BufferAttribute(new Float32Array(cantidad * 3), 3);
    geometria.morphAttributes.position = GESTOS.map(vacio);
    geometria.morphAttributes.normal = GESTOS.map(vacio);
    geometria.morphTargetsRelative = true;
  }
  const malla = new THREE.SkinnedMesh(geometria, new THREE.MeshStandardMaterial({ name: nombre, color }));
  if (gestos) {
    malla.morphTargetDictionary = Object.fromEntries(GESTOS.map((gesto, i) => [gesto, i]));
    malla.morphTargetInfluences = GESTOS.map(() => 0);
  }
  return malla;
}

function avatarDePrueba() {
  const escena = new THREE.Group();
  const armadura = new THREE.Object3D();
  armadura.name = 'Armature';
  escena.add(armadura);
  const huesos = {};
  for (const [nombre, [padre, x, y, z]] of Object.entries(REPOSO)) {
    const hueso = new THREE.Bone();
    hueso.name = `mixamorig${nombre}`;
    huesos[nombre] = hueso;
    const origen = padre ? REPOSO[padre] : [null, 0, 0, 0];
    hueso.position.set(x - origen[1], y - origen[2], z - origen[3]);
    (padre ? huesos[padre] : armadura).add(hueso);
  }
  const lista = Object.values(huesos);
  const cabeza = lista.indexOf(huesos.Head);
  const cadera = lista.indexOf(huesos.Hips);
  const grupoCabeza = new THREE.Group();
  grupoCabeza.name = 'Prueba_cabeza';
  const grupoCuerpo = new THREE.Group();
  grupoCuerpo.name = 'Prueba_cuerpo';
  armadura.add(grupoCabeza, grupoCuerpo);
  grupoCabeza.add(
    pieza('Piel', [0.24, 0.26, 0.22], [0, 1.5, 0], cabeza, { color: '#d9a07a', gestos: true, base: 0.9 }),
    pieza('Ojo', [0.04, 0.04, 0.02], [0.045, 1.5, 0.12], cabeza, { gestos: true }),
    pieza('Ojo', [0.04, 0.04, 0.02], [-0.045, 1.5, 0.12], cabeza, { gestos: true }),
    pieza('Pelo', [0.26, 0.1, 0.24], [0, 1.64, 0], cabeza, { color: '#222222', gestos: true }),
    pieza('Cejas', [0.12, 0.01, 0.01], [0, 1.54, 0.12], cabeza, { color: '#111111', gestos: true }),
  );
  grupoCuerpo.add(
    pieza('Superior', [0.34, 0.45, 0.2], [0, 1.15, 0], cadera, { color: '#e2a72e', uv: true }),
    pieza('Pantalon', [0.3, 0.8, 0.2], [0, 0.5, 0], cadera, { color: '#2e4a75', uv: true }),
    pieza('Zapato', [0.3, 0.08, 0.26], [0, 0.04, 0.03], cadera, { color: '#f3f3f1', uv: true }),
  );
  escena.updateMatrixWorld(true);
  const esqueleto = new THREE.Skeleton(lista);
  escena.traverse((objeto) => {
    if (objeto.isSkinnedMesh) objeto.bind(esqueleto, objeto.matrixWorld.clone());
  });
  return { scene: escena, animations: [] };
}

function carreraDePrueba() {
  const altura = REPOSO.Hips[2];
  const quieto = [0, 0, 0, 1, 0, 0, 0, 1];
  return new THREE.AnimationClip('Running', 0.5, [
    new THREE.VectorKeyframeTrack('mixamorigHips.position', [0, 0.5], [0, altura, 0.25, 0, altura, -0.25]),
    new THREE.VectorKeyframeTrack('mixamorigHips.scale', [0, 0.5], [1, 1, 1, 1, 1, 1]),
    new THREE.QuaternionKeyframeTrack('mixamorigLeftUpLeg.quaternion', [0, 0.5], quieto),
    new THREE.VectorKeyframeTrack('mixamorigLeftUpLeg.position', [0, 0.5], [0, 0, 0, 0, 0, 0]),
    new THREE.QuaternionKeyframeTrack('headfront.quaternion', [0, 0.5], quieto),
  ]);
}

function poseConHombrosBajos(angulo) {
  const abajo = (signo) =>
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), angulo * signo).toArray();
  const quieto = (valores) => [...valores, ...valores];
  return new THREE.AnimationClip('Idle', 1, [
    new THREE.QuaternionKeyframeTrack('mixamorigLeftShoulder.quaternion', [0, 1], quieto(abajo(-1))),
    new THREE.QuaternionKeyframeTrack('mixamorigRightShoulder.quaternion', [0, 1], quieto(abajo(1))),
  ]);
}

function hueso(personaje, nombre) {
  return personaje.escena.getObjectByName(HUESOS[nombre] ?? nombre);
}

function animar(personaje, entrada, segundos) {
  for (let i = 0; i < Math.round(segundos * 30); i++) animarPersonaje(personaje, entrada, 1 / 30);
  personaje.grupo.updateMatrixWorld(true);
}

let animaciones;

beforeAll(async () => {
  const rutas = CLIPS.map((nombre) => `${RUTA_ANIMACIONES}${nombre}.glb`);
  animaciones = prepararAnimaciones(clipsPorSexo(await Promise.all(rutas.map(cargar)), rutas));
});

describe('avatares del juego', () => {
  it('une las piezas de cada avatar en una malla para la cabeza y otra para el cuerpo', () => {
    const avatar = avatarDePrueba();
    const { mallas, partes, alto } = prepararModelo(avatar);
    expect(mallas).toHaveLength(2);
    expect(prepararModelo(avatar).mallas).toBe(mallas);
    const [cara, cuerpo] = mallas;
    expect(Object.keys(cara.morphTargetDictionary)).toEqual(GESTOS);
    expect(cara.geometry.groups.map((grupo) => grupo.materialIndex)).toEqual([0, 1]);
    expect(cuerpo.geometry.groups.map((grupo) => grupo.materialIndex)).toEqual([0]);
    expect(cuerpo.geometry.getAttribute('uv')).toBeUndefined();
    expect(partes.map((parte) => parte.nombre)).toEqual([
      'Piel',
      'Ojo',
      'Pelo',
      'Cejas',
      'Superior',
      'Pantalon',
      'Zapato',
    ]);
    expect(alto).toBeCloseTo(1.69, 2);
    let piezas = 0;
    avatar.scene.traverse((objeto) => {
      if (objeto.isSkinnedMesh) piezas++;
    });
    expect(piezas).toBe(2);
  });

  it('marca los ojos en la cabeza para poner gafas', () => {
    const avatar = avatarDePrueba();
    prepararModelo(avatar);
    avatar.scene.updateMatrixWorld(true);
    const izquierdo = avatar.scene.getObjectByName('Ojo_L');
    const derecho = avatar.scene.getObjectByName('Ojo_R');
    expect(izquierdo.parent.name).toBe(HUESOS.head);
    expect(posicion(izquierdo).x).toBeGreaterThan(posicion(derecho).x);
    expect(posicion(izquierdo).z).toBeCloseTo(0.13, 2);
    expect(izquierdo.userData.radio).toBeCloseTo(0.02, 3);
  });

  it('tiñe la ropa y el pelo, oscurece las cejas con el pelo y respeta la piel', () => {
    const { partes } = prepararModelo(avatarDePrueba());
    const paleta = paletaDe(partes, { pelo: '#ff0000', arriba: '#00ff00', piel: '#0000ff' });
    const indice = (nombre) => partes.findIndex((parte) => parte.nombre === nombre);
    const rojo = new THREE.Color('#ff0000');
    expect(paleta[indice('Pelo')].r).toBeCloseTo(rojo.r);
    expect(paleta[indice('Cejas')].r).toBeCloseTo(rojo.r * 0.62);
    expect(paleta[indice('Superior')].g).toBeGreaterThan(0.9);
    expect(paleta[indice('Piel')].equals(partes[indice('Piel')].color)).toBe(true);
    expect(paleta[indice('Pantalon')].equals(partes[indice('Pantalon')].color)).toBe(true);
  });

  it('dos personas con la misma ropa comparten los colores y cambian con otros tintes', () => {
    const avatar = avatarDePrueba();
    const a = crearPersonaje(avatar, animaciones, { modelo: 'camila', tintes: { arriba: '#123456' } });
    const b = crearPersonaje(avatar, animaciones, { modelo: 'camila', tintes: { arriba: '#123456' } });
    const c = crearPersonaje(avatar, animaciones, { modelo: 'camila', tintes: { arriba: '#654321' } });
    expect(a.malla.geometry).toBe(b.malla.geometry);
    expect(a.malla.geometry).not.toBe(c.malla.geometry);
    expect(a.malla.material).toBe(c.malla.material);
  });

  it('el jugador elige entre tres mujeres y tres hombres que no se repiten iguales en el campus', () => {
    expect(MODELOS).toHaveLength(10);
    expect(avataresDelGrupo('mujer').map((avatar) => avatar.id)).toEqual(['valentina', 'amara', 'sofia']);
    expect(avataresDelGrupo('hombre').map((avatar) => avatar.id)).toEqual(['mateo', 'jamal', 'kenji']);
    expect([JUGADORA.modelo, JUGADOR.modelo]).toEqual(['valentina', 'mateo']);
    const elenco = [...PERSONAJES, ...SENTADOS, ...PROFESORES, ...ENTRADA, ...ESTUDIO];
    const usados = new Set(elenco.map((persona) => persona.aspecto.modelo));
    for (const modelo of usados) expect(MODELOS).toContain(modelo);
    expect(usados.has('valentina') || usados.has('mateo')).toBe(false);
    expect(usados.size).toBe(8);
    const elegibles = new Set(AVATARES.map((avatar) => avatar.aspecto.modelo));
    for (const persona of elenco.filter((persona) => elegibles.has(persona.aspecto.modelo))) {
      expect(persona.aspecto.tintes.arriba).toBeDefined();
      expect(persona.aspecto.tintes.pelo).toBeDefined();
    }
  });

  it('la silla de ruedas, el bastón y los profesores siguen en el campus', () => {
    expect(PERSONAJES.find((persona) => persona.tipo === 'silla')).toBeDefined();
    const ciega = PERSONAJES.find((persona) => persona.tipo === 'baston');
    expect(ciega.perfil.gafas).toBe('oscuras');
    expect(PROFESORES).toHaveLength(7);
  });
});

describe('animaciones adaptadas al esqueleto', () => {
  it('queda de pie con los brazos abajo, la cabeza derecha y los pies en el suelo', () => {
    const personaje = crearPersonaje(avatarDePrueba(), animaciones, { ...JUGADORA, marchas: 'jugador' });
    animar(personaje, { rapidez: 0 }, 1);
    expect(posicion(hueso(personaje, 'leftHand')).y).toBeLessThan(
      posicion(hueso(personaje, 'leftUpperArm')).y - 0.3,
    );
    expect(posicion(hueso(personaje, 'rightHand')).y).toBeLessThan(
      posicion(hueso(personaje, 'rightUpperArm')).y - 0.3,
    );
    const cuello = posicion(hueso(personaje, 'neck'));
    const cabeza = posicion(hueso(personaje, 'head'));
    expect(cabeza.y).toBeGreaterThan(cuello.y);
    const tobillos = Math.min(
      posicion(hueso(personaje, 'leftFoot')).y,
      posicion(hueso(personaje, 'rightFoot')).y,
    );
    expect(tobillos).toBeGreaterThan(0.02);
    expect(tobillos).toBeLessThan(0.2);
  });

  it('alterna las piernas al caminar y se sienta a la altura de una banca', () => {
    const personaje = crearPersonaje(avatarDePrueba(), animaciones, { modelo: 'camila', altura: 1.62 });
    const lados = new Set();
    for (let i = 0; i < 40; i++) {
      animar(personaje, { rapidez: 1.2 }, 0.05);
      lados.add(
        Math.sign(posicion(hueso(personaje, 'leftFoot')).z - posicion(hueso(personaje, 'rightFoot')).z),
      );
    }
    expect(lados).toEqual(new Set([1, -1]));
    animar(personaje, { sentado: 1 }, 1.5);
    const cadera = posicion(hueso(personaje, 'leftUpperLeg')).y;
    expect(cadera).toBeGreaterThan(0.35);
    expect(cadera).toBeLessThan(0.75);
    expect(
      posicion(hueso(personaje, 'leftLowerLeg')).z - posicion(hueso(personaje, 'leftUpperLeg')).z,
    ).toBeGreaterThan(0.25);
  });

  it('los hombres caminan rápido y corren con las capturas de carrera', () => {
    const personaje = crearPersonaje(avatarDePrueba(), animaciones, { ...JUGADOR, marchas: 'jugador' });
    expect(personaje.sexo).toBe('m');
    expect(personaje.marchas.map(([nombre]) => nombre)).toEqual(['caminarRapido', 'correr']);
    const lados = new Set();
    for (let i = 0; i < 30; i++) {
      animar(personaje, { rapidez: 3.4 }, 0.03);
      lados.add(
        Math.sign(posicion(hueso(personaje, 'leftFoot')).z - posicion(hueso(personaje, 'rightFoot')).z),
      );
    }
    expect(lados).toEqual(new Set([1, -1]));
    expect(personaje.pesos.correr).toBeGreaterThan(0.9);
  });

  it('el jugador corre con la carrera de su propio modelo y su zancada sale de esa carrera', () => {
    const sinPropia = crearPersonaje(avatarDePrueba(), animaciones, { ...JUGADORA, marchas: 'jugador' });
    expect(sinPropia.acciones.correr.getClip().tracks.length).toBeGreaterThan(10);
    const avatar = avatarDePrueba();
    avatar.animations.push(carreraDePrueba());
    const personaje = crearPersonaje(avatar, animaciones, { ...JUGADORA, marchas: 'jugador' });
    expect(personaje.marchas.map(([nombre]) => nombre)).toEqual(['caminarRapido', 'correr']);
    const pistas = personaje.acciones.correr.getClip().tracks.map((pista) => pista.name);
    expect(pistas).toEqual(['mixamorigHips.position', 'mixamorigLeftUpLeg.quaternion']);
    expect(personaje.pasos.correr).toBeCloseTo(0.5 * personaje.escena.scale.x, 2);
    const vecino = crearPersonaje(avatar, animaciones, { modelo: 'amara' });
    expect(vecino.acciones.correr.getClip()).not.toBe(personaje.acciones.correr.getClip());
    animar(personaje, { rapidez: 5.4 }, 0.5);
    expect(personaje.pesos.correr).toBeGreaterThan(0.9);
  });

  it('limpia la carrera propia: solo giros de los huesos y la altura de la cadera', () => {
    const limpia = limpiarCarrera(carreraDePrueba());
    expect(limpia.name).toBe('correr');
    expect(limpia.duration).toBe(0.5);
    expect(limpia.tracks.map((pista) => pista.name)).toEqual([
      'mixamorigHips.position',
      'mixamorigLeftUpLeg.quaternion',
    ]);
  });

  it('baja los hombros de las capturas hasta la pose propia del avatar', () => {
    const alturaDeHombro = (personaje) =>
      (posicion(hueso(personaje, 'leftUpperArm')).y - posicion(hueso(personaje, 'leftShoulder')).y) /
      personaje.escena.scale.x;
    const original = crearPersonaje(avatarDePrueba(), animaciones, { modelo: 'camila' });
    animar(original, { rapidez: 0 }, 1);
    const avatar = avatarDePrueba();
    avatar.animations.push(poseConHombrosBajos(0.35));
    const ajustado = crearPersonaje(avatar, animaciones, { modelo: 'camila' });
    animar(ajustado, { rapidez: 0 }, 1);
    const propia = alturaDeHombros(avatar.scene, avatar.animations[0]);
    expect(alturaDeHombro(ajustado)).toBeLessThan(alturaDeHombro(original) - 0.015);
    expect(Math.abs(alturaDeHombro(ajustado) - propia.alturas[0])).toBeLessThan(0.01);
  });

  it('con las animaciones en pausa los brazos y la cabeza se quedan quietos', () => {
    const dePie = crearPersonaje(avatarDePrueba(), animaciones, { ...JUGADORA, marchas: 'jugador' });
    const sentada = crearPersonaje(avatarDePrueba(), animaciones, { modelo: 'lucia' });
    for (const [personaje, entrada] of [
      [dePie, { rapidez: 0, mirar: 0.5 }],
      [sentada, { sentado: 1 }],
    ]) {
      animar(personaje, entrada, 0.5);
      animar(personaje, { ...entrada, reducir: true }, 0.1);
      const puntos = [hueso(personaje, 'leftHand'), hueso(personaje, 'rightHand'), hueso(personaje, 'Ojo_L')];
      const antes = puntos.map(posicion);
      animar(personaje, { ...entrada, reducir: true }, 2);
      puntos.forEach((punto, i) => expect(posicion(punto).distanceTo(antes[i])).toBeLessThan(0.001));
    }
  });
});

describe('cara de los personajes', () => {
  it('parpadea como en el visor y vuelve a abrir los ojos', () => {
    const personaje = crearPersonaje(avatarDePrueba(), animaciones, { modelo: 'sofia' });
    const gesto = (nombre) => personaje.formas.malla.morphTargetInfluences[personaje.formas.indices[nombre]];
    personaje.estadoCara = { ...crearEstadoCara(0), proximoParpadeo: 0 };
    animarCara(personaje, {}, 0.05);
    expect(gesto('parpadeo')).toBeGreaterThan(0.6);
    animarCara(personaje, {}, 0.12);
    expect(gesto('parpadeo')).toBeCloseTo(0, 5);
    expect(personaje.estadoCara.proximoParpadeo).toBeGreaterThanOrEqual(2.17);
    expect(personaje.estadoCara.proximoParpadeo).toBeLessThanOrEqual(5.17);
  });

  it('mueve la boca con visemas al hablar, pone expresiones y respeta el movimiento reducido', () => {
    const personaje = crearPersonaje(avatarDePrueba(), animaciones, { modelo: 'sofia' });
    const gesto = (nombre) => personaje.formas.malla.morphTargetInfluences[personaje.formas.indices[nombre]];
    const boca = () =>
      ['boca_A', 'boca_O', 'boca_E', 'boca_M'].reduce((suma, nombre) => suma + gesto(nombre), 0);
    for (let i = 0; i < 10; i++) animarCara(personaje, { hablando: true }, 0.05);
    expect(boca()).toBeGreaterThan(0.3);
    animarCara(personaje, {}, 0.2);
    expect(boca()).toBe(0);
    animarCara(personaje, { expresion: 'sorpresa' }, 0.2);
    expect(gesto('sorpresa')).toBe(1);
    expect(gesto('sonrisa')).toBe(0);
    animarCara(personaje, { alegria: 0.9, expresion: 'inventada' }, 0.2);
    expect(gesto('sorpresa')).toBe(0);
    expect(gesto('sonrisa')).toBeCloseTo(0.78, 2);
    personaje.estadoCara.proximoParpadeo = 0;
    animarCara(personaje, { hablando: true, expresion: 'triste', reducir: true }, 0.03);
    expect(boca()).toBe(0);
    expect(gesto('parpadeo')).toBe(0);
    expect(gesto('triste')).toBe(1);
  });

  it('al saludar primero se sorprende y luego sonríe', () => {
    expect(expresionDelSaludo({ conversando: false, temporizadorSaludo: 2.5 })).toBe('sorpresa');
    expect(expresionDelSaludo({ conversando: false, temporizadorSaludo: 1 })).toBe('sonrisa');
    expect(expresionDelSaludo({ conversando: false, temporizadorSaludo: 0 })).toBeNull();
    expect(expresionDelSaludo({ conversando: true, temporizadorSaludo: 2.5 })).toBeNull();
  });

  it('pone las gafas oscuras delante de los ojos', () => {
    const personaje = crearPersonaje(avatarDePrueba(), animaciones, { modelo: 'camila' });
    personaje.grupo.updateMatrixWorld(true);
    const gafas = ponerGafas(personaje, { oscuras: true, adelante: 0.012 });
    personaje.grupo.updateMatrixWorld(true);
    const ojo = posicion(personaje.huesos.ojoD);
    const centro = gafas.getWorldPosition(new THREE.Vector3());
    expect(centro.z).toBeGreaterThan(ojo.z);
    expect(centro.y).toBeCloseTo(ojo.y, 2);
    expect(ponerGafas(personaje)).toBe(gafas);
  });
});

describe('profesores y estudiantes de la entrada', () => {
  const CURSOS = ['Desarrollo de Software I', 'Desarrollo de Software II', 'Proyecto Integrador I'];

  it('cada profesor dice su nombre y su curso y da consejos de desarrollo', () => {
    for (const datos of PROFESORES) {
      expect(CURSOS).toContain(datos.curso);
      expect(datos.lineas[0]).toMatch(/^Hola, soy (la profesora|el profesor) /);
      expect(datos.lineas[0]).toContain(datos.curso);
      expect(datos.lineas.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('los estudiantes de la entrada indican ir a la plazoleta', () => {
    for (const datos of ENTRADA) {
      expect(datos.lineas.join(' ')).toContain('plazoleta');
    }
  });

  it('los de la zona de estudio cuentan que estudian o empiezan la carrera antes de los retos', () => {
    expect(ESTUDIO.filter((datos) => datos.tipo === 'sentada').length).toBeGreaterThanOrEqual(5);
    for (const datos of ESTUDIO) {
      const texto = datos.lineas.join(' ');
      expect(texto).toMatch(/retos/);
      expect(texto).toMatch(/semestre|aprend|estudi|repas/);
    }
  });

  it('muestra el letrero de un profesor solo cuando el jugador está cerca', () => {
    const grupo = new THREE.Group();
    grupo.position.set(10, 0, 0);
    const profesor = { datos: PROFESORES[0], grupo };
    const estudiante = { datos: ENTRADA[0], grupo };
    expect(mostrarLetrero(profesor, new THREE.Vector3(0, 0, 0))).toBe(true);
    expect(mostrarLetrero(profesor, new THREE.Vector3(40, 0, 0))).toBe(false);
    expect(mostrarLetrero(profesor, new THREE.Vector3(10, 8, 0))).toBe(false);
    expect(mostrarLetrero(estudiante, new THREE.Vector3(10, 0, 1))).toBe(false);
  });
});
