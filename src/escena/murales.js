import * as THREE from 'three';

export const ANCHO_MURAL = 2048;
export const ROJO_UNIVALLE = '#d4312b';
export const TEXTO_MINIMO = 64;
const LETRA = 'Arial, Helvetica, sans-serif';
const MARGEN = 0.1;
const DELANTE = 0.005;
const BLANCO = '#ffffff';
const NOCHE = '#14213d';
const CREMA = '#fff4e0';
const TINTA = '#1b2a41';
const COLORES = {
  html: '#e8743b',
  css: '#2965f1',
  js: '#f7df1e',
  rosa: '#e04d9b',
  amarillo: '#f2c230',
  naranja: '#f08a24',
  azul: '#3e7cb1',
  verde: '#2bb5a8',
  vino: '#a8241f',
  rosado: '#f6b8b4',
};

function escribir(ctx, texto, x, y, { tamano, peso = 900, color = BLANCO, alinear = 'center', maximo } = {}) {
  let actual = Math.max(TEXTO_MINIMO, tamano);
  ctx.font = `${peso} ${actual}px ${LETRA}`;
  while (maximo && actual > TEXTO_MINIMO && ctx.measureText(texto).width > maximo) {
    actual -= 4;
    ctx.font = `${peso} ${actual}px ${LETRA}`;
  }
  ctx.fillStyle = color;
  ctx.textAlign = alinear;
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, x, y);
}

function circulo(ctx, x, y, radio, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radio, 0, Math.PI * 2);
  ctx.fill();
}

function anillo(ctx, x, y, radio, grosor, color, desde = 0, hasta = Math.PI * 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = grosor;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, radio, desde, hasta);
  ctx.stroke();
}

function rectangulo(ctx, x, y, ancho, alto, color, radio = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, ancho, alto, radio);
  ctx.fill();
}

function poligono(ctx, puntos, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  puntos.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

function trazo(ctx, puntos, grosor, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = grosor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  puntos.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}

function engranaje(ctx, x, y, radio, dientes, color, centro) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < dientes * 2; i++) {
    const angulo = (i / (dientes * 2)) * Math.PI * 2;
    const r = i % 2 ? radio : radio * 0.8;
    const px = x + Math.cos(angulo) * r;
    const py = y + Math.sin(angulo) * r;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  circulo(ctx, x, y, radio * 0.3, centro);
}

function bombilla(ctx, x, y, radio, color) {
  circulo(ctx, x, y, radio, color);
  poligono(
    ctx,
    [
      [x - radio * 0.55, y + radio * 0.75],
      [x + radio * 0.55, y + radio * 0.75],
      [x + radio * 0.4, y + radio * 1.45],
      [x - radio * 0.4, y + radio * 1.45],
    ],
    color,
  );
  rectangulo(ctx, x - radio * 0.35, y + radio * 1.5, radio * 0.7, radio * 0.28, color, radio * 0.1);
  for (let i = 0; i < 5; i++) {
    const angulo = Math.PI * 1.1 + (i / 4) * Math.PI * 0.8;
    const desde = radio * 1.3;
    const hasta = radio * 1.7;
    trazo(
      ctx,
      [
        [x + Math.cos(angulo) * desde, y + Math.sin(angulo) * desde],
        [x + Math.cos(angulo) * hasta, y + Math.sin(angulo) * hasta],
      ],
      radio * 0.12,
      color,
    );
  }
}

function marcoDeLogo(ctx, x, y, ancho, alto, logo) {
  rectangulo(ctx, x, y, ancho, alto, BLANCO, ancho * 0.08);
  const interior = { x: x + ancho * 0.1, y: y + alto * 0.1, ancho: ancho * 0.8, alto: alto * 0.8 };
  if (logo) {
    const proporcion = Math.min(interior.ancho / logo.naturalWidth, interior.alto / logo.naturalHeight);
    const w = logo.naturalWidth * proporcion;
    const h = logo.naturalHeight * proporcion;
    ctx.drawImage(logo, interior.x + (interior.ancho - w) / 2, interior.y + (interior.alto - h) / 2, w, h);
    return;
  }
  const r = Math.min(interior.ancho, interior.alto) * 0.38;
  anillo(ctx, x + ancho / 2, y + alto * 0.45, r, r * 0.42, ROJO_UNIVALLE, Math.PI * 0.05, Math.PI * 0.95);
  trazo(
    ctx,
    [
      [x + ancho / 2 - r, y + alto * 0.16],
      [x + ancho / 2 - r, y + alto * 0.45],
    ],
    r * 0.42,
    ROJO_UNIVALLE,
  );
  trazo(
    ctx,
    [
      [x + ancho / 2 + r, y + alto * 0.16],
      [x + ancho / 2 + r, y + alto * 0.45],
    ],
    r * 0.42,
    ROJO_UNIVALLE,
  );
}

export function dibujarMuralFacultad(lienzo, { logo = null } = {}) {
  const ctx = lienzo.getContext('2d');
  const { width: ancho, height: alto } = lienzo;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = ROJO_UNIVALLE;
  ctx.fillRect(0, 0, ancho, alto);
  poligono(
    ctx,
    [
      [0, alto * 0.58],
      [ancho, alto * 0.44],
      [ancho, alto * 0.56],
      [0, alto * 0.7],
    ],
    COLORES.vino,
  );
  circulo(ctx, ancho, 0, ancho * 0.16, COLORES.vino);
  circulo(ctx, ancho, 0, ancho * 0.1, COLORES.rosado);
  marcoDeLogo(ctx, ancho * 0.06, alto * 0.07, ancho * 0.3, alto * 0.37, logo);
  const x = ancho * 0.41;
  escribir(ctx, 'FACULTAD DE', x, alto * 0.16, {
    tamano: ancho * 0.062,
    alinear: 'left',
    maximo: ancho * 0.56,
  });
  escribir(ctx, 'INGENIERÍA', x, alto * 0.285, {
    tamano: ancho * 0.1,
    alinear: 'left',
    maximo: ancho * 0.56,
  });
  escribir(ctx, 'Universidad del Valle', x, alto * 0.395, {
    tamano: ancho * 0.05,
    peso: 700,
    alinear: 'left',
    maximo: ancho * 0.56,
  });
  engranaje(ctx, ancho * 0.16, alto * 0.74, ancho * 0.1, 10, BLANCO, ROJO_UNIVALLE);
  engranaje(ctx, ancho * 0.3, alto * 0.86, ancho * 0.065, 8, COLORES.rosado, ROJO_UNIVALLE);
  bombilla(ctx, ancho * 0.52, alto * 0.72, ancho * 0.065, BLANCO);
  anillo(ctx, ancho * 0.8, alto * 0.9, ancho * 0.14, ancho * 0.028, BLANCO, Math.PI, Math.PI * 2);
  for (const lado of [-1, 1]) {
    rectangulo(
      ctx,
      ancho * 0.8 + lado * ancho * 0.1 - ancho * 0.014,
      alto * 0.78,
      ancho * 0.028,
      alto * 0.14,
      BLANCO,
    );
  }
  rectangulo(ctx, ancho * 0.62, alto * 0.9, ancho * 0.36, alto * 0.025, BLANCO);
  poligono(
    ctx,
    [
      [ancho * 0.66, alto * 0.66],
      [ancho * 0.76, alto * 0.66],
      [ancho * 0.66, alto * 0.78],
    ],
    COLORES.rosado,
  );
  rectangulo(ctx, 0, alto * 0.95, ancho, alto * 0.05, BLANCO);
  escribir(ctx, 'CALI · COLOMBIA', ancho / 2, alto * 0.975, {
    tamano: alto * 0.034,
    peso: 800,
    color: ROJO_UNIVALLE,
    maximo: ancho * 0.9,
  });
}

const LENGUAJES = [
  { nombre: 'HTML', papel: 'ESTRUCTURA', signo: '< >', color: COLORES.html, texto: BLANCO },
  { nombre: 'CSS', papel: 'PRESENTACIÓN', signo: '{ }', color: COLORES.css, texto: BLANCO },
  { nombre: 'JS', papel: 'COMPORTAMIENTO', signo: '( )', color: COLORES.js, texto: TINTA },
];

export function dibujarMuralWeb(lienzo) {
  const ctx = lienzo.getContext('2d');
  const { width: ancho, height: alto } = lienzo;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = NOCHE;
  ctx.fillRect(0, 0, ancho, alto);
  for (let i = 0; i < 9; i++) {
    circulo(ctx, ancho * (0.06 + i * 0.11), alto * (i % 2 ? 0.05 : 0.08), ancho * 0.012, '#3a4a70');
  }
  escribir(ctx, 'LA WEB', ancho / 2, alto * 0.11, { tamano: ancho * 0.1, maximo: ancho * 0.9 });
  escribir(ctx, 'Estructura, presentación y comportamiento', ancho / 2, alto * 0.21, {
    tamano: ancho * 0.042,
    peso: 700,
    color: COLORES.amarillo,
    maximo: ancho * 0.92,
  });
  const anchoTarjeta = ancho * 0.27;
  const altoTarjeta = alto * 0.42;
  const arriba = alto * 0.27;
  LENGUAJES.forEach((lenguaje, i) => {
    const x = ancho * (0.05 + i * 0.315);
    rectangulo(ctx, x, arriba, anchoTarjeta, altoTarjeta, lenguaje.color, ancho * 0.03);
    const centro = x + anchoTarjeta / 2;
    escribir(ctx, lenguaje.signo, centro, arriba + altoTarjeta * 0.33, {
      tamano: ancho * 0.11,
      color: lenguaje.texto,
      maximo: anchoTarjeta * 0.9,
    });
    escribir(ctx, lenguaje.nombre, centro, arriba + altoTarjeta * 0.75, {
      tamano: ancho * 0.07,
      color: lenguaje.texto,
      maximo: anchoTarjeta * 0.9,
    });
    escribir(ctx, lenguaje.papel, centro, alto * 0.745, {
      tamano: ancho * 0.036,
      peso: 800,
      maximo: ancho * 0.305,
    });
    if (i < LENGUAJES.length - 1) {
      escribir(ctx, '+', x + anchoTarjeta + ancho * 0.0225, arriba + altoTarjeta * 0.5, {
        tamano: ancho * 0.07,
      });
    }
  });
  rectangulo(ctx, ancho * 0.05, alto * 0.815, ancho * 0.9, alto * 0.014, COLORES.amarillo, alto * 0.007);
  escribir(ctx, 'Trabajan juntos en cada página', ancho / 2, alto * 0.9, {
    tamano: ancho * 0.045,
    peso: 700,
    maximo: ancho * 0.9,
  });
}

function sillaDeRuedas(ctx, x, y, lado, color) {
  const g = lado * 0.11;
  circulo(ctx, x - lado * 0.05, y - lado * 0.38, lado * 0.12, color);
  trazo(
    ctx,
    [
      [x - lado * 0.05, y - lado * 0.22],
      [x - lado * 0.1, y + lado * 0.02],
      [x + lado * 0.2, y + lado * 0.02],
      [x + lado * 0.2, y + lado * 0.28],
    ],
    g,
    color,
  );
  trazo(
    ctx,
    [
      [x + lado * 0.2, y + lado * 0.28],
      [x + lado * 0.34, y + lado * 0.28],
    ],
    g * 0.8,
    color,
  );
  anillo(ctx, x - lado * 0.06, y + lado * 0.22, lado * 0.24, g * 0.75, color);
  circulo(ctx, x + lado * 0.3, y + lado * 0.38, lado * 0.07, color);
  trazo(
    ctx,
    [
      [x - lado * 0.1, y + lado * 0.02],
      [x - lado * 0.26, y - lado * 0.1],
    ],
    g * 0.8,
    color,
  );
}

function personaConBaston(ctx, x, y, lado, color, puntaColor) {
  const g = lado * 0.1;
  circulo(ctx, x, y - lado * 0.38, lado * 0.12, color);
  trazo(
    ctx,
    [
      [x, y - lado * 0.22],
      [x, y + lado * 0.08],
    ],
    g * 1.3,
    color,
  );
  trazo(
    ctx,
    [
      [x, y + lado * 0.06],
      [x - lado * 0.12, y + lado * 0.44],
    ],
    g,
    color,
  );
  trazo(
    ctx,
    [
      [x, y + lado * 0.06],
      [x + lado * 0.12, y + lado * 0.44],
    ],
    g,
    color,
  );
  trazo(
    ctx,
    [
      [x, y - lado * 0.14],
      [x + lado * 0.2, y + lado * 0.02],
    ],
    g * 0.8,
    color,
  );
  trazo(
    ctx,
    [
      [x + lado * 0.2, y + lado * 0.02],
      [x + lado * 0.36, y + lado * 0.44],
    ],
    g * 0.55,
    color,
  );
  trazo(
    ctx,
    [
      [x + lado * 0.33, y + lado * 0.36],
      [x + lado * 0.36, y + lado * 0.44],
    ],
    g * 0.55,
    puntaColor,
  );
}

function orejaConAudifono(ctx, x, y, lado, color, aparato) {
  const g = lado * 0.1;
  anillo(ctx, x - lado * 0.04, y - lado * 0.08, lado * 0.26, g, color, -Math.PI * 0.55, Math.PI * 0.55);
  anillo(ctx, x - lado * 0.06, y + lado * 0.02, lado * 0.11, g * 0.8, color, -Math.PI * 0.5, Math.PI * 0.9);
  rectangulo(ctx, x - lado * 0.34, y - lado * 0.18, lado * 0.13, lado * 0.32, aparato, lado * 0.06);
  anillo(ctx, x - lado * 0.2, y - lado * 0.2, lado * 0.1, g * 0.5, aparato, Math.PI, Math.PI * 1.8);
  for (let i = 0; i < 3; i++) {
    anillo(
      ctx,
      x + lado * 0.18,
      y - lado * 0.06,
      lado * (0.1 + i * 0.1),
      g * 0.45,
      color,
      -Math.PI * 0.3,
      Math.PI * 0.3,
    );
  }
}

function teclado(ctx, x, y, lado, color, teclas) {
  rectangulo(ctx, x - lado * 0.46, y - lado * 0.24, lado * 0.92, lado * 0.48, color, lado * 0.06);
  const paso = lado * 0.105;
  for (let fila = 0; fila < 3; fila++) {
    for (let columna = 0; columna < 8; columna++) {
      rectangulo(
        ctx,
        x - lado * 0.4 + columna * paso + fila * lado * 0.015,
        y - lado * 0.18 + fila * paso,
        lado * 0.08,
        lado * 0.08,
        teclas,
        lado * 0.012,
      );
    }
  }
  rectangulo(ctx, x - lado * 0.26, y + lado * 0.11, lado * 0.52, lado * 0.08, teclas, lado * 0.012);
}

export function dibujarMuralInclusion(lienzo) {
  const ctx = lienzo.getContext('2d');
  const { width: ancho, height: alto } = lienzo;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = COLORES.verde;
  ctx.fillRect(0, 0, ancho, alto);
  poligono(
    ctx,
    [
      [0, alto * 0.84],
      [ancho * 0.5, alto * 0.72],
      [ancho, alto * 0.86],
      [ancho, alto],
      [0, alto],
    ],
    COLORES.azul,
  );
  poligono(
    ctx,
    [
      [ancho * 0.06, alto],
      [ancho * 0.22, alto * 0.84],
      [ancho * 0.38, alto],
    ],
    COLORES.amarillo,
  );
  poligono(
    ctx,
    [
      [ancho * 0.6, alto],
      [ancho * 0.74, alto * 0.87],
      [ancho * 0.88, alto],
    ],
    COLORES.rosa,
  );
  circulo(ctx, ancho * 0.5, alto * 0.93, ancho * 0.04, CREMA);
  circulo(ctx, ancho * 0.94, alto * 0.72, ancho * 0.045, COLORES.naranja);
  escribir(ctx, 'LA WEB ES PARA', ancho / 2, alto * 0.11, { tamano: ancho * 0.07, maximo: ancho * 0.92 });
  escribir(ctx, 'TODAS LAS PERSONAS', ancho / 2, alto * 0.225, {
    tamano: ancho * 0.084,
    maximo: ancho * 0.94,
  });
  const lado = ancho * 0.2;
  const fila = alto * 0.5;
  const fondos = [COLORES.rosa, COLORES.amarillo, COLORES.naranja, COLORES.azul];
  [0.14, 0.38, 0.62, 0.86].forEach((fraccion, i) => {
    circulo(ctx, ancho * fraccion, fila, lado * 0.56, fondos[i]);
  });
  sillaDeRuedas(ctx, ancho * 0.14, fila, lado, CREMA);
  personaConBaston(ctx, ancho * 0.38, fila, lado, TINTA, ROJO_UNIVALLE);
  orejaConAudifono(ctx, ancho * 0.62, fila, lado, CREMA, TINTA);
  teclado(ctx, ancho * 0.86, fila, lado, CREMA, COLORES.azul);
  escribir(ctx, 'Accesibilidad e inclusión', ancho / 2, alto * 0.68, {
    tamano: ancho * 0.05,
    peso: 700,
    color: CREMA,
    maximo: ancho * 0.9,
  });
}

export const MURALES = [
  { nombre: 'Facultad', dibujar: dibujarMuralFacultad, logo: true },
  { nombre: 'Web', dibujar: dibujarMuralWeb, logo: false },
  { nombre: 'Inclusion', dibujar: dibujarMuralInclusion, logo: false },
];

const vertice = new THREE.Vector3();

export function ubicarMural(objeto, centro = new THREE.Vector3()) {
  if (!objeto) return null;
  const caja = new THREE.Box3().setFromObject(objeto);
  if (caja.isEmpty()) return null;
  const medio = caja.getCenter(new THREE.Vector3());
  const normal = new THREE.Vector3(centro.x - medio.x, 0, centro.z - medio.z);
  if (normal.lengthSq() < 1e-6) normal.set(0, 0, 1);
  normal.normalize();
  const lateral = new THREE.Vector3(-normal.z, 0, normal.x);
  let frente = -Infinity;
  let desde = Infinity;
  let hasta = -Infinity;
  objeto.traverse((hijo) => {
    const posiciones = hijo.isMesh ? hijo.geometry.getAttribute('position') : null;
    if (!posiciones) return;
    hijo.updateWorldMatrix(true, false);
    for (let i = 0; i < posiciones.count; i++) {
      vertice.fromBufferAttribute(posiciones, i).applyMatrix4(hijo.matrixWorld).sub(medio);
      frente = Math.max(frente, vertice.dot(normal));
      const lado = vertice.dot(lateral);
      desde = Math.min(desde, lado);
      hasta = Math.max(hasta, lado);
    }
  });
  const ancho = hasta - desde - MARGEN * 2;
  const alto = caja.max.y - caja.min.y - MARGEN * 2;
  if (!(ancho > 0.5 && alto > 0.5)) return null;
  const posicion = medio
    .clone()
    .addScaledVector(normal, frente + DELANTE)
    .addScaledVector(lateral, (desde + hasta) / 2);
  posicion.y = (caja.min.y + caja.max.y) / 2;
  return { posicion, giro: Math.atan2(normal.x, normal.z), ancho, alto };
}
