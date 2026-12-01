import * as THREE from 'three';
import { buscarRuta, consultar } from './ocupacion.js';
import { ENTRADA, ESTUDIO, GRADAS, PERSONAJES, PROFESORES, SENTADOS } from './conversaciones.js';
import { crearHumano, posarHumano } from './humano.js';
import { animarPersonaje, girarHueso, ponerGafas } from './personajes.js';
import { HUESOS, animarCara, crearPersonaje } from './elenco.js';
import { crearAudifono, crearBaston, crearMuletas, crearSillaDeRuedas, rodarSilla } from './ayudas.js';
import { MERIENDAS } from './meriendas.js';
import { crearAzar } from './vegetacion.js';
import { SILLAS_OCUPADAS } from './sillasOcupadas.js';

const ASIENTO_BANCA = 0.47;
const ASIENTO_SILLA = 0.5;
const ASIENTO_DEL_CLIP = 0.48;
const ASIENTO_GRADA = 0.3;
const MARGEN_GRADA = THREE.MathUtils.degToRad(3);
const LUGARES_GRADA = [
  { grada: 0, fraccion: -0.4 },
  { grada: 0, fraccion: 0.35 },
  { grada: 1, fraccion: -0.1 },
  { grada: 1, fraccion: 0.65 },
  { grada: 2, fraccion: -0.65 },
  { grada: 2, fraccion: 0.15 },
];
const PIERNAS = [
  [HUESOS.leftUpperLeg, HUESOS.leftLowerLeg, HUESOS.leftFoot],
  [HUESOS.rightUpperLeg, HUESOS.rightLowerLeg, HUESOS.rightFoot],
];
const GRADA = /^Anfiteatro_Grada_\d+$/;
const vertice = new THREE.Vector3();
const lateral = new THREE.Vector3();
const qGrupo = new THREE.Quaternion();
const ZANCADA = 1.3;
const SALUDO = 2.6;
const VISIBLE = 75;
const LETRERO = 14;
const CARA_VISIBLE = 30;
const PISADA = 0.2;
const rayo = new THREE.Ray(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
const direccion = new THREE.Vector3();
const hastaJugador = new THREE.Vector3();
const mano = new THREE.Vector3();
const CARRIL = 0.35;
const meta = new THREE.Vector3();
const inicioDelTramo = new THREE.Vector3();
const sentidoDelTramo = new THREE.Vector3();
const haciaOtra = new THREE.Vector3();
const empuje = new THREE.Vector3();
const suavizar = (ritmo, dt) => 1 - Math.exp(-ritmo * dt);
const envolver = (angulo) => Math.atan2(Math.sin(angulo), Math.cos(angulo));

export function tramoValido(rejilla, a, b) {
  const pasos = Math.max(1, Math.ceil(a.distanceTo(b)));
  let fuera = 0;
  for (let i = 0; i <= pasos; i++) {
    const t = i / pasos;
    const { camino, edificio } = consultar(rejilla, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t);
    if (edificio < 0.5 && t < 0.85) return false;
    if (camino > 1.2) fuera++;
  }
  return fuera / (pasos + 1) <= 0.15;
}

function anilloDeLaPlaza(rejilla) {
  for (let radio = 16; radio <= 30; radio += 0.5) {
    const puntos = [];
    for (let i = 0; i < 16; i++) {
      const angulo = (i / 16) * Math.PI * 2;
      puntos.push(new THREE.Vector3(Math.sin(angulo) * radio, 0, Math.cos(angulo) * radio));
    }
    const valido = puntos.every((punto, i) => tramoValido(rejilla, punto, puntos[(i + 1) % puntos.length]));
    if (valido) return [...puntos, puntos[0].clone()];
  }
  return null;
}

function holgurasDeLaRuta(rejilla, puntos) {
  return puntos.slice(1).map((hasta, i) => {
    const desde = puntos[i];
    const pasos = Math.max(1, Math.ceil(desde.distanceTo(hasta) / 0.5));
    let minima = Infinity;
    for (let s = 0; s <= pasos; s++) {
      const t = s / pasos;
      const x = desde.x + (hasta.x - desde.x) * t;
      const z = desde.z + (hasta.z - desde.z) * t;
      minima = Math.min(minima, consultar(rejilla, x, z).bloqueo);
    }
    return minima;
  });
}

export function crearRutas(puntos, rejilla) {
  const rutas = [];
  const anillo = anilloDeLaPlaza(rejilla);
  if (anillo) rutas.push({ puntos: anillo, vuelta: true });
  const puertas = Object.entries(puntos)
    .filter(([nombre]) => /^INT_\w+_Puerta$/.test(nombre))
    .map(([, punto]) => punto);
  const entrada = puntos.SPAWN_Jugador;
  const pares = puertas.map((puerta) => [entrada ?? new THREE.Vector3(), puerta]);
  for (let i = 0; i < puertas.length; i++) pares.push([puertas[i], puertas[(i + 1) % puertas.length]]);
  for (const [desde, hasta] of pares) {
    if (!desde || !hasta || desde === hasta) continue;
    const ruta = buscarRuta(rejilla, desde, hasta);
    if (ruta && ruta.length > 1) rutas.push({ puntos: ruta, vuelta: false });
  }
  for (const ruta of rutas) ruta.holguras = holgurasDeLaRuta(rejilla, ruta.puntos);
  return rutas;
}

function prepararPersona(datos, id, azar, recursos) {
  const grupo = new THREE.Group();
  grupo.name = `Persona_${datos.nombre}`;
  let personaje = null;
  let humano = null;
  const modelo = recursos?.modelos?.[datos.aspecto.modelo];
  if (modelo) {
    personaje = crearPersonaje(modelo, recursos.animaciones, {
      ...datos.aspecto,
      altura: datos.perfil.altura,
    });
    personaje.fase = azar();
    if (datos.perfil.gafas === 'oscuras') ponerGafas(personaje, { oscuras: true, adelante: 0.012 });
  } else {
    humano = crearHumano(datos.perfil);
    grupo.add(humano.grupo);
  }
  return {
    id,
    datos,
    humano,
    personaje,
    grupo,
    altura: personaje ? personaje.altura : humano.escala * 1.65,
    rapidez: 0,
    tipo: 'camina',
    fase: azar() * Math.PI * 2,
    tiempo: azar() * 10,
    andar: 0,
    mirar: 0,
    saludo: 0,
    hablar: 0,
    temporizadorSaludo: 0,
    ultimoSaludo: -100,
    espera: azar() * 2,
    conversando: false,
  };
}

function sentarEnSilla(persona) {
  const silla = crearSillaDeRuedas();
  persona.grupo.add(silla.grupo);
  persona.silla = silla;
  const cuerpo = persona.personaje?.grupo ?? persona.humano.grupo;
  cuerpo.position.z = -0.08;
  if (persona.personaje) cuerpo.position.y = silla.asiento - ASIENTO_DEL_CLIP * persona.personaje.escala;
}

function darBaston(persona) {
  const baston = crearBaston();
  if (!persona.personaje) {
    baston.grupo.position.set(0, -0.04, 0.04);
    baston.grupo.rotation.x = -0.12;
    persona.humano.huesos.manoD.add(baston.grupo);
    return;
  }
  baston.grupo.rotation.order = 'YXZ';
  persona.grupo.add(baston.grupo);
  persona.baston = { pivote: baston.grupo, largo: baston.largo };
}

function dejarMuletas(persona) {
  const muletas = crearMuletas();
  muletas.grupo.position.set(0.52, 0, -0.04);
  muletas.grupo.rotation.set(-0.3, 0, 0.1);
  persona.grupo.add(muletas.grupo);
}

function darAudifono(persona) {
  const personaje = persona.personaje;
  if (!personaje) return;
  const { cabezaReal, cabeza, ojoD, ojoI } = personaje.huesos;
  const ancla = cabezaReal ?? cabeza;
  if (!ancla || !ojoD || !ojoI) return;
  personaje.grupo.updateMatrixWorld(true);
  const derecho = ojoD.getWorldPosition(new THREE.Vector3());
  const izquierdo = ojoI.getWorldPosition(new THREE.Vector3());
  const separacion = derecho.distanceTo(izquierdo);
  const oreja = derecho
    .clone()
    .add(izquierdo)
    .multiplyScalar(0.5)
    .addScaledVector(derecho.clone().sub(izquierdo).normalize(), separacion * 1.45);
  oreja.y -= separacion * 0.1;
  oreja.z -= separacion * 1.1;
  const audifono = crearAudifono();
  ancla.matrixWorld
    .clone()
    .invert()
    .multiply(new THREE.Matrix4().makeTranslation(oreja.x, oreja.y, oreja.z))
    .decompose(audifono.position, audifono.quaternion, audifono.scale);
  ancla.add(audifono);
}

function moverBaston(persona) {
  const { pivote, largo } = persona.baston;
  persona.personaje.huesos.manoD.getWorldPosition(mano);
  persona.grupo.worldToLocal(mano);
  pivote.position.copy(mano);
  const inclinacion = Math.acos(THREE.MathUtils.clamp(mano.y / largo, 0.2, 1));
  pivote.rotation.set(
    -inclinacion,
    0,
    Math.sin(persona.personaje.fase * Math.PI * 2) * 0.3 * persona.rapidez,
  );
}

function lugarDeProfesor(lugar, indice, puntos) {
  if (lugar === 'plaza') {
    const entrada = puntos.SPAWN_Jugador ?? new THREE.Vector3(0, 0, 24);
    const angulo = Math.atan2(entrada.x, entrada.z) + (indice % 2 ? 0.2 : -0.2);
    const x = Math.sin(angulo) * 17;
    const z = Math.cos(angulo) * 17;
    return { x, y: 0, z, giro: Math.atan2(entrada.x - x, entrada.z - z) };
  }
  const puerta = puntos[`INT_${lugar}_Puerta`];
  if (!puerta) return null;
  const hacia = new THREE.Vector3(-puerta.x, 0, -puerta.z).normalize();
  const lado = (indice % 2 ? 1.6 : -1.6) * (indice > 1 ? 2 : 1);
  return {
    x: puerta.x + hacia.x * 3.2 + hacia.z * lado,
    y: puerta.y,
    z: puerta.z + hacia.z * 3.2 - hacia.x * lado,
    giro: Math.atan2(hacia.x, hacia.z),
  };
}

function colocar(persona, lugar) {
  persona.grupo.position.set(lugar.x, lugar.y ?? 0, lugar.z);
  persona.grupo.rotation.y = lugar.giro;
  persona.giroBase = lugar.giro;
}

function medirGrada(objeto, centro) {
  const caja = new THREE.Box3().setFromObject(objeto);
  if (caja.isEmpty()) return null;
  const puntos = [];
  const suma = new THREE.Vector2();
  objeto.traverse((hijo) => {
    const posiciones = hijo.isMesh ? hijo.geometry.getAttribute('position') : null;
    if (!posiciones) return;
    hijo.updateWorldMatrix(true, false);
    for (let i = 0; i < posiciones.count; i++) {
      vertice.fromBufferAttribute(posiciones, i).applyMatrix4(hijo.matrixWorld);
      if (vertice.y < caja.max.y - 0.02) continue;
      const radio = Math.hypot(vertice.x - centro.x, vertice.z - centro.z);
      if (radio < 1e-3) continue;
      const punto = { radio, angulo: Math.atan2(vertice.z - centro.z, vertice.x - centro.x) };
      puntos.push(punto);
      suma.x += Math.cos(punto.angulo);
      suma.y += Math.sin(punto.angulo);
    }
  });
  if (!puntos.length) return null;
  const angulo = Math.atan2(suma.y, suma.x);
  const grada = {
    altura: caja.max.y,
    piso: caja.min.y,
    interior: Infinity,
    exterior: 0,
    angulo,
    abertura: 0,
    centro: { x: centro.x, z: centro.z },
  };
  for (const punto of puntos) {
    grada.interior = Math.min(grada.interior, punto.radio);
    grada.exterior = Math.max(grada.exterior, punto.radio);
    grada.abertura = Math.max(grada.abertura, Math.abs(envolver(punto.angulo - angulo)));
  }
  return grada;
}

export function gradasDelCampus(escenario) {
  if (!escenario) return [];
  const plaza = escenario.getObjectByName('Plaza_Piso');
  const centro = plaza
    ? new THREE.Box3().setFromObject(plaza).getCenter(new THREE.Vector3())
    : new THREE.Vector3();
  const gradas = [];
  escenario.traverse((objeto) => {
    if (!GRADA.test(objeto.name)) return;
    const grada = medirGrada(objeto, centro);
    if (grada) gradas.push(grada);
  });
  gradas.sort((a, b) => a.interior - b.interior);
  gradas.forEach((grada, i) => {
    if (i) grada.piso = gradas[i - 1].altura;
  });
  return gradas;
}

export function lugarEnGrada(grada, fraccion) {
  const angulo = grada.angulo + fraccion * Math.max(0, grada.abertura - MARGEN_GRADA);
  const radio = grada.interior + ASIENTO_GRADA;
  const x = grada.centro.x + Math.cos(angulo) * radio;
  const z = grada.centro.z + Math.sin(angulo) * radio;
  return { x, y: grada.piso, z, giro: Math.atan2(grada.centro.x - x, grada.centro.z - z) };
}

function posarSentado(personaje) {
  animarPersonaje(personaje, { sentado: 1, reducir: true }, 0);
  personaje.grupo.updateMatrixWorld(true);
}

function subidaAlGirar(vector, angulo) {
  return vector.y * Math.cos(angulo) + vector.z * Math.sin(angulo) - vector.y;
}

function anguloParaSubir(subida, meta, maximo) {
  let bajo = 0;
  let alto = maximo;
  for (let i = 0; i < 32; i++) {
    const medio = (bajo + alto) / 2;
    if (subida(medio) < meta) bajo = medio;
    else alto = medio;
  }
  return (bajo + alto) / 2;
}

function doblarPiernas(persona, restaurar) {
  if (restaurar) {
    for (const [hueso, copia] of persona.piernas) hueso.quaternion.copy(copia);
    return;
  }
  persona.personaje.grupo.getWorldQuaternion(qGrupo);
  lateral.set(1, 0, 0).applyQuaternion(qGrupo);
  for (const [hueso, copia, angulo] of persona.piernas) {
    copia.copy(hueso.quaternion);
    girarHueso(hueso, angulo, lateral);
  }
}

function estirarPiernas(persona, subida) {
  const personaje = persona.personaje;
  const local = (hueso) => personaje.grupo.worldToLocal(hueso.getWorldPosition(new THREE.Vector3()));
  const huesos = [];
  for (const nombres of PIERNAS) {
    const [muslo, pantorrilla, pie] = nombres.map((nombre) => personaje.escena.getObjectByName(nombre));
    if (!muslo || !pantorrilla || !pie) return;
    const cadera = local(muslo);
    const rodilla = local(pantorrilla);
    const femur = rodilla.clone().sub(cadera);
    const tibia = local(pie).sub(rodilla);
    const porElMuslo = (a) => subidaAlGirar(femur, a) + subidaAlGirar(tibia, a);
    const anguloMuslo = anguloParaSubir(porElMuslo, subida * 0.35, 0.5);
    const anguloPantorrilla = anguloParaSubir(
      (a) => subidaAlGirar(femur, anguloMuslo) + subidaAlGirar(tibia, anguloMuslo + a),
      subida,
      1.3,
    );
    huesos.push(
      [muslo, muslo.quaternion.clone(), -anguloMuslo],
      [pantorrilla, pantorrilla.quaternion.clone(), -anguloPantorrilla],
      [pie, pie.quaternion.clone(), anguloMuslo + anguloPantorrilla],
    );
  }
  persona.piernas = huesos;
  doblarPiernas(persona, false);
}

function sentarEnGrada(persona, grada, lugar) {
  persona.tipo = 'sentada';
  colocar(persona, lugar);
  persona.obstaculo = null;
  persona.asiento = grada.altura - grada.piso;
  const personaje = persona.personaje;
  if (!personaje) return;
  const desnivel = persona.asiento - ASIENTO_DEL_CLIP * personaje.escala;
  personaje.grupo.position.y = desnivel;
  posarSentado(personaje);
  if (desnivel < -0.01) estirarPiernas(persona, -desnivel);
}

function ponerEnMano(persona, objeto, mano) {
  const personaje = persona.personaje;
  if (!personaje) {
    const hueso = persona.humano?.huesos[mano];
    if (!hueso) return;
    objeto.position.set(0, -0.03, 0.04);
    hueso.add(objeto);
    return;
  }
  const hueso = personaje.huesos[mano];
  if (!hueso) return;
  posarSentado(personaje);
  const agarre = hueso.getWorldPosition(new THREE.Vector3());
  const dedos = hueso.children.find((hijo) => hijo.isBone);
  if (dedos) agarre.lerp(dedos.getWorldPosition(new THREE.Vector3()), 0.6);
  agarre.y += 0.015;
  hueso.matrixWorld
    .clone()
    .invert()
    .multiply(new THREE.Matrix4().makeTranslation(agarre.x, agarre.y, agarre.z))
    .decompose(objeto.position, objeto.quaternion, objeto.scale);
  hueso.add(objeto);
}

function dejarEnGrada(persona, objeto, lado) {
  objeto.position.set(lado * 0.55, persona.asiento, -0.1);
  objeto.rotation.y = lado > 0 ? 0.35 : -Math.PI / 2 - 0.3;
  persona.grupo.add(objeto);
}

function darMerienda(persona, tipo) {
  const merienda = MERIENDAS[tipo];
  if (!merienda) return;
  const objeto = merienda.crear();
  if (merienda.mano) ponerEnMano(persona, objeto, merienda.mano);
  else dejarEnGrada(persona, objeto, merienda.lado);
}

export function crearPersonas({
  extras = {},
  rutas,
  bancas,
  cantidad,
  puntos = null,
  estudio = null,
  gradas = null,
  semilla = 21,
}) {
  const azar = crearAzar(semilla);
  const lista = [];
  const caminantes = rutas.length ? PERSONAJES.slice(0, cantidad) : [];
  caminantes.forEach((datos, i) => {
    const persona = prepararPersona(datos, i, azar, extras.personajes);
    const ruta = rutas[i % rutas.length];
    persona.tipo = datos.tipo === 'silla' ? 'silla' : 'camina';
    persona.ruta = ruta;
    persona.tramo = Math.floor(azar() * (ruta.puntos.length - 1));
    persona.sentido = 1;
    persona.velocidad = persona.tipo === 'silla' ? 0.9 : 1.05 + azar() * 0.3;
    persona.atasco = 0;
    persona.libre = 0;
    persona.grupo.position.lerpVectors(ruta.puntos[persona.tramo], ruta.puntos[persona.tramo + 1], azar());
    persona.obstaculo = { x: 0, y: 0, z: 0, radio: persona.tipo === 'silla' ? 0.5 : 0.3 };
    if (persona.tipo === 'silla') sentarEnSilla(persona);
    if (datos.tipo === 'baston') darBaston(persona);
    if (datos.tipo === 'audifono') darAudifono(persona);
    lista.push(persona);
  });
  const sentar = (persona, banca) => {
    persona.tipo = 'sentada';
    colocar(persona, { x: banca.x, z: banca.z, giro: banca.giro });
    persona.grupo.translateZ(0.06);
    persona.obstaculo = null;
  };
  const comunes = bancas
    .filter((banca) => !banca.entrada)
    .sort((a, b) => a.x * a.x + a.z * a.z - (b.x * b.x + b.z * b.z));
  SENTADOS.slice(0, comunes.length).forEach((datos, i) => {
    const persona = prepararPersona(datos, PERSONAJES.length + i, azar, extras.personajes);
    sentar(persona, comunes[i]);
    if (datos.tipo === 'muletas') dejarMuletas(persona);
    lista.push(persona);
  });
  if (puntos) {
    const porLugar = {};
    PROFESORES.forEach((datos, i) => {
      const indice = (porLugar[datos.lugar] = (porLugar[datos.lugar] ?? -1) + 1);
      const lugar = lugarDeProfesor(datos.lugar, indice, puntos);
      if (!lugar) return;
      const persona = prepararPersona(
        datos,
        PERSONAJES.length + SENTADOS.length + i,
        azar,
        extras.personajes,
      );
      persona.tipo = 'fija';
      colocar(persona, lugar);
      persona.obstaculo = { x: lugar.x, y: lugar.y, z: lugar.z, radio: 0.35 };
      lista.push(persona);
    });
    const deEntrada = bancas.filter((banca) => banca.entrada);
    const entrada = puntos.SPAWN_Jugador ?? new THREE.Vector3(0, 0, 24);
    let asiento = 0;
    ENTRADA.forEach((datos, i) => {
      const id = PERSONAJES.length + SENTADOS.length + PROFESORES.length + i;
      if (datos.tipo === 'sentada') {
        const banca = deEntrada[asiento++];
        if (!banca) return;
        const persona = prepararPersona(datos, id, azar, extras.personajes);
        sentar(persona, banca);
        lista.push(persona);
        return;
      }
      const persona = prepararPersona(datos, id, azar, extras.personajes);
      persona.tipo = 'fija';
      const lugar = { x: entrada.x + 2.4, y: entrada.y, z: entrada.z - 3.5 };
      colocar(persona, { ...lugar, giro: Math.atan2(entrada.x - lugar.x, entrada.z - lugar.z) });
      persona.obstaculo = { ...lugar, radio: 0.35 };
      lista.push(persona);
    });
  }
  if (estudio) {
    const base = PERSONAJES.length + SENTADOS.length + PROFESORES.length + ENTRADA.length;
    let sentados = 0;
    ESTUDIO.forEach((datos, i) => {
      const persona = prepararPersona(datos, base + i, azar, extras.personajes);
      if (datos.tipo === 'sentada') {
        const silla = estudio.sillas[SILLAS_OCUPADAS[sentados++ % SILLAS_OCUPADAS.length]];
        persona.tipo = 'sentada';
        colocar(persona, silla);
        persona.grupo.translateZ(0.03);
        persona.obstaculo = null;
      } else {
        const mesa = estudio.mesas[1];
        const lugar = { x: mesa.x + estudio.lado.x * 1.35, y: 0, z: mesa.z + estudio.lado.z * 1.35 };
        persona.tipo = 'fija';
        colocar(persona, { ...lugar, giro: Math.atan2(mesa.x - lugar.x, mesa.z - lugar.z) });
        persona.obstaculo = { ...lugar, radio: 0.35 };
      }
      lista.push(persona);
    });
  }
  if (gradas?.length) {
    const base = PERSONAJES.length + SENTADOS.length + PROFESORES.length + ENTRADA.length + ESTUDIO.length;
    GRADAS.forEach((datos, i) => {
      const lugar = LUGARES_GRADA[i % LUGARES_GRADA.length];
      const grada = gradas[lugar.grada % gradas.length];
      const persona = prepararPersona(datos, base + i, azar, extras.personajes);
      sentarEnGrada(persona, grada, lugarEnGrada(grada, lugar.fraccion));
      darMerienda(persona, datos.lleva);
      lista.push(persona);
    });
  }
  moverPersonas(lista, new THREE.Vector3(1e4, 0, 1e4), null, 0, true, null);
  return lista;
}

function alturaDelSuelo(bvh, x, y, z, rumbo = null) {
  if (!bvh) return y;
  let altura = -Infinity;
  for (const lado of rumbo ? [-1, 0, 1] : [0]) {
    const dx = rumbo ? -rumbo.z * PISADA * lado : 0;
    const dz = rumbo ? rumbo.x * PISADA * lado : 0;
    rayo.origin.set(x + dx, y + 1.2, z + dz);
    const impacto = bvh.raycastFirst(rayo, THREE.DoubleSide, 0, 4);
    if (impacto) altura = Math.max(altura, impacto.point.y);
  }
  return altura === -Infinity ? y : altura;
}

function girarHacia(grupo, objetivo, dt) {
  grupo.rotation.y += envolver(objetivo - grupo.rotation.y) * suavizar(8, dt);
}

function metaDelTramo(persona) {
  const { puntos, holguras } = persona.ruta;
  const adelante = persona.sentido > 0;
  const destino = puntos[adelante ? persona.tramo + 1 : persona.tramo];
  inicioDelTramo.copy(puntos[adelante ? persona.tramo : persona.tramo + 1]);
  sentidoDelTramo.subVectors(destino, inicioDelTramo).setY(0).normalize();
  const holgura = holguras?.[persona.tramo] ?? Infinity;
  const carril = Math.max(0, Math.min(CARRIL + (persona.id % 4) * 0.12, holgura - 0.6));
  meta.set(destino.x - sentidoDelTramo.z * carril, destino.y, destino.z + sentidoDelTramo.x * carril);
  return holgura;
}

function abrirPaso(persona, lista, rumbo) {
  const posicion = persona.grupo.position;
  const propio = persona.obstaculo?.radio ?? 0.3;
  let ritmo = 1;
  empuje.set(0, 0, 0);
  for (const otra of lista ?? []) {
    if (otra === persona || !otra.obstaculo) continue;
    const suya = otra.grupo.position;
    if (Math.abs(suya.y - posicion.y) > 1.5) continue;
    haciaOtra.set(suya.x - posicion.x, 0, suya.z - posicion.z);
    const distancia = haciaOtra.length();
    const espacio = propio + otra.obstaculo.radio + 0.15;
    if (distancia < 1e-4 || distancia > espacio + 0.8) continue;
    const delante = haciaOtra.dot(rumbo);
    const lado = haciaOtra.z * rumbo.x - haciaOtra.x * rumbo.z;
    if (delante > 0 && delante < espacio + 0.55 && Math.abs(lado) < espacio) {
      const giro = otra.grupo.rotation.y;
      const acompana = otra.rapidez > 0.3 && Math.sin(giro) * rumbo.x + Math.cos(giro) * rumbo.z > 0.5;
      if (acompana) {
        ritmo = Math.min(ritmo, THREE.MathUtils.clamp((delante - espacio) / 0.55, 0, 1));
      } else {
        const hacia = lado > 0.15 ? -1 : 1;
        empuje.x -= rumbo.z * hacia * 0.8;
        empuje.z += rumbo.x * hacia * 0.8;
        ritmo = Math.min(
          ritmo,
          0.5 * THREE.MathUtils.clamp((delante - espacio * 0.6) / (espacio * 0.4), 0, 1),
        );
      }
    }
    if (distancia < espacio)
      empuje.addScaledVector(haciaOtra, (-1.5 * (espacio - distancia)) / (espacio * distancia));
  }
  if (empuje.lengthSq() > 1.44) empuje.setLength(1.2);
  return ritmo;
}

function lateralDelTramo(posicion) {
  return (
    (posicion.z - inicioDelTramo.z) * sentidoDelTramo.x - (posicion.x - inicioDelTramo.x) * sentidoDelTramo.z
  );
}

function apartar(posicion, dt, holgura) {
  if (empuje.lengthSq() === 0) return;
  const antes = lateralDelTramo(posicion);
  posicion.addScaledVector(empuje, dt);
  const despues = lateralDelTramo(posicion);
  const exceso = Math.abs(despues) - Math.max(holgura - 0.6, 0.15, Math.abs(antes));
  if (exceso <= 0) return;
  const signo = Math.sign(despues);
  posicion.x += sentidoDelTramo.z * signo * exceso;
  posicion.z -= sentidoDelTramo.x * signo * exceso;
}

function avanzar(persona, jugador, bvh, dt, lista) {
  const { puntos, vuelta } = persona.ruta;
  const posicion = persona.grupo.position;
  let moverse = !persona.conversando;
  if (moverse && persona.temporizadorSaludo > 0 && persona.personaje) moverse = false;
  if (moverse && persona.espera > 0) {
    persona.espera -= dt;
    moverse = false;
  }
  const holgura = metaDelTramo(persona);
  direccion.subVectors(meta, posicion).setY(0);
  const distancia = direccion.length();
  direccion.divideScalar(distancia || 1);
  const libre = persona.libre > 0;
  if (libre) {
    persona.libre -= dt;
    empuje.set(0, 0, 0);
  }
  const ritmo = moverse ? (libre ? 1 : abrirPaso(persona, lista, direccion)) : 0;
  persona.atasco = moverse && ritmo < 0.15 ? persona.atasco + dt : 0;
  if (persona.atasco > 2.5) {
    persona.atasco = 0;
    persona.libre = 1.5;
  }
  if (moverse && (distancia < 0.25 || (distancia < 2 && ritmo < 0.6))) {
    persona.tramo += persona.sentido;
    if (vuelta && persona.tramo >= puntos.length - 1) persona.tramo = 0;
    if (!vuelta && (persona.tramo >= puntos.length - 1 || persona.tramo < 0)) {
      persona.sentido *= -1;
      persona.tramo = Math.min(Math.max(persona.tramo, 0), puntos.length - 2);
      persona.espera = 1 + Math.random() * 2.5;
    }
    moverse = false;
  }
  if (moverse) {
    hastaJugador.subVectors(jugador, posicion).setY(0);
    if (hastaJugador.length() < 1.4 && hastaJugador.normalize().dot(direccion) > 0.3) moverse = false;
  }
  const rapidez = moverse ? persona.velocidad * ritmo : 0;
  if (moverse) {
    const paso = Math.min(distancia, rapidez * dt);
    posicion.addScaledVector(direccion, paso);
    apartar(posicion, dt, holgura);
    if (persona.silla) rodarSilla(persona.silla, paso);
    posicion.y = alturaDelSuelo(bvh, posicion.x, posicion.y, posicion.z, direccion);
    persona.fase += (paso / ZANCADA) * Math.PI * 2;
    girarHacia(persona.grupo, Math.atan2(direccion.x, direccion.z), dt);
  }
  persona.andar += (Math.min(1, rapidez / ZANCADA) - persona.andar) * suavizar(6, dt);
  persona.rapidez += (rapidez - persona.rapidez) * suavizar(6, dt);
}

function atender(persona, jugador, dt) {
  hastaJugador.subVectors(jugador, persona.grupo.position).setY(0);
  const distancia = hastaJugador.length();
  const hacia = Math.atan2(hastaJugador.x, hastaJugador.z);
  if (persona.conversando && persona.tipo !== 'sentada') girarHacia(persona.grupo, hacia, dt);
  else if (persona.tipo === 'fija')
    girarHacia(persona.grupo, distancia < 5 ? hacia : persona.giroBase, dt * 0.6);
  const angulo = envolver(hacia - persona.grupo.rotation.y);
  const visible = distancia < 4.5 && Math.abs(angulo) < 1.9;
  const mirar = visible ? THREE.MathUtils.clamp(angulo, -1.1, 1.1) : 0;
  persona.mirar += (mirar - persona.mirar) * suavizar(4, dt);
  const puedeSaludar = !persona.conversando && persona.tiempo - persona.ultimoSaludo > 25;
  if (puedeSaludar && distancia < 3.2 && Math.abs(angulo) < 1.2) {
    persona.ultimoSaludo = persona.tiempo;
    persona.temporizadorSaludo = persona.personaje ? SALUDO : 1.8;
  }
  persona.temporizadorSaludo -= dt;
  const saludo = persona.temporizadorSaludo > 0 && !persona.conversando ? 1 : 0;
  persona.saludo += (saludo - persona.saludo) * suavizar(6, dt);
  persona.hablar += (Number(persona.conversando) - persona.hablar) * suavizar(5, dt);
}

export function expresionDelSaludo(persona) {
  if (persona.conversando || persona.temporizadorSaludo <= 0) return null;
  return persona.temporizadorSaludo > SALUDO - 0.45 ? 'sorpresa' : 'sonrisa';
}

export function moverPersonas(lista, jugador, bvh, dt, reducirMovimiento, conversando) {
  for (const persona of lista) {
    persona.conversando = persona.id === conversando;
    const distancia = Math.hypot(persona.grupo.position.x - jugador.x, persona.grupo.position.z - jugador.z);
    const visible = distancia < VISIBLE || persona.conversando;
    persona.grupo.visible = visible;
    if (reducirMovimiento) {
      persona.andar = 0;
      persona.rapidez = 0;
      persona.saludo = 0;
      persona.mirar = 0;
      persona.hablar = Number(persona.conversando);
    } else {
      persona.tiempo += dt;
      if (persona.tipo === 'camina' || persona.tipo === 'silla') avanzar(persona, jugador, bvh, dt, lista);
      atender(persona, jugador, dt);
    }
    const sentada = persona.tipo === 'sentada' || persona.tipo === 'silla';
    if (persona.personaje && !visible) {
      persona.personaje.iniciado = false;
    } else if (persona.personaje) {
      if (persona.piernas) doblarPiernas(persona, true);
      animarPersonaje(
        persona.personaje,
        {
          rapidez: sentada ? 0 : persona.rapidez,
          sentado: sentada ? 1 : 0,
          hablar: persona.conversando ? 1 : 0,
          saludar: persona.temporizadorSaludo > 0 && !persona.conversando ? 1 : 0,
          mirar: persona.mirar,
          reducir: reducirMovimiento,
        },
        dt,
      );
      if (persona.piernas) doblarPiernas(persona, false);
      if (distancia < CARA_VISIBLE || persona.conversando) {
        animarCara(
          persona.personaje,
          {
            hablando: persona.conversando,
            alegria: 0.4,
            expresion: expresionDelSaludo(persona),
            reducir: reducirMovimiento,
          },
          dt,
        );
      }
      if (persona.baston) moverBaston(persona);
    } else
      posarHumano(persona.humano, {
        fase: persona.fase,
        andar: sentada ? 0 : persona.andar,
        tiempo: persona.tiempo,
        mirar: persona.mirar,
        saludo: persona.saludo,
        hablar: persona.hablar,
        sentado: sentada ? 1 : 0,
        asiento: persona.asiento ?? (persona.tipo === 'silla' ? ASIENTO_SILLA : ASIENTO_BANCA),
        empujar: persona.tipo === 'silla' ? persona.andar : 0,
      });
    if (persona.obstaculo) {
      persona.obstaculo.x = persona.grupo.position.x;
      persona.obstaculo.y = persona.grupo.position.y;
      persona.obstaculo.z = persona.grupo.position.z;
    }
  }
}

export function mostrarLetrero(persona, jugador) {
  if (!persona.datos.curso || !persona.grupo.visible) return false;
  const { x, y, z } = persona.grupo.position;
  return Math.abs(y - jugador.y) < 3 && Math.hypot(x - jugador.x, z - jugador.z) < LETRERO;
}

export function registrarObstaculos(obstaculos, lista) {
  const propios = lista.map((persona) => persona.obstaculo).filter(Boolean);
  obstaculos.push(...propios);
  return () => {
    for (const obstaculo of propios) {
      const indice = obstaculos.indexOf(obstaculo);
      if (indice >= 0) obstaculos.splice(indice, 1);
    }
  };
}

export function registrarPersonas(registro, lista) {
  registro.lista = lista;
  return () => {
    if (registro.lista === lista) registro.lista = [];
  };
}

export function buscarPersonaCercana(posicion, lista, radio = 1.9) {
  let mejor = null;
  let mejorDistancia = radio;
  for (const persona of lista ?? []) {
    const p = persona.grupo.position;
    if (Math.abs(p.y - posicion.y) > 1.2) continue;
    const distancia = Math.hypot(p.x - posicion.x, p.z - posicion.z);
    if (distancia < mejorDistancia) {
      mejor = persona;
      mejorDistancia = distancia;
    }
  }
  return mejor ? `PERSONA_${mejor.id}` : null;
}
