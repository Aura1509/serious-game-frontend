/**
 * Ejecución aislada del código del estudiante en una página oculta (iframe).
 * Un error del estudiante no rompe la escena del juego.
 *
 * Pendiente (ver docs/decisiones/0002-ejecucion-aislada.md): un ciclo infinito síncrono
 * bloquea el hilo y el límite de tiempo no alcanza a cortarlo; hace falta protección de ciclos.
 */
export const LIMITE_MS = 2000;

const AISLADO = 'allow-same-origin';
const CON_SCRIPTS = 'allow-scripts allow-same-origin';
const CONTENEDORES = 'header,nav,main,article,section,aside,footer,div';
const ETIQUETAS = [
  ['div', '#7b8794', '<div> · sin significado'],
  ['header', '#2f6fde', '<header>'],
  ['nav', '#8a4fd8', '<nav> · navegación'],
  ['main', '#1f9d5b', '<main> · contenido principal'],
  ['article', '#d9822b', '<article> · artículo'],
  ['section', '#11878a', '<section> · sección'],
  ['aside', '#c43c7a', '<aside> · complementario'],
  ['footer', '#6b5b4b', '<footer>'],
  ['body>header', null, '<header> · banner'],
  ['body>footer', null, '<footer> · información de contacto'],
];

export const ESTILO_ETIQUETAS =
  `:where(${CONTENEDORES}){position:relative;margin:10px 0;padding:30px 10px 8px;border-radius:8px;` +
  'outline:2px solid var(--etiqueta);outline-offset:-2px}' +
  `:where(${CONTENEDORES})::before{position:absolute;top:5px;left:6px;padding:1px 8px;border-radius:999px;` +
  'background:var(--etiqueta);color:#fff;font:600 12px/1.5 system-ui,sans-serif;white-space:nowrap}' +
  ':where(div){outline-style:dashed}' +
  ':where(header,nav,main,article,section,aside,footer){box-shadow:0 0 12px 1px var(--etiqueta),inset 0 0 10px -4px var(--etiqueta)}' +
  ETIQUETAS.map(
    ([selector, color, texto]) =>
      (color ? `:where(${selector}){--etiqueta:${color}}` : '') +
      `:where(${selector})::before{content:${JSON.stringify(texto)}}`,
  ).join('');

const seguro = (codigo) => String(codigo).replace(/<\/script/gi, '<\\/script');
const RECURSOS = new URL(
  `${import.meta.env.BASE_URL ?? '/'}retos/`,
  globalThis.location?.href ?? 'http://localhost/',
).href;
const RUTA_RELATIVA = /(<img\b[^>]*?\ssrc=["'])(?!data:|https?:|\/\/|#)([^"']+)/gi;

export const conRecursos = (html) =>
  String(html).replace(RUTA_RELATIVA, (_, inicio, ruta) => `${inicio}${new URL(ruta, RECURSOS).href}`);
const CARGA = Symbol.for('serious-game.vista-previa');

export function construirDocumento(
  { html = '', css = '', js = '' },
  { etiquetas = false, scripts = true } = {},
) {
  const ayuda = etiquetas ? `<style>${ESTILO_ETIQUETAS}</style>` : '';
  const errores = scripts
    ? `<script>window.__errores=[];addEventListener('error',function(e){__errores.push(e.message)});</script>`
    : '';
  return (
    `<!doctype html><html lang="es"><head><meta charset="utf-8"><base href="about:srcdoc">${ayuda}` +
    `<style>${css}</style></head><body>${conRecursos(html)}${errores}` +
    (scripts && js ? `<script>${seguro(js)}\n</script>` : '') +
    '</body></html>'
  );
}

function cargar(iframe, documento, permisos) {
  if (!iframe[CARGA]) {
    iframe.addEventListener('load', () => {
      const carga = iframe[CARGA];
      if (carga.propia) carga.propia = false;
      else cargar(iframe, carga.documento, carga.permisos);
    });
  }
  iframe[CARGA] = { documento, permisos, propia: true };
  iframe.setAttribute('sandbox', permisos);
  iframe.srcdoc = documento;
}

export function ejecutarEnSandbox(iframe, codigo) {
  return new Promise((resolve, reject) => {
    const temporizador = setTimeout(() => reject(new Error('La ejecución tardó demasiado.')), LIMITE_MS);
    iframe.onload = () => {
      iframe.onload = null;
      clearTimeout(temporizador);
      const ventana = iframe.contentWindow;
      resolve({ documento: iframe.contentDocument, ventana, errores: ventana.__errores ?? [] });
    };
    cargar(iframe, construirDocumento(codigo), CON_SCRIPTS);
  });
}

export function mostrarVistaPrevia(iframe, { html = '', css = '' }, opciones) {
  cargar(iframe, construirDocumento({ html, css }, { ...opciones, scripts: false }), AISLADO);
}
