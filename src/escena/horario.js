import * as THREE from 'three';

export const DURACION_DEL_DIA = 960;
export const HORA_INICIAL = 9;
export const MODOS_DE_HORARIO = ['ciclo', 'manana', 'tarde', 'noche'];
export const DURACION_DE_LA_TRANSICION = 1.5;

const HORAS_FIJAS = { manana: 10, tarde: 17.5, noche: 21 };
const INCLINACION = THREE.MathUtils.degToRad(22);
const GIRO = THREE.MathUtils.degToRad(-34);
const SOL_BAJO = new THREE.Color('#ff8c3a');
const SOL_ALTO = new THREE.Color('#fff3df');
const LUNA = new THREE.Color('#b3c3ea');
const COLORES = ['cenit', 'horizonte', 'bruma', 'nubes', 'luzCielo', 'luzSuelo'];
const NUMEROS = ['ambiente', 'estrellas', 'artificial'];

const NOCHE = {
  cenit: '#13224a',
  horizonte: '#33457a',
  bruma: '#243150',
  nubes: '#2f3b5e',
  luzCielo: '#b4c4ea',
  luzSuelo: '#3a4354',
  ambiente: 0.9,
  estrellas: 1,
  artificial: 1,
};
const DIA = {
  cenit: '#3b8bd6',
  horizonte: '#d3e6f1',
  bruma: '#d3e6f1',
  nubes: '#ffffff',
  luzCielo: '#cfe6ff',
  luzSuelo: '#5d7445',
  ambiente: 1,
  estrellas: 0,
  artificial: 0,
};

const clave = (hora, valores) => ({
  hora,
  ...valores,
  ...Object.fromEntries(COLORES.map((campo) => [campo, new THREE.Color(valores[campo])])),
});

const CLAVES = [
  clave(0, NOCHE),
  clave(5, NOCHE),
  clave(5.75, {
    cenit: '#1c2a52',
    horizonte: '#5a4e6e',
    bruma: '#4a4660',
    nubes: '#4a4a66',
    luzCielo: '#9aa8cf',
    luzSuelo: '#3a4354',
    ambiente: 0.9,
    estrellas: 0.6,
    artificial: 1,
  }),
  clave(6.25, {
    cenit: '#3a5f9a',
    horizonte: '#f2a66b',
    bruma: '#c89a7e',
    nubes: '#f3b68a',
    luzCielo: '#f0c8a0',
    luzSuelo: '#4a5240',
    ambiente: 0.7,
    estrellas: 0.05,
    artificial: 0.6,
  }),
  clave(7, {
    cenit: '#3f86cf',
    horizonte: '#e4d8c6',
    bruma: '#dcd8cc',
    nubes: '#fff2e2',
    luzCielo: '#e8e2d2',
    luzSuelo: '#5d7445',
    ambiente: 0.95,
    estrellas: 0,
    artificial: 0,
  }),
  clave(8, DIA),
  clave(16.5, DIA),
  clave(17.5, {
    cenit: '#3d7cc0',
    horizonte: '#f0c48a',
    bruma: '#e0c2a2',
    nubes: '#ffd9b0',
    luzCielo: '#f6d8b0',
    luzSuelo: '#5a6e42',
    ambiente: 0.9,
    estrellas: 0,
    artificial: 0.15,
  }),
  clave(18.25, {
    cenit: '#2f3f72',
    horizonte: '#f28a5c',
    bruma: '#b27c6a',
    nubes: '#e8906a',
    luzCielo: '#e2a68c',
    luzSuelo: '#3e4238',
    ambiente: 0.65,
    estrellas: 0.1,
    artificial: 0.8,
  }),
  clave(19, {
    cenit: '#13204a',
    horizonte: '#3f4472',
    bruma: '#2c3352',
    nubes: '#363b5a',
    luzCielo: '#acb6dc',
    luzSuelo: '#3a4354',
    ambiente: 0.88,
    estrellas: 0.7,
    artificial: 1,
  }),
  clave(20, NOCHE),
];

const limitar = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));

export function suavizar(desde, hasta, valor) {
  const t = limitar((valor - desde) / (hasta - desde), 0, 1);
  return t * t * (3 - 2 * t);
}

export const normalizarHora = (hora) => ((hora % 24) + 24) % 24;

export function diferenciaDeHoras(desde, hasta) {
  const diferencia = normalizarHora(hasta - desde);
  return diferencia > 12 ? diferencia - 24 : diferencia;
}

export function horaDeJuego(segundosTranscurridos, inicio = HORA_INICIAL) {
  return normalizarHora(inicio + (segundosTranscurridos / DURACION_DEL_DIA) * 24);
}

export const horaFija = (modo) => HORAS_FIJAS[modo] ?? null;

export const modoDeHorario = (valor) => (MODOS_DE_HORARIO.includes(valor) ? valor : 'ciclo');

export function esDeNoche(hora) {
  const h = normalizarHora(hora);
  return h < 6 || h >= 18;
}

function ubicarAstro(hora, salida) {
  const angulo = (Math.PI * (normalizarHora(hora) - 12)) / 12;
  const x = -Math.sin(angulo);
  const y = Math.cos(angulo) * Math.cos(INCLINACION);
  const z = Math.cos(angulo) * Math.sin(INCLINACION);
  salida.elevacion = Math.asin(limitar(y, -1, 1));
  salida.azimut = Math.atan2(
    x * Math.cos(GIRO) + z * Math.sin(GIRO),
    z * Math.cos(GIRO) - x * Math.sin(GIRO),
  );
  return salida;
}

export function solPorHora(hora, salida = {}) {
  ubicarAstro(hora, salida);
  const altura = Math.sin(salida.elevacion);
  salida.intensidad = suavizar(0, 0.2, altura);
  salida.color = (salida.color ?? new THREE.Color()).lerpColors(
    SOL_BAJO,
    SOL_ALTO,
    suavizar(0, 0.45, altura),
  );
  return salida;
}

export function lunaPorHora(hora, salida = {}) {
  ubicarAstro(hora + 12, salida);
  salida.intensidad = suavizar(0, 0.25, Math.sin(salida.elevacion));
  salida.color = (salida.color ?? new THREE.Color()).copy(LUNA);
  return salida;
}

export function direccionDelSol(elevacion, azimut, destino = new THREE.Vector3()) {
  const plano = Math.cos(elevacion);
  return destino.set(plano * Math.sin(azimut), Math.sin(elevacion), plano * Math.cos(azimut));
}

export function crearCielo() {
  return {
    ...Object.fromEntries(COLORES.map((campo) => [campo, new THREE.Color()])),
    ambiente: 1,
    estrellas: 0,
    artificial: 0,
  };
}

export function cieloPorHora(hora, salida = crearCielo()) {
  const h = normalizarHora(hora);
  let i = CLAVES.length - 1;
  while (i > 0 && CLAVES[i].hora > h) i--;
  const a = CLAVES[i];
  const b = CLAVES[(i + 1) % CLAVES.length];
  const t = suavizar(a.hora, b.hora > a.hora ? b.hora : b.hora + 24, h);
  for (const campo of COLORES) salida[campo].lerpColors(a[campo], b[campo], t);
  for (const campo of NUMEROS) salida[campo] = a[campo] + (b[campo] - a[campo]) * t;
  return salida;
}

function actualizarAstros(reloj) {
  const { sol, luna } = reloj;
  solPorHora(reloj.hora, sol);
  direccionDelSol(sol.elevacion, sol.azimut, sol.direccion);
  lunaPorHora(reloj.hora, luna);
  direccionDelSol(luna.elevacion, luna.azimut, luna.direccion);
  cieloPorHora(reloj.hora, reloj.cielo);
}

export function crearReloj(modo = 'ciclo') {
  const reloj = {
    modo,
    segundos: 0,
    hora: horaFija(modo) ?? HORA_INICIAL,
    forzada: null,
    transicion: null,
    sol: { direccion: new THREE.Vector3() },
    luna: { direccion: new THREE.Vector3() },
    cielo: crearCielo(),
  };
  actualizarAstros(reloj);
  return reloj;
}

export function avanzarReloj(reloj, delta, modo = reloj.modo) {
  reloj.segundos += delta;
  if (modo !== reloj.modo) {
    reloj.modo = modo;
    reloj.transicion = { desde: reloj.hora, tiempo: 0 };
  }
  const objetivo = reloj.forzada ?? horaFija(modo) ?? horaDeJuego(reloj.segundos);
  const { transicion } = reloj;
  if (transicion) {
    transicion.tiempo += delta;
    const t = suavizar(0, DURACION_DE_LA_TRANSICION, transicion.tiempo);
    reloj.hora = normalizarHora(transicion.desde + diferenciaDeHoras(transicion.desde, objetivo) * t);
    if (transicion.tiempo >= DURACION_DE_LA_TRANSICION) reloj.transicion = null;
  } else {
    reloj.hora = normalizarHora(objetivo);
  }
  actualizarAstros(reloj);
  return reloj.hora;
}
