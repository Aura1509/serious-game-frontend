import { elegirVoz, hayVoz } from '../asistente/useAsistente.js';

/**
 * Lectura de la cartelera como la haría un lector de pantalla: recorre regiones, títulos,
 * listas, enlaces e imágenes y la lee con la voz del navegador (reto H4, botón Escuchar).
 */
const REGIONES = {
  header: 'Banner',
  nav: 'Navegación',
  main: 'Contenido principal',
  aside: 'Complementario',
  footer: 'Información de contacto',
  section: 'Sección',
  article: 'Artículo',
};
const ANIDAN = 'article, section, main, aside, nav';
const COMPUESTOS =
  'h1, h2, h3, h4, h5, h6, img, a[href], button, ul, ol, p, div, ' + Object.keys(REGIONES).join(', ');
const OMITIDOS = new Set(['script', 'style', 'template', 'noscript']);
const PAGINA_VACIA = 'Página en blanco';

const limpiar = (texto) => texto.replace(/\s+/g, ' ').trim();

function leerLista(lista, lineas) {
  const numerada = lista.localName === 'ol';
  const elementos = [...lista.children].filter((hijo) => hijo.localName === 'li');
  lineas.push(`${numerada ? 'Lista numerada' : 'Lista'} de ${elementos.length} elementos`);
  elementos.forEach((elemento, i) => {
    const texto = limpiar(elemento.textContent);
    if (texto) lineas.push(numerada ? `${i + 1}. ${texto}` : texto);
  });
}

function leerElemento(elemento, lineas) {
  const nombre = elemento.localName;
  if (OMITIDOS.has(nombre)) return;
  const texto = limpiar(elemento.textContent);
  if (/^h[1-6]$/.test(nombre)) {
    if (texto) lineas.push(`Título de nivel ${nombre[1]}: ${texto}`);
  } else if (nombre === 'img') {
    const alt = limpiar(elemento.getAttribute('alt') ?? '');
    lineas.push(alt ? `Imagen: ${alt}` : 'Imagen');
  } else if (nombre === 'a' && elemento.hasAttribute('href')) {
    if (texto) lineas.push(`Enlace: ${texto}`);
  } else if (nombre === 'button') {
    if (texto) lineas.push(`Botón: ${texto}`);
  } else if (nombre === 'ul' || nombre === 'ol') {
    leerLista(elemento, lineas);
  } else {
    const anidado = (nombre === 'header' || nombre === 'footer') && elemento.parentElement?.closest(ANIDAN);
    if (REGIONES[nombre] && !anidado) lineas.push(REGIONES[nombre]);
    if (elemento.querySelector(COMPUESTOS)) leerHijos(elemento, lineas);
    else if (texto) lineas.push(texto);
  }
}

function leerHijos(elemento, lineas) {
  for (const nodo of elemento.childNodes) {
    if (nodo.nodeType === 3) {
      const texto = limpiar(nodo.textContent);
      if (texto) lineas.push(texto);
    } else if (nodo.nodeType === 1) {
      leerElemento(nodo, lineas);
    }
  }
}

const PUNTOS_DE_REFERENCIA = [
  ['header', 'Banner'],
  ['nav', 'Navegación'],
  ['main', 'Contenido principal'],
  ['aside', 'Complementario'],
  ['footer', 'Información de contacto'],
];

export function regionesDe(html) {
  const documento = new DOMParser().parseFromString(
    `<!doctype html><html><body>${html}</body></html>`,
    'text/html',
  );
  const regiones = PUNTOS_DE_REFERENCIA.map(([etiqueta, nombre]) => {
    const presente = [...documento.body.querySelectorAll(etiqueta)].some(
      (elemento) =>
        (etiqueta !== 'header' && etiqueta !== 'footer') || !elemento.parentElement?.closest(ANIDAN),
    );
    return { etiqueta, nombre, presente };
  });
  const contenidos = [...documento.body.querySelectorAll('main article, main section')].map((elemento) => ({
    etiqueta: elemento.localName,
    nombre: elemento.localName === 'article' ? 'Artículo' : 'Sección',
    titulo: limpiar(elemento.querySelector('h1, h2, h3, h4, h5, h6')?.textContent ?? ''),
  }));
  return { regiones, contenidos };
}

export function transcribir(html) {
  const documento = new DOMParser().parseFromString(
    `<!doctype html><html><body>${html}</body></html>`,
    'text/html',
  );
  const lineas = [];
  leerHijos(documento.body, lineas);
  return lineas.length ? lineas : [PAGINA_VACIA];
}

let sesion = 0;

export function leerEnVozAlta(lineas, { alLinea, alTerminar } = {}) {
  if (!hayVoz()) return false;
  const sintesis = globalThis.speechSynthesis;
  sintesis.cancel();
  sesion += 1;
  const actual = sesion;
  const voz = elegirVoz(sintesis.getVoices());
  const decir = (i) => {
    if (actual !== sesion) return;
    if (i >= lineas.length) {
      alTerminar?.();
      return;
    }
    const frase = new globalThis.SpeechSynthesisUtterance(lineas[i]);
    if (voz) frase.voice = voz;
    frase.lang = voz?.lang ?? 'es-CO';
    frase.rate = 1;
    frase.onstart = () => {
      if (actual === sesion) alLinea?.(i);
    };
    frase.onend = () => decir(i + 1);
    frase.onerror = () => {
      if (actual === sesion) alTerminar?.();
    };
    sintesis.speak(frase);
  };
  decir(0);
  return true;
}

export function detenerLectura() {
  sesion += 1;
  if (hayVoz()) globalThis.speechSynthesis.cancel();
}
