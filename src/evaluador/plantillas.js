/**
 * Evaluador basado en plantillas (RF-03). Cada reto declara criterios observables
 * (estructura del DOM, estilos calculados, texto) y se acepta cualquier solución que los cumpla.
 * Una comprobación devuelve true si se cumple o, si falla, false o el mensaje que explica la causa.
 */
const NOMBRE_DE_ARCHIVO = /\.[a-z0-9]{2,5}$/i;
const PREFIJO_REDUNDANTE =
  /^(imagen|foto|fotograf[ií]a|ilustraci[oó]n|dibujo|gr[aá]fico|image|picture|photo)\b/i;
const MINIMO_DEL_ALT = 10;

function coincideTexto(elemento, criterio) {
  const texto = elemento?.textContent ?? '';
  return criterio.exacto ? texto.trim() === criterio.contiene : texto.includes(criterio.contiene);
}

function falla(criterio, campo, datos = {}) {
  const mensaje = criterio[campo] ?? criterio.mensaje ?? '';
  return mensaje.replace(/\{(\w+)\}/g, (_, clave) => datos[clave] ?? '');
}

const plantillas = {
  existe: {
    campos: ['selector'],
    comprobar: (doc, c) => doc.querySelector(c.selector) !== null,
  },
  'no-existe': {
    campos: ['selector'],
    comprobar: (doc, c) => doc.querySelector(c.selector) === null,
  },
  cantidad: {
    campos: ['selector'],
    alguno: ['valor', 'minimo', 'maximo'],
    comprobar: (doc, c) => {
      const total = doc.querySelectorAll(c.selector).length;
      return (
        (c.valor === undefined || total === c.valor) &&
        (c.minimo === undefined || total >= c.minimo) &&
        (c.maximo === undefined || total <= c.maximo)
      );
    },
  },
  texto: {
    campos: ['selector', 'contiene'],
    comprobar: (doc, c) =>
      [...doc.querySelectorAll(c.selector)].some((elemento) => coincideTexto(elemento, c)),
  },
  orden: {
    campos: ['selector', 'textos'],
    comprobar: (doc, c) => {
      const textos = [...doc.querySelectorAll(c.selector)].map((elemento) => elemento.textContent);
      let desde = 0;
      return c.textos.every((buscado) => {
        const indice = textos.findIndex((texto, i) => i >= desde && texto.includes(buscado));
        desde = indice + 1;
        return indice >= 0;
      });
    },
  },
  atributo: {
    campos: ['selector', 'atributo'],
    comprobar: (doc, c) => {
      const elementos = [...doc.querySelectorAll(c.selector)];
      return elementos.length > 0 && elementos.every((e) => (e.getAttribute(c.atributo) ?? '').trim() !== '');
    },
  },
  ancla: {
    campos: ['selector'],
    comprobar: (doc, c) => {
      const enlaces = [...doc.querySelectorAll(c.selector)].filter(
        (enlace) => c.rotulo === undefined || enlace.textContent.trim() === c.rotulo,
      );
      if (!enlaces.length) return false;
      for (const enlace of enlaces) {
        const href = (enlace.getAttribute('href') ?? '').trim();
        const datos = { texto: enlace.textContent.trim(), href };
        if (!href) return falla(c, 'mensajeSinHref', datos);
        if (!href.startsWith('#')) {
          if (c.internos || c.contiene !== undefined) return falla(c, 'mensajeRuta', datos);
          continue;
        }
        const destino = href.length > 1 ? doc.getElementById(href.slice(1)) : null;
        if (!destino) return falla(c, 'mensajeSinDestino', datos);
        if (c.contiene !== undefined && !destino.textContent.includes(c.contiene))
          return falla(c, 'mensajeOtroDestino', datos);
      }
      return true;
    },
  },
  alternativo: {
    campos: ['selector'],
    comprobar: (doc, c) => {
      const imagenes = [...doc.querySelectorAll(c.selector)];
      if (!imagenes.length) return false;
      for (const imagen of imagenes) {
        const alt = (imagen.getAttribute('alt') ?? '').replace(/\s+/g, ' ').trim();
        const archivo = (imagen.getAttribute('src') ?? '').split(/[/\\]/).pop();
        const datos = { alt, archivo };
        if (!alt) return falla(c, 'mensajeVacio', datos);
        if (NOMBRE_DE_ARCHIVO.test(alt) || alt === archivo || (!/\s/.test(alt) && /[_.-]/.test(alt)))
          return falla(c, 'mensajeArchivo', datos);
        if (PREFIJO_REDUNDANTE.test(alt)) return falla(c, 'mensajePrefijo', datos);
        if (alt.length < (c.minimo ?? MINIMO_DEL_ALT)) return falla(c, 'mensajeCorto', datos);
      }
      return true;
    },
  },
  clic: {
    campos: ['selector', 'objetivo', 'contiene'],
    comprobar: (doc, c) => {
      const elemento = doc.querySelector(c.selector);
      if (!elemento) return false;
      elemento.click();
      return coincideTexto(doc.querySelector(c.objetivo), c);
    },
  },
  estilo: {
    campos: ['selector', 'propiedad', 'valor'],
    comprobar: (doc, c, ventana) => {
      const elemento = doc.querySelector(c.selector);
      if (!elemento) return false;
      return ventana.getComputedStyle(elemento).getPropertyValue(c.propiedad).trim() === c.valor;
    },
  },
  contenedor: {
    campos: ['selector', 'contiene', 'etiqueta'],
    comprobar: (doc, c) => {
      const elemento = [...doc.querySelectorAll(c.selector)].find((e) => e.textContent.includes(c.contiene));
      return elemento?.parentElement?.closest('article, section, div')?.localName === c.etiqueta;
    },
  },
};

export function validarCriterio(criterio) {
  const plantilla = plantillas[criterio.tipo];
  if (!plantilla) return `tipo de criterio desconocido: ${criterio.tipo}`;
  if (!criterio.mensaje) return `el criterio ${criterio.tipo} no tiene mensaje`;
  const faltan = plantilla.campos.filter((campo) => criterio[campo] === undefined);
  if (faltan.length) return `al criterio ${criterio.tipo} le faltan: ${faltan.join(', ')}`;
  if (plantilla.alguno && !plantilla.alguno.some((campo) => criterio[campo] !== undefined))
    return `al criterio ${criterio.tipo} le falta uno de: ${plantilla.alguno.join(', ')}`;
  return null;
}

export function evaluar(documento, criterios, ventana = documento.defaultView) {
  const resultados = criterios.map((criterio) => {
    const plantilla = plantillas[criterio.tipo];
    if (!plantilla) throw new Error(`Tipo de criterio desconocido: ${criterio.tipo}`);
    const salida = plantilla.comprobar(documento, criterio, ventana);
    const explicado = typeof salida === 'string';
    return {
      criterio,
      cumple: !explicado && Boolean(salida),
      mensaje: explicado ? salida : criterio.mensaje,
    };
  });
  return { aprobado: resultados.every((r) => r.cumple), resultados };
}
