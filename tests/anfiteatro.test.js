import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GRADAS, TODOS, datosDePersona } from '../src/escena/conversaciones.js';
import { HUESOS, MODELOS, prepararAnimaciones } from '../src/escena/elenco.js';
import { describirInteraccion } from '../src/escena/interacciones.js';
import { MERIENDAS, crearMerienda } from '../src/escena/meriendas.js';
import { MURALES, ROJO_UNIVALLE, TEXTO_MINIMO, ubicarMural } from '../src/escena/murales.js';
import { clipsPorSexo, RUTA_ANIMACIONES } from '../src/escena/personajes.js';
import { crearPersonas, gradasDelCampus, lugarEnGrada, moverPersonas } from '../src/escena/personas.js';

const NOMBRES_DE_MERIENDA = {
  portatil: 'Portatil',
  cuaderno: 'Cuaderno',
  sandwich: 'Sandwich',
  jugo: 'Jugo',
  cafe: 'Cafe',
};
const RESERVADOS = ['valentina', 'mateo'];
const ELEGIBLES = ['amara', 'sofia', 'jamal', 'kenji'];
const grados = THREE.MathUtils.degToRad;
const posicion = (objeto) => objeto.getWorldPosition(new THREE.Vector3());

function lienzoFalso() {
  const registro = { rellenos: 0, trazos: 0, colores: new Set(), textos: [], imagenes: [] };
  const tamanoDeLetra = () => parseFloat(/(\d+(?:\.\d+)?)px/.exec(ctx.font)?.[1] ?? '0');
  const ctx = {
    font: '',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    textAlign: 'left',
    textBaseline: 'alphabetic',
    lineCap: 'butt',
    lineJoin: 'miter',
    setTransform() {},
    save() {},
    restore() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    roundRect() {},
    fillRect() {
      registro.rellenos++;
      registro.colores.add(ctx.fillStyle);
    },
    fill() {
      registro.rellenos++;
      registro.colores.add(ctx.fillStyle);
    },
    stroke() {
      registro.trazos++;
      registro.colores.add(ctx.strokeStyle);
    },
    measureText(texto) {
      return { width: texto.length * tamanoDeLetra() * 0.6 };
    },
    fillText(texto) {
      registro.textos.push({ texto, tamano: tamanoDeLetra() });
    },
    drawImage(imagen, x, y, ancho, alto) {
      registro.imagenes.push({ x, y, ancho, alto });
    },
  };
  return { lienzo: { width: 2048, height: 1665, getContext: () => ctx }, registro };
}

function pintar(mural, opciones) {
  const { lienzo, registro } = lienzoFalso();
  mural.dibujar(lienzo, opciones);
  return registro;
}

describe('murales del anfiteatro', () => {
  it('los tres murales pintan muchas formas con colores vivos y solo texto grande', () => {
    expect(MURALES.map((mural) => mural.nombre)).toEqual(['Facultad', 'Web', 'Inclusion']);
    for (const mural of MURALES) {
      const registro = pintar(mural);
      expect(registro.rellenos).toBeGreaterThan(10);
      expect(registro.colores.size).toBeGreaterThanOrEqual(4);
      expect(registro.textos.length).toBeGreaterThan(2);
      for (const { tamano } of registro.textos) expect(tamano).toBeGreaterThanOrEqual(TEXTO_MINIMO);
    }
  });

  it('el mural de la Facultad usa el rojo institucional y pone el logosímbolo sin deformarlo', () => {
    const sinLogo = pintar(MURALES[0]);
    const textos = sinLogo.textos.map((t) => t.texto);
    expect(sinLogo.colores.has(ROJO_UNIVALLE)).toBe(true);
    expect(sinLogo.colores.has('#ffffff')).toBe(true);
    expect(textos).toContain('INGENIERÍA');
    expect(textos).toContain('Universidad del Valle');
    expect(sinLogo.imagenes).toHaveLength(0);
    const conLogo = pintar(MURALES[0], { logo: { naturalWidth: 600, naturalHeight: 700 } });
    expect(conLogo.imagenes).toHaveLength(1);
    expect(conLogo.imagenes[0].ancho / conLogo.imagenes[0].alto).toBeCloseTo(600 / 700, 3);
    expect(MURALES[0].logo).toBe(true);
  });

  it('el mural de la web muestra las tres capas con etiquetas, llaves y paréntesis', () => {
    const textos = pintar(MURALES[1]).textos.map((t) => t.texto);
    for (const esperado of [
      'HTML',
      'CSS',
      'JS',
      'ESTRUCTURA',
      'PRESENTACIÓN',
      'COMPORTAMIENTO',
      '< >',
      '{ }',
      '( )',
    ])
      expect(textos).toContain(esperado);
  });

  it('el mural de inclusión lleva el lema y dibuja siluetas con trazos', () => {
    const registro = pintar(MURALES[2]);
    const textos = registro.textos.map((t) => t.texto);
    expect(textos).toContain('LA WEB ES PARA');
    expect(textos).toContain('TODAS LAS PERSONAS');
    expect(registro.trazos).toBeGreaterThan(10);
  });

  it('ubica cada mural 5 mm delante de la cara del panel que mira a la plaza', () => {
    const angulo = grados(133.2);
    const centro = new THREE.Vector3(Math.cos(angulo) * 26.8, 0, Math.sin(angulo) * 26.8);
    const normal = centro.clone().negate().setY(0).normalize();
    const panel = new THREE.Mesh(new THREE.BoxGeometry(5.12, 4.2, 0.42), new THREE.MeshStandardMaterial());
    panel.position.set(centro.x, 2.1, centro.z);
    panel.rotation.y = Math.atan2(normal.x, normal.z);
    const escena = new THREE.Group();
    escena.add(panel);
    escena.updateMatrixWorld(true);
    const lugar = ubicarMural(panel, new THREE.Vector3());
    const esperada = centro.clone().addScaledVector(normal, 0.215).setY(2.1);
    expect(lugar.posicion.distanceTo(esperada)).toBeLessThan(0.01);
    expect(Math.sin(lugar.giro)).toBeCloseTo(normal.x, 3);
    expect(Math.cos(lugar.giro)).toBeCloseTo(normal.z, 3);
    expect(lugar.ancho).toBeCloseTo(4.92, 2);
    expect(lugar.alto).toBeCloseTo(4.0, 2);
    expect(ubicarMural(null)).toBeNull();
  });
});

describe('estudiantes de las gradas', () => {
  it('GRADAS tiene seis personas del elenco con colores propios y algo que llevar', () => {
    expect(GRADAS).toHaveLength(6);
    const llevados = GRADAS.map((datos) => datos.lleva);
    for (const tipo of Object.keys(MERIENDAS)) expect(llevados).toContain(tipo);
    expect(llevados).toContain(null);
    for (const datos of GRADAS) {
      expect(datos.nombre.length).toBeGreaterThan(2);
      expect(datos.rol).toMatch(/^estudiante de /);
      expect(datos.perfil.altura).toBeGreaterThan(1.5);
      expect(datos.lineas.length).toBeGreaterThanOrEqual(2);
      expect(datos.lineas.length).toBeLessThanOrEqual(3);
      expect(MODELOS).toContain(datos.aspecto.modelo);
      expect(RESERVADOS).not.toContain(datos.aspecto.modelo);
      expect(datos.aspecto.tintes.pelo).toMatch(/^#[0-9a-f]{6}$/);
      expect(datos.aspecto.tintes.arriba).toMatch(/^#[0-9a-f]{6}$/);
      if (!ELEGIBLES.includes(datos.aspecto.modelo)) continue;
      const mismoModelo = TODOS.filter(
        (otro) => otro !== datos && otro.aspecto.modelo === datos.aspecto.modelo,
      );
      for (const otro of mismoModelo) {
        expect(otro.aspecto.tintes.pelo).not.toBe(datos.aspecto.tintes.pelo);
        expect(otro.aspecto.tintes.arriba).not.toBe(datos.aspecto.tintes.arriba);
      }
    }
    const texto = GRADAS.flatMap((datos) => datos.lineas).join(' ');
    expect(texto).toMatch(/mural/);
    expect(texto).toMatch(/edificio HTML/);
  });

  it('datosDePersona y describirInteraccion encuentran a las personas nuevas', () => {
    const base = TODOS.length - GRADAS.length;
    GRADAS.forEach((datos, i) => {
      const nombre = `PERSONA_${base + i}`;
      expect(datosDePersona(nombre)).toBe(datos);
      expect(describirInteraccion(nombre)).toMatchObject({
        tipo: 'charla',
        accion: `Hablar con ${datos.nombre}`,
      });
    });
  });

  it('cada merienda es un grupo pequeño a escala real', () => {
    const tamanos = { sandwich: 0.16, jugo: 0.25, cafe: 0.14, cuaderno: 0.4, portatil: 0.45 };
    for (const [tipo, maximo] of Object.entries(tamanos)) {
      const objeto = crearMerienda(tipo);
      expect(objeto.name).toBe(NOMBRES_DE_MERIENDA[tipo]);
      const caja = new THREE.Box3().setFromObject(objeto);
      const tamano = caja.getSize(new THREE.Vector3());
      expect(Math.max(tamano.x, tamano.y, tamano.z)).toBeLessThan(maximo);
      expect(Math.max(tamano.x, tamano.y, tamano.z)).toBeGreaterThan(0.05);
      expect(caja.min.y).toBeGreaterThan(-0.02);
    }
    expect(crearMerienda('helado')).toBeNull();
  });
});

const RADIOS = [
  [19.75, 21.25, 0.38],
  [21.45, 22.95, 0.76],
  [23.15, 24.65, 1.14],
];
const DESDE = grados(102.39);
const LARGO = grados(61.62);

function sector(interior, exterior, altura) {
  const material = new THREE.MeshStandardMaterial({ name: 'M_Paleta' });
  const capa = (y) =>
    new THREE.RingGeometry(interior, exterior, 24, 1, DESDE, LARGO).rotateX(Math.PI / 2).translate(0, y, 0);
  return new THREE.Mesh(mergeGeometries([capa(altura), capa(0)], false), material);
}

function campusConGradas() {
  const escena = new THREE.Group();
  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(18.5, 18.5, 0.05, 32),
    new THREE.MeshStandardMaterial(),
  );
  plaza.name = 'Plaza_Piso';
  escena.add(plaza);
  RADIOS.forEach(([interior, exterior, altura], i) => {
    const grada = sector(interior, exterior, altura);
    grada.name = `Anfiteatro_Grada_${i + 1}`;
    escena.add(grada);
  });
  escena.updateMatrixWorld(true);
  return escena;
}

function gradaDe(persona, gradas) {
  return gradas.find((grada) => Math.abs(grada.piso - persona.grupo.position.y) < 1e-6);
}

describe('personas sentadas en las gradas', () => {
  const gradas = gradasDelCampus(campusConGradas());

  it('mide las tres gradas curvas: radios, alturas, piso de los pies y abertura', () => {
    expect(gradas).toHaveLength(3);
    gradas.forEach((grada, i) => {
      expect(grada.interior).toBeCloseTo(RADIOS[i][0], 2);
      expect(grada.exterior).toBeCloseTo(RADIOS[i][1], 2);
      expect(grada.altura).toBeCloseTo(RADIOS[i][2], 3);
      expect(grada.piso).toBeCloseTo(i ? RADIOS[i - 1][2] : 0, 3);
      expect(grada.angulo).toBeCloseTo(DESDE + LARGO / 2, 3);
      expect(grada.abertura).toBeCloseTo(LARGO / 2, 3);
      expect(grada.centro).toEqual({ x: 0, z: 0 });
    });
    expect(gradasDelCampus(new THREE.Group())).toEqual([]);
    const lugar = lugarEnGrada(gradas[1], 0);
    expect(Math.hypot(lugar.x, lugar.z)).toBeCloseTo(21.75, 3);
    expect(lugar.y).toBeCloseTo(0.38, 3);
  });

  it('sienta a las seis personas en el borde de las gradas, mirando a la plaza y lejos de los caminos', () => {
    const lista = crearPersonas({ rutas: [], bancas: [], cantidad: 0, gradas });
    expect(lista.map((persona) => persona.datos.nombre)).toEqual(GRADAS.map((datos) => datos.nombre));
    const porGrada = new Map();
    for (const persona of lista) {
      expect(persona.tipo).toBe('sentada');
      expect(persona.obstaculo).toBeNull();
      expect(persona.asiento).toBeCloseTo(0.38, 3);
      expect(datosDePersona(`PERSONA_${persona.id}`)).toBe(persona.datos);
      const grada = gradaDe(persona, gradas);
      expect(grada).toBeDefined();
      porGrada.set(grada, (porGrada.get(grada) ?? 0) + 1);
      const { x, z } = persona.grupo.position;
      const radio = Math.hypot(x, z);
      expect(radio).toBeGreaterThan(grada.interior + 0.15);
      expect(radio).toBeLessThan(grada.exterior - 0.3);
      const angulo = Math.atan2(z, x);
      expect(Math.abs(angulo - grada.angulo)).toBeLessThan(grada.abertura - grados(2.9));
      const giro = persona.grupo.rotation.y;
      const haciaLaPlaza = (Math.sin(giro) * -x + Math.cos(giro) * -z) / radio;
      expect(haciaLaPlaza).toBeGreaterThan(0.999);
    }
    expect([...porGrada.values()]).toEqual([2, 2, 2]);
    for (const a of lista)
      for (const b of lista)
        if (a !== b) expect(a.grupo.position.distanceTo(b.grupo.position)).toBeGreaterThan(0.8);
  });

  it('cada persona lleva su merienda en la mano o apoyada en la grada', () => {
    const lista = crearPersonas({ rutas: [], bancas: [], cantidad: 0, gradas });
    for (const persona of lista) {
      const nombres = Object.values(NOMBRES_DE_MERIENDA).filter((nombre) =>
        persona.grupo.getObjectByName(nombre),
      );
      expect(nombres).toEqual(persona.datos.lleva ? [NOMBRES_DE_MERIENDA[persona.datos.lleva]] : []);
      if (!persona.datos.lleva) continue;
      const objeto = persona.grupo.getObjectByName(nombres[0]);
      if (MERIENDAS[persona.datos.lleva].mano) {
        expect(objeto.parent).toBe(persona.humano.huesos[MERIENDAS[persona.datos.lleva].mano]);
      } else {
        expect(objeto.parent).toBe(persona.grupo);
        expect(objeto.position.y).toBeCloseTo(0.38, 3);
        expect(Math.abs(objeto.position.x)).toBeGreaterThan(0.4);
      }
    }
  });

  it('sin gradas no agrega a nadie', () => {
    expect(crearPersonas({ rutas: [], bancas: [], cantidad: 0 })).toHaveLength(0);
    expect(crearPersonas({ rutas: [], bancas: [], cantidad: 0, gradas: [] })).toHaveLength(0);
  });
});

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
const CLIPS = [
  'f_sit_chair_idle_neutral_01',
  'm_sit_chair_idle_neutral_01',
  'f_idle_neutral_01',
  'm_idle_neutral_01',
];

function pieza(nombre, caja, centro, hueso) {
  const geometria = new THREE.BoxGeometry(...caja).translate(...centro);
  geometria.deleteAttribute('uv');
  const cantidad = geometria.getAttribute('position').count;
  const indices = new Uint16Array(cantidad * 4);
  const pesos = new Float32Array(cantidad * 4);
  for (let i = 0; i < cantidad; i++) {
    indices[i * 4] = hueso;
    pesos[i * 4] = 1;
  }
  geometria.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(indices, 4));
  geometria.setAttribute('skinWeight', new THREE.Float32BufferAttribute(pesos, 4));
  return new THREE.SkinnedMesh(geometria, new THREE.MeshStandardMaterial({ name: nombre }));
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
  const cadera = lista.indexOf(huesos.Hips);
  const cuerpo = new THREE.Group();
  cuerpo.name = 'Prueba_cuerpo';
  armadura.add(cuerpo);
  cuerpo.add(
    pieza('Superior', [0.34, 0.45, 0.2], [0, 1.15, 0], cadera),
    pieza('Pantalon', [0.3, 0.8, 0.2], [0, 0.5, 0], cadera),
  );
  escena.updateMatrixWorld(true);
  const esqueleto = new THREE.Skeleton(lista);
  escena.traverse((objeto) => {
    if (objeto.isSkinnedMesh) objeto.bind(esqueleto, objeto.matrixWorld.clone());
  });
  return { scene: escena, animations: [] };
}

function cargar(url) {
  const datos = new Uint8Array(readFileSync(resolve('public', url.replace('./', ''))));
  return new GLTFLoader().parseAsync(datos.buffer, '');
}

describe('avatares sentados en las gradas con las capturas de Rocketbox', () => {
  let personajes;
  const gradas = gradasDelCampus(campusConGradas());
  const cerca = new THREE.Vector3(-14, 0, 14);
  const hueso = (persona, nombre) => persona.personaje.escena.getObjectByName(HUESOS[nombre]);
  const relativa = (persona, nombre) => posicion(hueso(persona, nombre)).sub(persona.grupo.position);

  beforeAll(async () => {
    const rutas = CLIPS.map((nombre) => `${RUTA_ANIMACIONES}${nombre}.glb`);
    const animaciones = prepararAnimaciones(clipsPorSexo(await Promise.all(rutas.map(cargar)), rutas));
    const avatar = avatarDePrueba();
    personajes = { modelos: Object.fromEntries(MODELOS.map((modelo) => [modelo, avatar])), animaciones };
  });

  function sentarConModelos() {
    const lista = crearPersonas({ extras: { personajes }, rutas: [], bancas: [], cantidad: 0, gradas });
    for (const persona of lista) persona.grupo.add(persona.personaje.grupo);
    for (let i = 0; i < 20; i++) moverPersonas(lista, cerca, null, 1 / 30, false, null);
    for (const persona of lista) persona.grupo.updateMatrixWorld(true);
    return lista;
  }

  it('quedan con la pelvis en el borde de la grada y los pies apoyados en la grada de abajo', () => {
    const lista = sentarConModelos();
    expect(lista).toHaveLength(GRADAS.length);
    for (const persona of lista) {
      expect(persona.personaje).not.toBeNull();
      expect(persona.piernas?.length).toBe(6);
      const giro = persona.grupo.rotation.y;
      const frente = new THREE.Vector3(Math.sin(giro), 0, Math.cos(giro));
      for (const lado of ['left', 'right']) {
        const pie = relativa(persona, `${lado}Foot`);
        const rodilla = relativa(persona, `${lado}LowerLeg`);
        expect(pie.y).toBeGreaterThan(0.03);
        expect(pie.y).toBeLessThan(0.2);
        expect(pie.clone().sub(rodilla).dot(frente)).toBeGreaterThan(0.1);
      }
      const cadera = relativa(persona, 'hips');
      expect(cadera.y).toBeGreaterThan(persona.asiento + 0.05);
      expect(cadera.y).toBeLessThan(persona.asiento + 0.45);
    }
  });

  it('con el movimiento reducido las piernas se quedan quietas en vez de seguir girando', () => {
    const lista = sentarConModelos();
    const antes = lista.map((persona) => relativa(persona, 'leftFoot'));
    for (let i = 0; i < 30; i++) moverPersonas(lista, cerca, null, 1 / 30, true, null);
    lista.forEach((persona, i) => {
      persona.grupo.updateMatrixWorld(true);
      expect(relativa(persona, 'leftFoot').distanceTo(antes[i])).toBeLessThan(0.002);
    });
  });

  it('las meriendas de mano siguen a la mano, de pie y a tamaño real', () => {
    const lista = sentarConModelos();
    for (const persona of lista) {
      const merienda = MERIENDAS[persona.datos.lleva];
      if (!merienda?.mano) continue;
      const objeto = persona.grupo.getObjectByName(NOMBRES_DE_MERIENDA[persona.datos.lleva]);
      const mano = persona.personaje.huesos[merienda.mano];
      expect(objeto.parent).toBe(mano);
      expect(posicion(objeto).distanceTo(posicion(mano))).toBeLessThan(0.12);
      expect(objeto.getWorldScale(new THREE.Vector3()).x).toBeCloseTo(1, 1);
      const arriba = new THREE.Vector3(0, 1, 0).applyQuaternion(
        objeto.getWorldQuaternion(new THREE.Quaternion()),
      );
      expect(arriba.y).toBeGreaterThan(0.85);
      expect(posicion(objeto).y - persona.grupo.position.y).toBeGreaterThan(persona.asiento);
    }
  });
});
