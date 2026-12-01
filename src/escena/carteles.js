import * as THREE from 'three';
import {
  CUPULA,
  EDIFICIOS,
  ORDEN_DE_MEDALLAS,
  edificiosAbiertos,
  llavesGanadas,
  medallasGanadas,
} from '../logros/logros.js';
import { COLORES, imagenDeLlave, imagenDeMedalla } from '../logros/dibujos.js';

const LETRA = 'Arial, Helvetica, sans-serif';
const ORO = '#ffd84d';
const imagenes = new Map();

export function cargarImagen(src) {
  if (!imagenes.has(src)) {
    imagenes.set(
      src,
      new Promise((resolver, rechazar) => {
        const imagen = new Image();
        imagen.onload = () => resolver(imagen);
        imagen.onerror = () => {
          imagenes.delete(src);
          rechazar(new Error(`No se pudo cargar ${src}`));
        };
        imagen.src = src;
      }),
    );
  }
  return imagenes.get(src);
}

function redondeado(ctx, x, y, ancho, alto, radio) {
  ctx.beginPath();
  ctx.roundRect(x, y, ancho, alto, radio);
}

function escribir(ctx, texto, x, y, { tamano, peso = 400, color = '#ffffff', alinear = 'left', maximo }) {
  let actual = tamano;
  ctx.font = `${peso} ${actual}px ${LETRA}`;
  while (maximo && actual > 12 && ctx.measureText(texto).width > maximo) {
    actual -= 2;
    ctx.font = `${peso} ${actual}px ${LETRA}`;
  }
  ctx.fillStyle = color;
  ctx.textAlign = alinear;
  ctx.fillText(texto, x, y);
}

export const LIENZO_CARTELERA = { ancho: 2000, alto: 1200 };
const FILAS = { inicio: 215, alto: 182, medalla: 150, paso: 166, x: 560, llave: 1660, ladoLlave: 160 };

export function distribuirCartelera() {
  return [...EDIFICIOS, CUPULA].map((grupo, fila) => {
    const y = FILAS.inicio + fila * FILAS.alto;
    const centro = y + FILAS.alto / 2;
    return {
      grupo,
      y,
      medallas: grupo.retos.map((id, i) => ({
        id,
        x: FILAS.x + i * FILAS.paso,
        y: centro - FILAS.medalla / 2,
        lado: FILAS.medalla,
      })),
      llave: grupo.llave ? { x: FILAS.llave, y: centro - FILAS.ladoLlave / 2, lado: FILAS.ladoLlave } : null,
    };
  });
}

export async function dibujarCartelera(lienzo, { superados = [], recientes = [] } = {}) {
  const filas = distribuirCartelera();
  const llaves = llavesGanadas(superados);
  const fuente = (fila, medalla) =>
    medalla
      ? imagenDeMedalla(medalla.id, !superados.includes(medalla.id))
      : imagenDeLlave(fila.grupo.id, !llaves.includes(fila.grupo.id));
  const rutas = filas.flatMap((fila) => [
    ...fila.medallas.map((medalla) => fuente(fila, medalla)),
    ...(fila.llave ? [fuente(fila)] : []),
  ]);
  const cargadas = new Map(await Promise.all(rutas.map(async (ruta) => [ruta, await cargarImagen(ruta)])));
  const ctx = lienzo.getContext('2d');
  const { width: ancho, height: alto } = lienzo;
  const fondo = ctx.createLinearGradient(0, 0, 0, alto);
  fondo.addColorStop(0, '#15233d');
  fondo.addColorStop(1, '#0a1322');
  ctx.fillStyle = fondo;
  ctx.fillRect(0, 0, ancho, alto);
  ctx.strokeStyle = ORO;
  ctx.lineWidth = 8;
  redondeado(ctx, 18, 18, ancho - 36, alto - 36, 28);
  ctx.stroke();
  escribir(ctx, 'CARTELERA DE LOGROS', 80, 124, { tamano: 78, peso: 900, color: ORO });
  escribir(ctx, 'Cada reto superado deja aquí su medalla', 80, 178, {
    tamano: 36,
    color: 'rgba(255, 255, 255, 0.82)',
  });
  const total = `Medallas ${medallasGanadas(superados).length}/${ORDEN_DE_MEDALLAS.length}`;
  escribir(ctx, total, ancho - 80, 112, { tamano: 46, peso: 800, alinear: 'right' });
  escribir(ctx, `Llaves ${llaves.length}/${EDIFICIOS.length}`, ancho - 80, 170, {
    tamano: 46,
    peso: 800,
    alinear: 'right',
  });
  for (const fila of filas) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, fila.y);
    ctx.lineTo(ancho - 60, fila.y);
    ctx.stroke();
    const ganadas = fila.grupo.retos.filter((id) => superados.includes(id)).length;
    escribir(ctx, fila.grupo.corto, 80, fila.y + 84, {
      tamano: 46,
      peso: 800,
      color: COLORES[fila.grupo.id].claro,
      maximo: 450,
    });
    const detalle = fila.grupo.llave
      ? `${ganadas}/${fila.grupo.retos.length} · ${fila.grupo.llave}`
      : 'Se abre con las cuatro llaves';
    escribir(ctx, detalle, 80, fila.y + 130, { tamano: 30, color: 'rgba(255, 255, 255, 0.75)', maximo: 450 });
    for (const medalla of fila.medallas) {
      const nueva = superados.includes(medalla.id) && recientes.includes(medalla.id);
      ctx.save();
      if (nueva) {
        ctx.shadowColor = 'rgba(255, 216, 77, 0.95)';
        ctx.shadowBlur = 44;
      }
      ctx.drawImage(cargadas.get(fuente(fila, medalla)), medalla.x, medalla.y, medalla.lado, medalla.lado);
      ctx.restore();
      if (nueva) {
        ctx.fillStyle = ORO;
        redondeado(ctx, medalla.x + medalla.lado - 78, medalla.y - 6, 88, 32, 16);
        ctx.fill();
        escribir(ctx, 'NUEVA', medalla.x + medalla.lado - 34, medalla.y + 18, {
          tamano: 22,
          peso: 900,
          color: '#1b1b1b',
          alinear: 'center',
        });
      }
    }
    if (fila.llave) {
      const { x, y, lado } = fila.llave;
      ctx.drawImage(cargadas.get(fuente(fila)), x, y, lado, lado);
    }
  }
  escribir(
    ctx,
    'Completa todos los retos de un edificio para ganar su llave y abrir el siguiente.',
    ancho / 2,
    alto - 50,
    { tamano: 30, color: 'rgba(255, 255, 255, 0.72)', alinear: 'center', maximo: ancho - 160 },
  );
}

export const ANCHO_BIENVENIDA = 2048;
const MAPA = { x: 800, y: 28, ancho: 580, alto: 638 };
const LIMITES = { minX: -56, maxX: 56, minZ: -60, maxZ: 50 };
const SIGLAS = { HTML: 'HTML', CSS: 'CSS', JS: 'JS', GENAI: 'IA' };

export function proyectar(x, z, cara, marco = MAPA) {
  const largoX = LIMITES.maxX - LIMITES.minX;
  const largoZ = LIMITES.maxZ - LIMITES.minZ;
  const escala = Math.min(marco.ancho / largoX, marco.alto / largoZ);
  const x0 = marco.x + (marco.ancho - largoX * escala) / 2;
  const y0 = marco.y + (marco.alto - largoZ * escala) / 2;
  const frente = cara === 'frente';
  return {
    x: x0 + (frente ? x - LIMITES.minX : LIMITES.maxX - x) * escala,
    y: y0 + (frente ? z - LIMITES.minZ : LIMITES.maxZ - z) * escala,
    escala,
  };
}

function caja(campus, nombre) {
  const objeto = campus.escenario?.getObjectByName(nombre);
  return objeto ? new THREE.Box3().setFromObject(objeto) : null;
}

export function planoDelCampus(campus) {
  const edificios = EDIFICIOS.map((edificio) => {
    const piso = caja(campus, `WALK_${edificio.id}_Piso_L0`);
    const puerta = campus.puntos?.[`INT_${edificio.id}_Puerta`];
    return piso
      ? {
          id: edificio.id,
          minX: piso.min.x,
          maxX: piso.max.x,
          minZ: piso.min.z,
          maxZ: piso.max.z,
          puerta: puerta ? { x: puerta.x, z: puerta.z } : null,
        }
      : null;
  }).filter(Boolean);
  const vidrio = caja(campus, 'Cupula_Vidrio');
  const plaza = caja(campus, 'Plaza_Piso');
  const tablero = caja(campus, 'Guia_Tablero');
  const inicio = campus.puntos?.SPAWN_Jugador;
  return {
    edificios,
    cupula: vidrio
      ? {
          x: (vidrio.min.x + vidrio.max.x) / 2,
          z: (vidrio.min.z + vidrio.max.z) / 2,
          radio: (vidrio.max.x - vidrio.min.x) / 2,
        }
      : { x: 0, z: 0, radio: 13 },
    plaza: plaza ? (plaza.max.x - plaza.min.x) / 2 : 18.5,
    arco: campus.entrada?.arco ? { x: campus.entrada.arco.x, z: campus.entrada.arco.z } : null,
    inicio: inicio ? { x: inicio.x, z: inicio.z } : null,
    tablero: tablero
      ? {
          x: (tablero.min.x + tablero.max.x) / 2,
          z: (tablero.min.z + tablero.max.z) / 2,
          grosor: tablero.max.z - tablero.min.z,
        }
      : null,
  };
}

function candado(ctx, x, y, lado, color) {
  ctx.fillStyle = color;
  redondeado(ctx, x, y + lado * 0.45, lado, lado * 0.55, lado * 0.1);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = lado * 0.13;
  ctx.beginPath();
  ctx.arc(x + lado / 2, y + lado * 0.45, lado * 0.28, Math.PI, 0);
  ctx.stroke();
}

function llavecita(ctx, x, y, lado, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lado * 0.13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x + lado * 0.24, y + lado * 0.5, lado * 0.2, 0, Math.PI * 2);
  ctx.moveTo(x + lado * 0.44, y + lado * 0.5);
  ctx.lineTo(x + lado * 0.98, y + lado * 0.5);
  ctx.moveTo(x + lado * 0.78, y + lado * 0.5);
  ctx.lineTo(x + lado * 0.78, y + lado * 0.72);
  ctx.moveTo(x + lado * 0.94, y + lado * 0.5);
  ctx.lineTo(x + lado * 0.94, y + lado * 0.68);
  ctx.stroke();
}

function marca(ctx, x, y, lado, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lado * 0.16;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x + lado * 0.12, y + lado * 0.52);
  ctx.lineTo(x + lado * 0.4, y + lado * 0.8);
  ctx.lineTo(x + lado * 0.9, y + lado * 0.2);
  ctx.stroke();
}

function estadoDe(id, superados) {
  if (llavesGanadas(superados).includes(id)) return 'completo';
  return edificiosAbiertos(superados).includes(id) ? 'abierto' : 'cerrado';
}

function dibujarMapa(ctx, plano, cara, superados, marco) {
  const p = (x, z) => proyectar(x, z, cara, marco);
  const { escala } = p(0, 0);
  ctx.fillStyle = '#1b2c48';
  redondeado(ctx, marco.x, marco.y, marco.ancho, marco.alto, 24);
  ctx.fill();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#3d5377';
  for (const edificio of plano.edificios) {
    if (!edificio.puerta) continue;
    const distancia = Math.hypot(edificio.puerta.x, edificio.puerta.z) || 1;
    const borde = p(
      (edificio.puerta.x / distancia) * plano.plaza,
      (edificio.puerta.z / distancia) * plano.plaza,
    );
    const puerta = p(edificio.puerta.x, edificio.puerta.z);
    ctx.lineWidth = 3.2 * escala;
    ctx.beginPath();
    ctx.moveTo(borde.x, borde.y);
    ctx.lineTo(puerta.x, puerta.y);
    ctx.stroke();
  }
  if (plano.inicio) {
    const desde = p(0, plano.plaza);
    const hasta = p(plano.inicio.x, plano.inicio.z + 4);
    ctx.lineWidth = 6.4 * escala;
    ctx.beginPath();
    ctx.moveTo(desde.x, desde.y);
    ctx.lineTo(hasta.x, hasta.y);
    ctx.stroke();
  }
  const centro = p(plano.cupula.x, plano.cupula.z);
  ctx.fillStyle = '#2c4268';
  ctx.beginPath();
  ctx.arc(centro.x, centro.y, plano.plaza * escala, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4d79a8';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(centro.x, centro.y, plano.cupula.radio * escala, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  escribir(ctx, 'Cúpula', centro.x, centro.y + 11, { tamano: 32, peso: 800, alinear: 'center' });
  if (plano.arco) {
    for (const lado of [-4.8, 4.8]) {
      const pilar = p(plano.arco.x + lado, plano.arco.z);
      ctx.fillStyle = ORO;
      ctx.fillRect(pilar.x - 7, pilar.y - 7, 14, 14);
    }
  }
  for (const edificio of plano.edificios) {
    const a = p(edificio.minX, edificio.minZ);
    const b = p(edificio.maxX, edificio.maxZ);
    const x = Math.min(a.x, b.x);
    const y = Math.min(a.y, b.y);
    const ancho = Math.abs(b.x - a.x);
    const alto = Math.abs(b.y - a.y);
    const estado = estadoDe(edificio.id, superados);
    ctx.fillStyle = estado === 'cerrado' ? '#525b68' : COLORES[edificio.id].base;
    redondeado(ctx, x, y, ancho, alto, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 3;
    ctx.stroke();
    escribir(ctx, SIGLAS[edificio.id], x + ancho / 2, y + alto / 2 - 4, {
      tamano: 34,
      peso: 900,
      alinear: 'center',
      maximo: ancho - 10,
    });
    const icono = x + ancho / 2 - 16;
    if (estado === 'cerrado') candado(ctx, icono, y + alto / 2 + 8, 32, '#ffffff');
    else if (estado === 'completo') llavecita(ctx, icono, y + alto / 2 + 6, 32, ORO);
  }
  if (plano.inicio) {
    const inicio = p(plano.inicio.x, plano.inicio.z + 3);
    escribir(ctx, 'Entrada', inicio.x, inicio.y + (cara === 'frente' ? 34 : -16), {
      tamano: 28,
      peso: 700,
      color: 'rgba(255, 255, 255, 0.9)',
      alinear: 'center',
    });
  }
  if (plano.tablero) {
    const lado = cara === 'frente' ? 1 : -1;
    const aqui = p(plano.tablero.x, plano.tablero.z + lado * 1.6);
    ctx.fillStyle = '#ff4d5e';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(aqui.x, aqui.y - 19, 15, Math.PI, 0);
    ctx.lineTo(aqui.x, aqui.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#0d1626';
    ctx.font = `800 32px ${LETRA}`;
    ctx.textAlign = 'left';
    ctx.strokeText('Estás aquí', aqui.x + 22, aqui.y - 8);
    escribir(ctx, 'Estás aquí', aqui.x + 22, aqui.y - 8, { tamano: 32, peso: 800 });
  }
}

export function dibujarBienvenida(lienzo, { plano, cara = 'frente', superados = [] }) {
  const ctx = lienzo.getContext('2d');
  const escala = lienzo.width / ANCHO_BIENVENIDA;
  const ancho = ANCHO_BIENVENIDA;
  const alto = lienzo.height / escala;
  const y = (fraccion) => alto * fraccion;
  ctx.setTransform(escala, 0, 0, escala, 0, 0);
  const fondo = ctx.createLinearGradient(0, 0, ancho, 0);
  fondo.addColorStop(0, '#0f1d33');
  fondo.addColorStop(1, '#132544');
  ctx.fillStyle = fondo;
  ctx.fillRect(0, 0, ancho, alto);
  ctx.fillStyle = '#c8102e';
  ctx.fillRect(0, 0, ancho, 14);
  escribir(ctx, 'BIENVENIDA A LA', 56, y(0.13), { tamano: 36, peso: 800, color: ORO });
  escribir(ctx, 'Facultad de Ingeniería', 56, y(0.245), { tamano: 76, peso: 900, maximo: 700 });
  escribir(ctx, 'Universidad del Valle', 56, y(0.325), {
    tamano: 42,
    peso: 600,
    color: 'rgba(255, 255, 255, 0.88)',
  });
  const pasos = [
    'Supera los retos de cada edificio.',
    'Cada reto te da una medalla.',
    'Las medallas de un edificio dan su llave.',
    'La llave abre el edificio siguiente.',
  ];
  pasos.forEach((paso, i) => {
    const linea = y(0.45 + i * 0.1);
    ctx.fillStyle = ORO;
    ctx.beginPath();
    ctx.arc(80, linea - 12, 23, 0, Math.PI * 2);
    ctx.fill();
    escribir(ctx, String(i + 1), 80, linea - 1, {
      tamano: 30,
      peso: 900,
      color: '#13213a',
      alinear: 'center',
    });
    escribir(ctx, paso, 120, linea, { tamano: 36, maximo: 640 });
  });
  escribir(ctx, 'Pulsa Enter junto al tablero para ver cómo se juega.', 56, alto - 34, {
    tamano: 28,
    color: 'rgba(255, 255, 255, 0.75)',
    maximo: 700,
  });
  if (plano) dibujarMapa(ctx, plano, cara, superados, { x: 800, y: 28, ancho: 580, alto: alto - 56 });
  const x = 1424;
  escribir(ctx, 'TU AVANCE', x, y(0.13), { tamano: 36, peso: 800, color: ORO });
  EDIFICIOS.forEach((edificio, i) => {
    const linea = y(0.25 + i * 0.115);
    const estado = estadoDe(edificio.id, superados);
    if (estado === 'cerrado') candado(ctx, x, linea - 38, 40, '#9aa3ad');
    else if (estado === 'completo') llavecita(ctx, x, linea - 36, 44, ORO);
    else marca(ctx, x, linea - 38, 40, '#7ee08a');
    const ganadas = edificio.retos.filter((id) => superados.includes(id)).length;
    escribir(ctx, edificio.corto, x + 60, linea, {
      tamano: 40,
      peso: 800,
      color: COLORES[edificio.id].claro,
      maximo: 300,
    });
    const texto = { cerrado: 'Cerrado', abierto: 'Abierto', completo: 'Con llave' }[estado];
    escribir(ctx, `${ganadas}/${edificio.retos.length}`, ancho - 40, linea - 2, {
      tamano: 34,
      peso: 800,
      alinear: 'right',
    });
    escribir(ctx, texto, ancho - 40, linea + 32, {
      tamano: 26,
      color: 'rgba(255, 255, 255, 0.75)',
      alinear: 'right',
    });
  });
  const llaves = llavesGanadas(superados).length;
  escribir(ctx, llaves === EDIFICIOS.length ? 'Cúpula abierta' : 'Cúpula: cuatro llaves', x, y(0.775), {
    tamano: 32,
    color: 'rgba(255, 255, 255, 0.88)',
    maximo: ancho - x - 40,
  });
  escribir(ctx, `Medallas: ${medallasGanadas(superados).length} de ${ORDEN_DE_MEDALLAS.length}`, x, y(0.9), {
    tamano: 40,
    peso: 800,
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

export function lienzoDelLogo(imagen, escala = 3) {
  const ancho = imagen.naturalWidth * escala;
  const alto = imagen.naturalHeight * escala;
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, ancho, alto);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(imagen, 0, 0, ancho, alto);
  const datos = ctx.getImageData(0, 0, ancho, alto);
  const p = datos.data;
  const suma = [0, 0, 0];
  let cuenta = 0;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i] > 150 && p[i + 1] < 90 && p[i + 2] < 90) {
      suma[0] += p[i];
      suma[1] += p[i + 1];
      suma[2] += p[i + 2];
      cuenta++;
    }
  }
  const rojo = cuenta ? suma.map((canal) => canal / cuenta) : [226, 35, 26];
  for (let i = 0; i < p.length; i += 4) {
    const t = Math.min(1, Math.max(0, (255 - p[i + 1]) / (255 - rojo[1])));
    const s = Math.min(1, Math.max(0, (t - 0.32) / 0.36));
    const k = s * s * (3 - 2 * s);
    for (let c = 0; c < 3; c++) p[i + c] = 255 + (rojo[c] - 255) * k;
    p[i + 3] = 255;
  }
  ctx.putImageData(datos, 0, 0);
  return lienzo;
}
