import * as THREE from 'three';
import { clone as clonarConEsqueleto } from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { VELOCIDAD_NATURAL, marchasDe } from './personajes.js';
import { REPOSO_EN_T } from './reposoRocketbox.js';

export const RUTA_ELENCO = './models/personas/avatares/';
export const DECODIFICADOR_DRACO = './draco/';
export const SEXOS = {
  valentina: 'f',
  camila: 'f',
  sofia: 'f',
  amara: 'f',
  lucia: 'f',
  mateo: 'm',
  jamal: 'm',
  diego: 'm',
  kenji: 'm',
  andres: 'm',
};
export const MODELOS = Object.keys(SEXOS);

const FUENTE = {
  hips: 'Bip01_Pelvis',
  spine: 'Bip01_Spine',
  chest: 'Bip01_Spine1',
  upperChest: 'Bip01_Spine2',
  neck: 'Bip01_Neck',
  head: 'Bip01_Head',
  leftShoulder: 'Bip01_L_Clavicle',
  leftUpperArm: 'Bip01_L_UpperArm',
  leftLowerArm: 'Bip01_L_Forearm',
  leftHand: 'Bip01_L_Hand',
  rightShoulder: 'Bip01_R_Clavicle',
  rightUpperArm: 'Bip01_R_UpperArm',
  rightLowerArm: 'Bip01_R_Forearm',
  rightHand: 'Bip01_R_Hand',
  leftUpperLeg: 'Bip01_L_Thigh',
  leftLowerLeg: 'Bip01_L_Calf',
  leftFoot: 'Bip01_L_Foot',
  rightUpperLeg: 'Bip01_R_Thigh',
  rightLowerLeg: 'Bip01_R_Calf',
  rightFoot: 'Bip01_R_Foot',
};

export const HUESOS = {
  hips: 'mixamorigHips',
  spine: 'mixamorigSpine',
  chest: 'mixamorigSpine1',
  upperChest: 'mixamorigSpine2',
  neck: 'mixamorigNeck',
  head: 'mixamorigHead',
  leftShoulder: 'mixamorigLeftShoulder',
  leftUpperArm: 'mixamorigLeftArm',
  leftLowerArm: 'mixamorigLeftForeArm',
  leftHand: 'mixamorigLeftHand',
  rightShoulder: 'mixamorigRightShoulder',
  rightUpperArm: 'mixamorigRightArm',
  rightLowerArm: 'mixamorigRightForeArm',
  rightHand: 'mixamorigRightHand',
  leftUpperLeg: 'mixamorigLeftUpLeg',
  leftLowerLeg: 'mixamorigLeftLeg',
  leftFoot: 'mixamorigLeftFoot',
  rightUpperLeg: 'mixamorigRightUpLeg',
  rightLowerLeg: 'mixamorigRightLeg',
  rightFoot: 'mixamorigRightFoot',
};
export const DESTINO = Object.fromEntries(Object.entries(HUESOS).map(([hueso, nombre]) => [nombre, hueso]));

const ALTURA_PELVIS = { f: 0.923, m: 0.895 };
const IZQUIERDA = [1, 0, 0];
const DERECHA = [-1, 0, 0];
const ABAJO = [0, -1, 0];
const EN_T_FUENTE = {
  leftUpperArm: ['Bip01_L_UpperArm', 'Bip01_L_Forearm', IZQUIERDA],
  leftLowerArm: ['Bip01_L_Forearm', 'Bip01_L_Hand', IZQUIERDA],
  leftHand: ['Bip01_L_Forearm', 'Bip01_L_Hand', IZQUIERDA],
  rightUpperArm: ['Bip01_R_UpperArm', 'Bip01_R_Forearm', DERECHA],
  rightLowerArm: ['Bip01_R_Forearm', 'Bip01_R_Hand', DERECHA],
  rightHand: ['Bip01_R_Forearm', 'Bip01_R_Hand', DERECHA],
  leftUpperLeg: ['Bip01_L_Thigh', 'Bip01_L_Calf', ABAJO],
  leftLowerLeg: ['Bip01_L_Calf', 'Bip01_L_Foot', ABAJO],
  rightUpperLeg: ['Bip01_R_Thigh', 'Bip01_R_Calf', ABAJO],
  rightLowerLeg: ['Bip01_R_Calf', 'Bip01_R_Foot', ABAJO],
};
const EN_T_DESTINO = {
  [HUESOS.leftUpperArm]: [HUESOS.leftUpperArm, HUESOS.leftLowerArm, IZQUIERDA],
  [HUESOS.leftLowerArm]: [HUESOS.leftLowerArm, HUESOS.leftHand, IZQUIERDA],
  [HUESOS.leftHand]: [HUESOS.leftHand, 'mixamorigLeftHandMiddle2', IZQUIERDA],
  [HUESOS.rightUpperArm]: [HUESOS.rightUpperArm, HUESOS.rightLowerArm, DERECHA],
  [HUESOS.rightLowerArm]: [HUESOS.rightLowerArm, HUESOS.rightHand, DERECHA],
  [HUESOS.rightHand]: [HUESOS.rightHand, 'mixamorigRightHandMiddle2', DERECHA],
  [HUESOS.leftUpperLeg]: [HUESOS.leftUpperLeg, HUESOS.leftLowerLeg, ABAJO],
  [HUESOS.leftLowerLeg]: [HUESOS.leftLowerLeg, HUESOS.leftFoot, ABAJO],
  [HUESOS.rightUpperLeg]: [HUESOS.rightUpperLeg, HUESOS.rightLowerLeg, ABAJO],
  [HUESOS.rightLowerLeg]: [HUESOS.rightLowerLeg, HUESOS.rightFoot, ABAJO],
};
export const TINTES = {
  Superior: ['arriba', 1],
  Superior_detalle: ['arriba', 0.82],
  Pantalon: ['abajo', 1],
  Pantalon_detalle: ['abajo', 0.82],
  Pelo: ['pelo', 1],
  Cejas: ['pelo', 0.62],
  Zapato: ['zapatos', 1],
};
const COLOREABLES = [...new Set(Object.values(TINTES).map(([clave]) => clave))];
const BRILLANTES = new Set(['Ojo', 'Iris', 'Iris_borde', 'Pupila', 'Brillo', 'Dientes', 'Gafas']);
const CONSERVAR = ['position', 'normal', 'skinIndex', 'skinWeight'];
const CON_PASO = ['caminar', 'pasear', 'caminarRapido', 'correr', 'correrRapido', 'aire'];
const VISEMAS = ['boca_A', 'boca_O', 'boca_E', 'boca_M'];
export const EXPRESIONES = ['sonrisa', 'triste', 'sorpresa', 'enojo'];
const PARPADEO = 0.16;
const CARRERA_PROPIA = 'Running';
const CAMINATA_PROPIA = 'Walking';
const PUNTAS = ['mixamorigLeftToeBase', 'mixamorigRightToeBase'];
const propias = new WeakMap();
const CUADROS_POR_SEGUNDO = 30;
const ABRIR_BRAZOS = { f: 0.05, m: 0.08 };
const desde = new THREE.Vector3();
const hacia = new THREE.Vector3();
const objetivo = new THREE.Vector3();
const punto = new THREE.Vector3();
const correccion = new THREE.Quaternion();
const q = new THREE.Quaternion();
const ejeHombro = new THREE.Vector3();
const brazoHombro = new THREE.Vector3();
const giroHombro = new THREE.Quaternion();
const HOMBROS = [
  [HUESOS.leftShoulder, HUESOS.leftUpperArm, 1],
  [HUESOS.rightShoulder, HUESOS.rightUpperArm, -1],
];
const POSE_PROPIA = 'Idle';
const descansos = new WeakMap();
const referencias = new WeakMap();
const preparados = new WeakMap();
const coloreadas = new WeakMap();
let materialesComunes = null;

export function urlsDelElenco() {
  return MODELOS.map((modelo) => `${RUTA_ELENCO}${modelo}.glb`);
}

export function modelosPorNombre(gltfs, urls = urlsDelElenco()) {
  const resultado = {};
  urls.forEach((url, i) => {
    resultado[url.split('/').pop().replace('.glb', '')] = gltfs[i];
  });
  return resultado;
}

export function sexoDelModelo(modelo) {
  return SEXOS[modelo] ?? 'f';
}

function restaurar(fuente, sexo) {
  let guardado = descansos.get(fuente);
  if (!guardado) {
    guardado = [];
    fuente.traverse((nodo) => guardado.push([nodo, nodo.position.clone(), nodo.quaternion.clone()]));
    descansos.set(fuente, guardado);
  }
  for (const [nodo, posicion, rotacion] of guardado) {
    nodo.position.copy(posicion);
    const enT = REPOSO_EN_T[sexo][nodo.name];
    if (enT) nodo.quaternion.fromArray(enT);
    else nodo.quaternion.copy(rotacion);
  }
}

function enT(mundo, ajuste, buscar) {
  const inicio = ajuste && buscar(ajuste[0]);
  const fin = ajuste && buscar(ajuste[1]);
  if (!inicio || !fin) return mundo;
  inicio.getWorldPosition(desde);
  fin.getWorldPosition(hacia);
  hacia.sub(desde).normalize();
  return mundo.premultiply(correccion.setFromUnitVectors(hacia, objetivo.fromArray(ajuste[2])));
}

export function retargetear(clip, fuente, sexo) {
  restaurar(fuente, sexo);
  const nodos = {};
  for (const [hueso, nombre] of Object.entries(FUENTE)) {
    const nodo = fuente.getObjectByName(nombre);
    if (nodo) nodos[hueso] = nodo;
  }
  fuente.getObjectByName('Bip01').position.set(0, ALTURA_PELVIS[sexo], 0);
  fuente.updateMatrixWorld(true);
  const buscar = (nombre) => fuente.getObjectByName(nombre);
  const reposo = {};
  for (const [hueso, nodo] of Object.entries(nodos)) {
    reposo[hueso] = enT(nodo.getWorldQuaternion(new THREE.Quaternion()), EN_T_FUENTE[hueso], buscar).invert();
  }
  const alturaDeReposo = nodos.hips.getWorldPosition(punto).y;
  const cadera = nodos.leftUpperLeg.getWorldPosition(punto).y;
  const mixer = new THREE.AnimationMixer(fuente);
  mixer.clipAction(clip).play();
  const cuadros = Math.max(2, Math.round(clip.duration * CUADROS_POR_SEGUNDO) + 1);
  const tiempos = new Float32Array(cuadros);
  const deltas = Object.fromEntries(
    Object.keys(nodos).map((hueso) => [hueso, new Float32Array(cuadros * 4)]),
  );
  const alturas = new Float32Array(cuadros);
  for (let f = 0; f < cuadros; f++) {
    const t = Math.min(clip.duration, f / CUADROS_POR_SEGUNDO);
    tiempos[f] = t;
    mixer.setTime(t);
    fuente.updateMatrixWorld(true);
    for (const [hueso, nodo] of Object.entries(nodos)) {
      nodo
        .getWorldQuaternion(q)
        .multiply(reposo[hueso])
        .toArray(deltas[hueso], f * 4);
    }
    alturas[f] = nodos.hips.getWorldPosition(punto).y - alturaDeReposo;
  }
  mixer.stopAllAction();
  mixer.uncacheRoot(fuente);
  return { nombre: clip.name, duracion: clip.duration, tiempos, deltas, alturas, cadera };
}

export function prepararAnimaciones(clips) {
  const resultado = {};
  const hechos = new Map();
  for (const [sexo, lista] of Object.entries(clips)) {
    resultado[sexo] = {};
    for (const [nombre, { clip, escena, fuente = sexo }] of Object.entries(lista)) {
      if (!hechos.has(clip)) hechos.set(clip, { ...retargetear(clip, escena, fuente), fuente });
      resultado[sexo][nombre] = hechos.get(clip);
    }
  }
  return resultado;
}

function huesosDe(raiz) {
  const huesos = {};
  raiz.traverse((objeto) => {
    if (objeto.isBone) huesos[objeto.name] = objeto;
  });
  return huesos;
}

export function referenciaDe(escena) {
  escena.updateMatrixWorld(true);
  const huesos = huesosDe(escena);
  const orden = [];
  escena.traverse((objeto) => {
    if (objeto.isBone && DESTINO[objeto.name]) orden.push(objeto.name);
  });
  const buscar = (nombre) => escena.getObjectByName(nombre);
  const reposo = {};
  const padres = {};
  const fijos = {};
  for (const nombre of orden) {
    const hueso = huesos[nombre];
    reposo[nombre] = enT(hueso.getWorldQuaternion(new THREE.Quaternion()), EN_T_DESTINO[nombre], buscar);
    padres[nombre] = DESTINO[hueso.parent?.name] ? hueso.parent.name : null;
    if (!padres[nombre]) fijos[nombre] = hueso.parent.getWorldQuaternion(new THREE.Quaternion());
  }
  const raiz = huesos[HUESOS.hips];
  return {
    orden,
    reposo,
    padres,
    fijos,
    raiz: HUESOS.hips,
    cuerpo: raiz.getWorldPosition(new THREE.Vector3()),
    inversa: raiz.parent.matrixWorld.clone().invert(),
    cadera: huesos[HUESOS.leftUpperLeg].getWorldPosition(new THREE.Vector3()).y,
    brazos: Object.fromEntries(
      HOMBROS.map(([hombro, brazo]) => [hombro, huesos[brazo]?.position.clone() ?? new THREE.Vector3()]),
    ),
  };
}

export function clipParaModelo(datos, referencia, ajuste = null, medida = null) {
  const { orden, reposo, padres, fijos } = referencia;
  const cuadros = datos.tiempos.length;
  const valores = Object.fromEntries(orden.map((nombre) => [nombre, new Float32Array(cuadros * 4)]));
  const mundo = Object.fromEntries(orden.map((nombre) => [nombre, new THREE.Quaternion()]));
  const local = new THREE.Quaternion();
  for (let f = 0; f < cuadros; f++) {
    for (const nombre of orden) {
      mundo[nombre].fromArray(datos.deltas[DESTINO[nombre]], f * 4).multiply(reposo[nombre]);
      if (ajuste?.[nombre]) {
        ejeHombro.set(0, 0, 1);
        if (padres[nombre]) ejeHombro.applyQuaternion(mundo[padres[nombre]]);
        mundo[nombre].premultiply(giroHombro.setFromAxisAngle(ejeHombro, ajuste[nombre]));
      }
      if (medida && referencia.brazos?.[nombre]) {
        const lado = HOMBROS.findIndex(([hombro]) => hombro === nombre);
        brazoHombro.copy(referencia.brazos[nombre]).applyQuaternion(mundo[nombre]);
        medida.alturas[lado] += brazoHombro.y / cuadros;
      }
      local
        .copy(padres[nombre] ? mundo[padres[nombre]] : fijos[nombre])
        .invert()
        .multiply(mundo[nombre])
        .toArray(valores[nombre], f * 4);
    }
  }
  const pistas = orden.map(
    (nombre) => new THREE.QuaternionKeyframeTrack(`${nombre}.quaternion`, datos.tiempos, valores[nombre]),
  );
  const escala = referencia.cadera / datos.cadera;
  const posiciones = new Float32Array(cuadros * 3);
  for (let f = 0; f < cuadros; f++) {
    punto.copy(referencia.cuerpo);
    punto.y += datos.alturas[f] * escala;
    punto.applyMatrix4(referencia.inversa).toArray(posiciones, f * 3);
  }
  pistas.push(new THREE.VectorKeyframeTrack(`${referencia.raiz}.position`, datos.tiempos, posiciones));
  return new THREE.AnimationClip(datos.nombre, datos.duracion, pistas);
}

export function alturaDeHombros(escena, clip, muestras = 8) {
  const copia = clonarConEsqueleto(escena);
  const lados = HOMBROS.map(([raiz, brazo]) => [copia.getObjectByName(raiz), copia.getObjectByName(brazo)]);
  if (lados.flat().some((hueso) => !hueso)) return null;
  const mixer = new THREE.AnimationMixer(copia);
  mixer.clipAction(clip).play();
  const alturas = [0, 0];
  let largo = 0;
  const raiz = new THREE.Vector3();
  const brazo = new THREE.Vector3();
  for (let i = 0; i < muestras; i++) {
    mixer.setTime((clip.duration * i) / muestras);
    copia.updateMatrixWorld(true);
    lados.forEach(([hombro, arranque], k) => {
      raiz.setFromMatrixPosition(hombro.matrixWorld);
      brazo.setFromMatrixPosition(arranque.matrixWorld).sub(raiz);
      alturas[k] += brazo.y / muestras;
      largo += brazo.length() / (muestras * lados.length);
    });
  }
  mixer.stopAllAction();
  mixer.uncacheRoot(copia);
  return { alturas, largo };
}

function hombrosPropios(gltf) {
  const pose = gltf.animations?.find((clip) => clip.name === POSE_PROPIA);
  return pose ? alturaDeHombros(gltf.scene, pose) : null;
}

export function ajusteDeHombros(propios, medidos) {
  if (!propios || !medidos) return null;
  const ajuste = {};
  let hace = false;
  HOMBROS.forEach(([hombro], k) => {
    const seno = THREE.MathUtils.clamp((propios.alturas[k] - medidos.alturas[k]) / propios.largo, -0.6, 0.6);
    const angulo = Math.asin(seno) * HOMBROS[k][2];
    if (Math.abs(angulo) > 0.01) hace = true;
    ajuste[hombro] = angulo;
  });
  return hace ? ajuste : null;
}

function clipAjustado(datos, guardado) {
  const medida = guardado.hombros ? { alturas: [0, 0] } : null;
  const clip = clipParaModelo(datos, guardado.referencia, null, medida);
  const ajuste = medida && ajusteDeHombros(guardado.hombros, medida);
  return ajuste ? clipParaModelo(datos, guardado.referencia, ajuste) : clip;
}

function animacionesDelModelo(gltf, animaciones, sexo) {
  let guardado = referencias.get(gltf);
  if (!guardado) {
    guardado = { referencia: referenciaDe(gltf.scene), clips: {}, hombros: hombrosPropios(gltf) };
    referencias.set(gltf, guardado);
  }
  if (!guardado.clips[sexo]) {
    guardado.clips[sexo] = Object.fromEntries(
      Object.entries(animaciones[sexo] ?? {}).map(([nombre, datos]) => [
        nombre,
        clipAjustado(datos, guardado),
      ]),
    );
  }
  return { referencia: guardado.referencia, clips: guardado.clips[sexo] };
}

function materialDe(pieza) {
  return Array.isArray(pieza.material) ? pieza.material[0] : pieza.material;
}

function marcarOjos(escena, piezas, cabeza) {
  const ojos = piezas.filter((pieza) => materialDe(pieza).name === 'Ojo');
  if (!cabeza || !ojos.length) return;
  const centro = cabeza.getWorldPosition(new THREE.Vector3());
  const lados = { Ojo_L: [], Ojo_R: [] };
  for (const pieza of ojos) {
    const posiciones = pieza.geometry.getAttribute('position');
    for (let i = 0; i < posiciones.count; i++) {
      const vertice = new THREE.Vector3().fromBufferAttribute(posiciones, i).applyMatrix4(pieza.matrixWorld);
      lados[vertice.x >= centro.x ? 'Ojo_L' : 'Ojo_R'].push(vertice);
    }
  }
  for (const [nombre, vertices] of Object.entries(lados)) {
    if (!vertices.length) continue;
    const caja = new THREE.Box3().setFromPoints(vertices);
    const frente = caja.getCenter(new THREE.Vector3()).setZ(caja.max.z);
    const marca = new THREE.Object3D();
    marca.name = nombre;
    marca.position.copy(cabeza.worldToLocal(frente));
    marca.userData.radio = (caja.max.x - caja.min.x) / 2;
    cabeza.add(marca);
  }
}

function geometriaDePieza(pieza, indice) {
  const original = pieza.geometry;
  const geometria = new THREE.BufferGeometry();
  for (const nombre of CONSERVAR) {
    const atributo = original.getAttribute(nombre);
    if (atributo) geometria.setAttribute(nombre, atributo);
  }
  geometria.setIndex(original.index);
  geometria.morphAttributes = { ...original.morphAttributes };
  geometria.morphTargetsRelative = original.morphTargetsRelative;
  const cantidad = original.getAttribute('position').count;
  const color = original.getAttribute('color');
  const base = new Float32Array(cantidad * 3).fill(1);
  if (color) {
    for (let i = 0; i < cantidad; i++) {
      base[i * 3] = color.getX(i);
      base[i * 3 + 1] = color.getY(i);
      base[i * 3 + 2] = color.getZ(i);
    }
  }
  geometria.setAttribute('_base', new THREE.BufferAttribute(base, 3));
  geometria.setAttribute('_parte', new THREE.BufferAttribute(new Uint8Array(cantidad).fill(indice), 1));
  return geometria;
}

function unirPiezas(grupo, piezas, partes) {
  const capas = [[], []];
  for (const pieza of piezas) {
    const material = materialDe(pieza);
    let indice = partes.findIndex((parte) => parte.nombre === material.name);
    if (indice < 0) {
      indice = partes.length;
      partes.push({ nombre: material.name, color: material.color?.clone() ?? new THREE.Color(1, 1, 1) });
    }
    capas[BRILLANTES.has(material.name) ? 1 : 0].push(geometriaDePieza(pieza, indice));
  }
  const unidas = capas.map((lista) => (lista.length ? mergeGeometries(lista, false) : null));
  const presentes = unidas.filter(Boolean);
  const geometria = presentes.length > 1 ? mergeGeometries(presentes, false) : presentes[0];
  let inicio = 0;
  unidas.forEach((unida, material) => {
    if (!unida) return;
    geometria.addGroup(inicio, unida.index.count, material);
    inicio += unida.index.count;
  });
  geometria.computeBoundingBox();
  geometria.computeBoundingSphere();
  const primera = piezas[0];
  const malla = new THREE.SkinnedMesh(geometria, materialesDe(false));
  malla.name = grupo.name;
  malla.bind(primera.skeleton, primera.bindMatrix);
  if (primera.morphTargetDictionary) {
    malla.morphTargetDictionary = { ...primera.morphTargetDictionary };
    malla.morphTargetInfluences = Object.keys(primera.morphTargetDictionary).map(() => 0);
  }
  for (const pieza of piezas) grupo.remove(pieza);
  grupo.add(malla);
  return malla;
}

export function prepararModelo(gltf) {
  const guardado = preparados.get(gltf);
  if (guardado) return guardado;
  const escena = gltf.scene;
  escena.updateMatrixWorld(true);
  const grupos = [];
  escena.traverse((objeto) => {
    const piezas = objeto.children.filter((hijo) => hijo.isSkinnedMesh);
    if (piezas.length) grupos.push([objeto, piezas]);
  });
  marcarOjos(
    escena,
    grupos.flatMap(([, piezas]) => piezas),
    escena.getObjectByName(HUESOS.head),
  );
  const partes = [];
  const mallas = grupos.map(([grupo, piezas]) => unirPiezas(grupo, piezas, partes));
  const caja = new THREE.Box3();
  for (const malla of mallas) caja.union(malla.geometry.boundingBox);
  const resultado = { partes, mallas, alto: caja.max.y };
  preparados.set(gltf, resultado);
  return resultado;
}

export function paletaDe(partes, tintes = {}) {
  return partes.map((parte) => {
    const regla = TINTES[parte.nombre];
    const tinte = regla && tintes[regla[0]];
    return tinte ? new THREE.Color(tinte).multiplyScalar(regla[1]) : parte.color.clone();
  });
}

function colorear(geometria, partes, tintes) {
  const clave = JSON.stringify(COLOREABLES.map((nombre) => tintes[nombre] ?? null));
  let porClave = coloreadas.get(geometria);
  if (!porClave) {
    porClave = new Map();
    coloreadas.set(geometria, porClave);
  }
  if (porClave.has(clave)) return porClave.get(clave);
  const paleta = paletaDe(partes, tintes);
  const indices = geometria.getAttribute('_parte');
  const base = geometria.getAttribute('_base');
  const colores = new Float32Array(indices.count * 3);
  for (let i = 0; i < indices.count; i++) {
    const color = paleta[indices.getX(i)];
    colores[i * 3] = color.r * base.getX(i);
    colores[i * 3 + 1] = color.g * base.getY(i);
    colores[i * 3 + 2] = color.b * base.getZ(i);
  }
  const propia = new THREE.BufferGeometry();
  for (const [nombre, atributo] of Object.entries(geometria.attributes))
    propia.setAttribute(nombre, atributo);
  propia.setIndex(geometria.index);
  propia.morphAttributes = geometria.morphAttributes;
  propia.morphTargetsRelative = geometria.morphTargetsRelative;
  for (const grupo of geometria.groups) propia.addGroup(grupo.start, grupo.count, grupo.materialIndex);
  propia.setAttribute('color', new THREE.BufferAttribute(colores, 3));
  propia.boundingBox = geometria.boundingBox;
  propia.boundingSphere = geometria.boundingSphere;
  porClave.set(clave, propia);
  return propia;
}

function materialesDe(jugador) {
  const crear = (rugosidad) =>
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: rugosidad,
      metalness: 0,
      alphaHash: jugador,
    });
  if (jugador) return [crear(0.7), crear(0.3)];
  materialesComunes ??= [crear(0.7), crear(0.3)];
  return materialesComunes;
}

export function limpiarCarrera(clip, nombre = 'correr') {
  const pistas = clip.tracks.filter((pista) => {
    const [nodo, propiedad] = pista.name.split('.');
    if (!nodo.startsWith('mixamorig')) return false;
    return propiedad === 'quaternion' || (propiedad === 'position' && nodo === HUESOS.hips);
  });
  return new THREE.AnimationClip(nombre, clip.duration, pistas);
}

export function velocidadDeCarrera(escena, clip, muestras = 120) {
  const copia = clonarConEsqueleto(escena);
  const puntas = PUNTAS.map((nombre) => copia.getObjectByName(nombre));
  if (puntas.some((punta) => !punta)) return null;
  const mixer = new THREE.AnimationMixer(copia);
  mixer.clipAction(clip).play();
  const recorrido = [];
  for (let i = 0; i <= muestras; i++) {
    const tiempo = (clip.duration * i) / muestras;
    mixer.setTime(tiempo);
    copia.updateMatrixWorld(true);
    recorrido.push({ tiempo, puntas: puntas.map((punta) => punta.getWorldPosition(new THREE.Vector3())) });
  }
  mixer.stopAllAction();
  mixer.uncacheRoot(copia);
  const velocidades = [];
  puntas.forEach((_, k) => {
    const suelo = Math.min(...recorrido.map((paso) => paso.puntas[k].y)) + 0.02;
    for (let i = 1; i < recorrido.length; i++) {
      const a = recorrido[i - 1];
      const b = recorrido[i];
      if (a.puntas[k].y < suelo && b.puntas[k].y < suelo)
        velocidades.push((a.puntas[k].z - b.puntas[k].z) / (b.tiempo - a.tiempo));
    }
  });
  if (!velocidades.length) return null;
  velocidades.sort((a, b) => a - b);
  const velocidad = velocidades[Math.floor(velocidades.length / 2)];
  return velocidad > 0.5 ? velocidad : null;
}

export function clipPropio(gltf, original, nombre) {
  if (!propias.has(gltf)) propias.set(gltf, {});
  const guardados = propias.get(gltf);
  if (original in guardados) return guardados[original];
  const fuente = gltf.animations?.find((clip) => clip.name === original);
  const clip = fuente ? limpiarCarrera(fuente, nombre) : null;
  const velocidad = clip ? velocidadDeCarrera(gltf.scene, clip) : null;
  guardados[original] = clip && velocidad ? { clip, velocidad } : null;
  return guardados[original];
}

function pasosDe(animaciones, sexo, tamano) {
  const pasos = {};
  for (const [nombre, datos] of Object.entries(animaciones[sexo] ?? {})) {
    const velocidad = VELOCIDAD_NATURAL[datos.fuente ?? sexo]?.[nombre];
    if (velocidad) pasos[nombre] = (velocidad * tamano * datos.duracion) / datos.cadera;
  }
  return pasos;
}

export function crearPersonaje(gltf, animaciones, opciones = {}) {
  const { modelo = 'valentina', tintes = {}, altura = 1.65, marchas = 'caminar', jugador = false } = opciones;
  const sexo = sexoDelModelo(modelo);
  const preparado = prepararModelo(gltf);
  const escena = clonarConEsqueleto(gltf.scene);
  const materiales = materialesDe(jugador);
  const proporcion = altura / preparado.alto;
  const esfera = new THREE.Sphere(new THREE.Vector3(0, preparado.alto / 2, 0), preparado.alto * 0.8);
  let malla = null;
  let mallaCara = null;
  escena.traverse((objeto) => {
    if (!objeto.isSkinnedMesh) return;
    objeto.geometry = colorear(objeto.geometry, preparado.partes, tintes);
    objeto.material = materiales;
    objeto.castShadow = jugador;
    objeto.receiveShadow = true;
    objeto.frustumCulled = !jugador;
    if (!jugador) objeto.boundingSphere = esfera.clone();
    if (objeto.morphTargetDictionary?.parpadeo !== undefined) mallaCara = objeto;
    else malla ??= objeto;
  });
  escena.scale.setScalar(proporcion);
  const grupo = new THREE.Group();
  grupo.name = `Personaje_${modelo}`;
  grupo.add(escena);
  const { referencia, clips } = animacionesDelModelo(gltf, animaciones, sexo);
  const carrera = marchas === 'jugador' ? clipPropio(gltf, CARRERA_PROPIA, 'correr') : null;
  const caminata =
    marchas === 'jugador' && sexo === 'm' ? clipPropio(gltf, CAMINATA_PROPIA, 'caminarRapido') : null;
  const usados = { ...clips };
  if (carrera) {
    usados.correr = carrera.clip;
    delete usados.correrRapido;
  }
  if (caminata) usados.caminarRapido = caminata.clip;
  const mixer = new THREE.AnimationMixer(escena);
  const acciones = {};
  for (const [nombre, clip] of Object.entries(usados)) {
    const accion = mixer.clipAction(clip);
    accion.setEffectiveWeight(0);
    accion.play();
    acciones[nombre] = accion;
  }
  const pasos = pasosDe(animaciones, sexo, proporcion * referencia.cadera);
  if (carrera) pasos.correr = carrera.velocidad * carrera.clip.duration * proporcion;
  if (caminata) pasos.caminarRapido = caminata.velocidad * caminata.clip.duration * proporcion;
  for (const nombre of CON_PASO) {
    if (acciones[nombre]) acciones[nombre].timeScale = 0;
  }
  const cadera = Object.values(animaciones[sexo] ?? {})[0]?.cadera ?? referencia.cadera;
  const huesos = huesosDe(escena);
  return {
    modelo,
    sexo,
    grupo,
    escena,
    malla,
    mallaCara,
    material: materiales[0],
    materiales: jugador ? materiales : [],
    mixer,
    acciones,
    marchas: marchasDe(marchas, acciones),
    escala: (proporcion * referencia.cadera) / cadera,
    pasos,
    huesos: {
      cabeza: huesos[HUESOS.head],
      cuello: huesos[HUESOS.neck],
      cabezaReal: huesos[HUESOS.head],
      manoD: huesos[HUESOS.rightHand],
      manoI: huesos[HUESOS.leftHand],
      brazoD: huesos[HUESOS.rightUpperArm],
      brazoI: huesos[HUESOS.leftUpperArm],
      antebrazoD: huesos[HUESOS.rightLowerArm],
      antebrazoI: huesos[HUESOS.leftLowerArm],
      ojoD: escena.getObjectByName('Ojo_R'),
      ojoI: escena.getObjectByName('Ojo_L'),
    },
    alzarManos: 0,
    abrirBrazos: ABRIR_BRAZOS[sexo],
    altura,
    pesos: {},
    fase: 0,
    iniciado: false,
    saludando: false,
    variacion: 6,
    mirando: 0,
    formas: mallaCara ? { malla: mallaCara, indices: mallaCara.morphTargetDictionary } : null,
    estadoCara: crearEstadoCara(),
  };
}

export function crearEstadoCara(reloj = Math.random() * 10) {
  return {
    reloj,
    proximoParpadeo: reloj + 1 + Math.random() * 3,
    parpadeo: -1,
    proximaBoca: 0,
    boca: VISEMAS[0],
    apertura: 0,
  };
}

export function metasDeLaCara(estado, opciones = {}, dt = 0) {
  const { hablando = false, alegria = 0.35, expresion = null, reducir = false } = opciones;
  estado.reloj += dt;
  const metas = {};
  if (EXPRESIONES.includes(expresion)) metas[expresion] = 1;
  else metas.sonrisa = THREE.MathUtils.clamp((alegria - 0.3) * 1.3, 0, 1);
  if (hablando && !reducir) {
    if (estado.reloj > estado.proximaBoca) {
      estado.boca = VISEMAS[Math.floor(Math.random() * VISEMAS.length)];
      estado.apertura = 0.5 + Math.random() * 0.5;
      estado.proximaBoca = estado.reloj + 0.08 + Math.random() * 0.1;
    }
    metas[estado.boca] = estado.apertura;
  }
  metas.parpadeo = 0;
  if (!reducir) {
    if (estado.parpadeo < 0 && estado.reloj > estado.proximoParpadeo) estado.parpadeo = 0;
    if (estado.parpadeo >= 0) {
      estado.parpadeo += dt;
      metas.parpadeo = Math.sin(Math.min(1, estado.parpadeo / PARPADEO) * Math.PI);
      if (estado.parpadeo > PARPADEO) {
        estado.parpadeo = -1;
        estado.proximoParpadeo = estado.reloj + 2 + Math.random() * 3;
      }
    }
  }
  return metas;
}

export function animarCara(personaje, opciones = {}, dt = 0) {
  const formas = personaje.formas;
  if (!formas) return false;
  const metas = metasDeLaCara(personaje.estadoCara, opciones, dt);
  const influencias = formas.malla.morphTargetInfluences;
  const k = opciones.reducir ? 1 : Math.min(1, dt * 14);
  for (const [nombre, indice] of Object.entries(formas.indices)) {
    const meta = metas[nombre] ?? 0;
    influencias[indice] =
      nombre === 'parpadeo' ? meta : influencias[indice] + (meta - influencias[indice]) * k;
  }
  return true;
}
