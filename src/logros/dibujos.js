import { EDIFICIOS, MEDALLAS, grupoDe } from './logros.js';

export const COLORES = {
  HTML: { claro: '#ffc69e', base: '#e8743b', oscuro: '#8f3b12' },
  CSS: { claro: '#a8d3ff', base: '#2f7fd1', oscuro: '#163f70' },
  JS: { claro: '#fff0a0', base: '#dfae17', oscuro: '#7d5a04' },
  GENAI: { claro: '#d9c7ff', base: '#7b4fc2', oscuro: '#3f2272' },
  CUPULA: { claro: '#ff9fae', base: '#c8102e', oscuro: '#640615' },
};
const APAGADA = { claro: '#5d6672', base: '#3d444e', oscuro: '#22272e' };
const FORMAS = { HTML: 'hexagono', CSS: 'roseta', JS: 'escudo', GENAI: 'octogono', CUPULA: 'estrella' };
const SIMBOLOS = { HTML: '</>', CSS: '{ }', JS: 'JS', GENAI: 'IA' };
const ORO = '#ffd84d';
const MARFIL = '#fffaf0';
const LETRA = 'Arial, Helvetica, sans-serif';
const CY = 98;

const punto = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;

function contorno(radios) {
  return `M${radios.map(([r, angulo]) => punto(100 + r * Math.cos(angulo), CY + r * Math.sin(angulo))).join(' L')} Z`;
}

function poligono(lados, r, inicio) {
  return contorno(Array.from({ length: lados }, (_, i) => [r, inicio + (i * 2 * Math.PI) / lados]));
}

function roseta(r) {
  return contorno(
    Array.from({ length: 96 }, (_, i) => {
      const angulo = (i * 2 * Math.PI) / 96;
      return [r * (1 + 0.055 * Math.cos(12 * angulo)), angulo];
    }),
  );
}

function estrella(r) {
  return contorno(
    Array.from({ length: 16 }, (_, i) => [i % 2 ? r * 0.8 : r, -Math.PI / 2 + (i * Math.PI) / 8]),
  );
}

function escudo(r) {
  const x = (f) => (100 + f * r).toFixed(1);
  const y = (f) => (CY + f * r).toFixed(1);
  return `M100 ${y(-1)} L${x(0.86)} ${y(-0.62)} L${x(0.86)} ${y(0.08)} C${x(0.86)} ${y(0.55)} ${x(0.45)} ${y(0.85)} 100 ${y(1)} C${x(-0.45)} ${y(0.85)} ${x(-0.86)} ${y(0.55)} ${x(-0.86)} ${y(0.08)} L${x(-0.86)} ${y(-0.62)} Z`;
}

const TRAZAR = {
  hexagono: (r) => poligono(6, r, -Math.PI / 2),
  octogono: (r) => poligono(8, r, -Math.PI / 2 + Math.PI / 8),
  roseta,
  escudo,
  estrella,
};

const linea = (t, ancho = 6) =>
  `fill="none" stroke="${t}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round"`;

const EMBLEMAS = {
  H1: (t) => `<rect x="62" y="52" width="76" height="80" rx="7" ${linea(t)}/>
<rect x="70" y="60" width="60" height="12" rx="2" fill="${t}"/>
<rect x="70" y="76" width="60" height="6" rx="2" fill="${t}" opacity="0.75"/>
<rect x="70" y="86" width="38" height="28" rx="2" fill="${t}"/>
<rect x="112" y="86" width="18" height="28" rx="2" fill="${t}" opacity="0.75"/>
<rect x="70" y="118" width="60" height="7" rx="2" fill="${t}"/>`,
  H2: (t) => `<rect x="62" y="54" width="76" height="12" rx="4" fill="${t}"/>
<circle cx="70" cy="84" r="5" fill="${t}"/><rect x="82" y="80" width="54" height="8" rx="4" fill="${t}"/>
<circle cx="70" cy="102" r="5" fill="${t}"/><rect x="82" y="98" width="44" height="8" rx="4" fill="${t}"/>
<circle cx="70" cy="120" r="5" fill="${t}"/><rect x="82" y="116" width="50" height="8" rx="4" fill="${t}"/>`,
  H3: (t) => `<g transform="rotate(-40 100 92)" ${linea(t, 8)}>
<rect x="60" y="80" width="46" height="24" rx="12"/><rect x="94" y="80" width="46" height="24" rx="12"/></g>`,
  H4: (t, o) => `<rect x="58" y="70" width="60" height="50" rx="5" ${linea(t)}/>
<path d="M64 114 L80 94 L92 106 L100 98 L112 114 Z" fill="${t}"/><circle cx="76" cy="84" r="5" fill="${t}"/>
<path d="M104 52 h34 a6 6 0 0 1 6 6 v18 a6 6 0 0 1 -6 6 h-18 l-10 9 v-9 h-6 a6 6 0 0 1 -6 -6 v-18 a6 6 0 0 1 6 -6 z" fill="${t}"/>
<rect x="110" y="60" width="26" height="4" rx="2" fill="${o}"/><rect x="110" y="68" width="18" height="4" rx="2" fill="${o}"/>`,
  HF: (
    t,
  ) => `<polyline points="70,74 54,92 70,110" ${linea(t, 7)}/><polyline points="130,74 146,92 130,110" ${linea(t, 7)}/>
<path d="M108 48 L80 98 H98 L88 136 L122 82 H104 L116 48 Z" fill="${t}"/>`,
  C1: (t) => `<path d="M60 66 L84 52 L98 76 L74 90 Z" fill="${t}"/>
<path d="M86 56 L98 74 L150 118 L126 142 Z" fill="${t}" opacity="0.4"/>
<ellipse cx="138" cy="130" rx="15" ry="8" transform="rotate(-40 138 130)" fill="${t}"/>
<polyline points="74,90 66,130" ${linea(t, 5)}/><polyline points="54,132 80,132" ${linea(t, 6)}/>`,
  C2: (
    t,
  ) => `<path d="M80 52 C68 52 66 58 66 68 V80 C66 88 62 92 56 92 C62 92 66 96 66 104 V116 C66 126 68 132 80 132" ${linea(t, 7)}/>
<path d="M120 52 C132 52 134 58 134 68 V80 C134 88 138 92 144 92 C138 92 134 96 134 104 V116 C134 126 132 132 120 132" ${linea(t, 7)}/>
<polyline points="84,94 96,106 118,80" ${linea(t, 9)}/>`,
  C3: (
    t,
  ) => `<rect x="58" y="50" width="84" height="84" rx="4" fill="none" stroke="${t}" stroke-width="4" stroke-dasharray="8 6"/>
<rect x="70" y="62" width="60" height="60" rx="3" ${linea(t, 7)}/>
<rect x="80" y="72" width="40" height="40" rx="2" fill="${t}" opacity="0.35"/><rect x="89" y="81" width="22" height="22" rx="2" fill="${t}"/>`,
  C4: (
    t,
  ) => `<polyline points="100,58 100,128" ${linea(t, 7)}/><polyline points="80,130 120,130" ${linea(t, 8)}/>
<polyline points="60,68 140,68" ${linea(t, 7)}/><circle cx="100" cy="58" r="6" fill="${t}"/>
<polyline points="52,96 62,68 72,96" ${linea(t, 3)}/><path d="M46 96 A16 10 0 0 0 78 96 Z" fill="${t}"/>
<polyline points="128,96 138,68 148,96" ${linea(t, 3)}/><path d="M122 96 A16 10 0 0 0 154 96 Z" fill="${t}"/>`,
  C5: (
    t,
  ) => `<polyline points="74,98 100,64 126,98" ${linea(t)}/><polyline points="60,128 74,98 88,128" ${linea(t)}/>
<polyline points="126,98 140,128" ${linea(t)}/>
<circle cx="100" cy="62" r="11" fill="${t}"/><circle cx="74" cy="98" r="9" fill="${t}"/><circle cx="126" cy="98" r="9" fill="${t}"/>
<circle cx="60" cy="128" r="7" fill="${t}"/><circle cx="88" cy="128" r="7" fill="${t}"/><circle cx="140" cy="128" r="7" fill="${t}"/>`,
  CF: (
    t,
    o,
    apagada,
  ) => `<path d="M98 62 C128 62 146 80 144 100 C142 116 128 116 120 112 C110 108 104 116 108 126 C112 136 96 140 84 136 C64 130 54 112 58 94 C62 74 78 62 98 62 Z" fill="${t}"/>
<circle cx="80" cy="88" r="7" fill="${apagada ? o : '#d8343c'}"/><circle cx="98" cy="78" r="7" fill="${apagada ? o : '#f2c230'}"/>
<circle cx="118" cy="82" r="7" fill="${apagada ? o : '#4f9a4a'}"/><circle cx="74" cy="110" r="7" fill="${apagada ? o : '#2f7fd1'}"/>
<polyline points="112,134 148,60" ${linea(o, 8)}/><path d="M144 66 L152 46 L156 70 Z" fill="${t}"/>`,
  J1: (
    t,
  ) => `<circle cx="100" cy="60" r="12" fill="${t}"/><rect x="93" y="68" width="14" height="22" fill="${t}"/>
<rect x="68" y="88" width="64" height="18" rx="4" fill="${t}"/>
<rect x="62" y="114" width="76" height="18" rx="3" fill="none" stroke="${t}" stroke-width="4"/>
<polyline points="72,123 128,123" fill="none" stroke="${t}" stroke-width="4" stroke-dasharray="7 5"/>`,
  J2: (t, o) => `<path d="M58 70 h84 v14 a8 8 0 0 0 0 16 v14 h-84 v-14 a8 8 0 0 0 0 -16 z" fill="${t}"/>
<polyline points="112,74 112,110" fill="none" stroke="${o}" stroke-width="3" stroke-dasharray="5 4"/>
<rect x="68" y="82" width="34" height="6" rx="3" fill="${o}"/><rect x="68" y="94" width="24" height="6" rx="3" fill="${o}"/>
<path d="M116 98 L116 140 L126 130 L134 146 L142 142 L134 126 L148 126 Z" fill="${t}" stroke="${o}" stroke-width="3" stroke-linejoin="round"/>`,
  J3: (t, o) => `<rect x="56" y="54" width="54" height="76" rx="6" ${linea(t)}/>
<rect x="64" y="66" width="38" height="6" rx="3" fill="${t}"/><rect x="64" y="80" width="30" height="6" rx="3" fill="${t}"/>
<rect x="64" y="94" width="38" height="6" rx="3" fill="${t}"/><rect x="64" y="110" width="22" height="10" rx="3" fill="${t}"/>
<path d="M100 104 L150 80 L132 132 L120 116 Z" fill="${t}" stroke="${o}" stroke-width="3" stroke-linejoin="round"/>
<polyline points="120,116 150,80" fill="none" stroke="${o}" stroke-width="3"/>`,
  JF: (
    t,
    o,
  ) => `<path d="M100 54 C118 54 130 68 130 84 C130 96 122 104 118 110 V118 H82 V110 C78 104 70 96 70 84 C70 68 82 54 100 54 Z" fill="${t}"/>
<rect x="84" y="122" width="32" height="6" rx="3" fill="${t}"/><rect x="88" y="131" width="24" height="6" rx="3" fill="${t}"/>
<polyline points="90,98 100,84 110,98" ${linea(o, 4)}/>
<polyline points="58,70 48,62" ${linea(t, 5)}/><polyline points="142,70 152,62" ${linea(t, 5)}/>
<polyline points="56,90 44,90" ${linea(t, 5)}/><polyline points="144,90 156,90" ${linea(t, 5)}/>`,
  A1: (
    t,
    o,
  ) => `<rect x="56" y="60" width="44" height="7" rx="3" fill="${t}"/><rect x="64" y="74" width="34" height="7" rx="3" fill="${t}"/>
<rect x="64" y="88" width="26" height="7" rx="3" fill="${t}"/><rect x="56" y="102" width="40" height="7" rx="3" fill="${t}"/>
<rect x="56" y="116" width="30" height="7" rx="3" fill="${t}"/>
<circle cx="116" cy="92" r="20" fill="${o}" fill-opacity="0.35" stroke="${t}" stroke-width="7"/>
<polyline points="130,106 148,126" ${linea(t, 10)}/>`,
  A2: (
    t,
  ) => `<path d="M136 58 a22 22 0 0 0 -28 28 L64 130 a8 8 0 0 0 12 12 L120 98 a22 22 0 0 0 28 -28 l-12 12 -10 -2 -2 -10 z" fill="${t}"/>
<path d="M70 52 L74 64 L86 68 L74 72 L70 84 L66 72 L54 68 L66 64 Z" fill="${t}"/>`,
  A3: (t) => `<rect x="56" y="56" width="88" height="72" rx="6" ${linea(t)}/>
<polyline points="74,74 124,80 98,112 74,74" ${linea(t, 3.5)}/>
<circle cx="74" cy="74" r="7" fill="${t}"/><circle cx="124" cy="80" r="7" fill="${t}"/><circle cx="98" cy="112" r="7" fill="${t}"/>
<text x="130" y="122" font-family="${LETRA}" font-size="22" font-weight="700" fill="${t}">?</text>`,
  AF: (
    t,
    o,
  ) => `<path d="M100 50 L136 62 V92 C136 116 120 132 100 140 C80 132 64 116 64 92 V62 Z" fill="${t}"/>
<polyline points="82,94 96,108 120,80" ${linea(o, 9)}/>`,
  F1: (t, o, apagada) => `<path d="M100 48 C116 62 122 86 118 112 H82 C78 86 84 62 100 48 Z" fill="${t}"/>
<circle cx="100" cy="82" r="9" fill="${o}"/>
<path d="M82 96 L68 118 L82 112 Z" fill="${t}"/><path d="M118 96 L132 118 L118 112 Z" fill="${t}"/>
<path d="M90 114 L100 140 L110 114 Z" fill="${apagada ? t : ORO}"/>`,
};

export function svgDeMedalla(id, { apagada = false } = {}) {
  const medalla = MEDALLAS[id];
  const grupo = grupoDe(id);
  if (!medalla || !grupo) return '';
  const c = apagada ? APAGADA : COLORES[grupo.id];
  const trazar = TRAZAR[FORMAS[grupo.id]];
  const interior =
    grupo.id === 'CSS' || grupo.id === 'CUPULA' ? `M100 ${CY - 66} a66 66 0 1 0 0.01 0 Z` : trazar(70);
  const tinta = apagada ? '#9aa3ad' : MARFIL;
  const borde = medalla.final && !apagada ? ORO : c.oscuro;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
<defs>
<linearGradient id="borde" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.claro}"/><stop offset="0.5" stop-color="${c.base}"/><stop offset="1" stop-color="${c.oscuro}"/></linearGradient>
<radialGradient id="cara" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stop-color="${c.claro}"/><stop offset="0.55" stop-color="${c.base}"/><stop offset="1" stop-color="${c.oscuro}"/></radialGradient>
<clipPath id="recorte"><path d="${interior}"/></clipPath>
</defs>
<path d="${trazar(88)}" transform="translate(0 5)" fill="#000" opacity="0.28"/>
<path d="${trazar(88)}" fill="url(#borde)" stroke="${borde}" stroke-width="${medalla.final && !apagada ? 5 : 3}" stroke-linejoin="round"/>
<path d="${interior}" fill="url(#cara)" stroke="${c.oscuro}" stroke-width="2.5"/>
<g clip-path="url(#recorte)"><rect x="-60" y="56" width="320" height="30" fill="#ffffff" opacity="${apagada ? 0.05 : 0.18}" transform="rotate(-35 100 100)"/></g>
<g opacity="${apagada ? 0.5 : 1}">${EMBLEMAS[id](tinta, c.oscuro, apagada)}</g>
<rect x="70" y="148" width="60" height="26" rx="9" fill="${c.oscuro}" stroke="${apagada ? '#6b7480' : ORO}" stroke-width="3"/>
<text x="100" y="167" text-anchor="middle" font-family="${LETRA}" font-size="17" font-weight="700" fill="${apagada ? '#c9d0d8' : MARFIL}">${id}</text>
</svg>`;
}

export function svgDeLlave(id, { apagada = false } = {}) {
  if (!EDIFICIOS.some((edificio) => edificio.id === id)) return '';
  const c = apagada ? APAGADA : COLORES[id];
  const aro = apagada ? '#8a939e' : ORO;
  const simbolo = SIMBOLOS[id].replace('<', '&lt;').replace('>', '&gt;');
  const forma = `<rect x="92" y="90" width="88" height="20" rx="6"/><path d="M146 106 h12 v24 h-12 z M164 106 h12 v32 h-12 z"/><circle cx="62" cy="100" r="36"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
<defs><linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.claro}"/><stop offset="0.5" stop-color="${c.base}"/><stop offset="1" stop-color="${c.oscuro}"/></linearGradient></defs>
<g transform="rotate(-32 100 100)">
<g transform="translate(0 5)" fill="#000" opacity="0.28">${forma}</g>
<g fill="url(#metal)" stroke="${aro}" stroke-width="5" stroke-linejoin="round">${forma}</g>
<circle cx="62" cy="100" r="24" fill="${c.oscuro}" opacity="0.6"/>
<text x="62" y="108" text-anchor="middle" font-family="${LETRA}" font-size="${SIMBOLOS[id].length > 2 ? 20 : 24}" font-weight="800" fill="${apagada ? '#c9d0d8' : MARFIL}" transform="rotate(32 62 100)">${simbolo}</text>
</g>
</svg>`;
}

export const comoImagen = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

const cache = new Map();

function enCache(clave, crear) {
  if (!cache.has(clave)) cache.set(clave, comoImagen(crear()));
  return cache.get(clave);
}

export const imagenDeMedalla = (id, apagada = false) =>
  enCache(`medalla-${id}-${apagada}`, () => svgDeMedalla(id, { apagada }));

export const imagenDeLlave = (id, apagada = false) =>
  enCache(`llave-${id}-${apagada}`, () => svgDeLlave(id, { apagada }));
