import { describe, expect, it } from 'vitest';
import { evaluar, validarCriterio } from '../src/evaluador/plantillas.js';
import { componerRetroalimentacion } from '../src/retroalimentacion/mensajes.js';

const documentoCon = (html) =>
  new DOMParser().parseFromString(`<!doctype html><html><body>${html}</body></html>`, 'text/html');

describe('evaluador por plantillas', () => {
  it('comprueba que un elemento exista o no exista', () => {
    const existe = { tipo: 'existe', selector: 'nav a', mensaje: '' };
    const noExiste = { tipo: 'no-existe', selector: 'section > a', mensaje: '' };
    expect(evaluar(documentoCon('<nav><a href="#a">A</a></nav>'), [existe, noExiste]).aprobado).toBe(true);
    expect(evaluar(documentoCon('<section><a href="#a">A</a></section>'), [noExiste]).aprobado).toBe(false);
  });

  it('comprueba estilos calculados', () => {
    document.body.innerHTML = '<p id="aviso" style="color: rgb(255, 0, 0)">Aviso</p>';
    const criterio = {
      tipo: 'estilo',
      selector: '#aviso',
      propiedad: 'color',
      valor: 'rgb(255, 0, 0)',
      mensaje: '',
    };
    expect(evaluar(document, [criterio], window).aprobado).toBe(true);
  });

  it('comprueba en qué contenedor quedó un bloque', () => {
    const criterio = {
      tipo: 'contenedor',
      selector: 'h2',
      contiene: 'Noticia',
      etiqueta: 'article',
      mensaje: '',
    };
    const aprueba = (html) => evaluar(documentoCon(html), [criterio]).aprobado;
    expect(aprueba('<main><article><header><h2>Noticia</h2></header></article></main>')).toBe(true);
    expect(aprueba('<main><section><h2>Noticia</h2></section></main>')).toBe(false);
    expect(aprueba('<main><article><h2>Otra</h2></article></main>')).toBe(false);
  });

  it('detecta criterios mal declarados', () => {
    expect(validarCriterio({ tipo: 'existe', selector: 'nav', mensaje: 'Falta nav.' })).toBeNull();
    expect(validarCriterio({ tipo: 'contenedor', selector: 'h2', mensaje: 'x' })).toMatch(
      /contiene, etiqueta/,
    );
    expect(validarCriterio({ tipo: 'existe', selector: 'nav' })).toMatch(/no tiene mensaje/);
    expect(validarCriterio({ tipo: 'inventado', mensaje: 'x' })).toMatch(/desconocido/);
  });
});

describe('tipos de criterio cantidad, orden, ancla y alternativo', () => {
  const aprueba = (html, criterio) => evaluar(documentoCon(html), [criterio]).aprobado;
  const mensajeDe = (html, criterio) => evaluar(documentoCon(html), [criterio]).resultados[0].mensaje;

  it('cantidad acepta un valor exacto, un mínimo o un máximo', () => {
    const tresLi = '<ul><li>a</li><li>b</li><li>c</li></ul>';
    expect(aprueba(tresLi, { tipo: 'cantidad', selector: 'li', valor: 3, mensaje: '' })).toBe(true);
    expect(aprueba(tresLi, { tipo: 'cantidad', selector: 'li', valor: 2, mensaje: '' })).toBe(false);
    expect(aprueba(tresLi, { tipo: 'cantidad', selector: 'li', minimo: 3, mensaje: '' })).toBe(true);
    expect(aprueba(tresLi, { tipo: 'cantidad', selector: 'li', minimo: 4, mensaje: '' })).toBe(false);
    expect(aprueba(tresLi, { tipo: 'cantidad', selector: 'li', maximo: 3, mensaje: '' })).toBe(true);
    expect(aprueba(tresLi, { tipo: 'cantidad', selector: 'li', maximo: 2, mensaje: '' })).toBe(false);
    expect(aprueba('<p>sin h1</p>', { tipo: 'cantidad', selector: 'h1', maximo: 1, mensaje: '' })).toBe(true);
    expect(validarCriterio({ tipo: 'cantidad', selector: 'h1', mensaje: 'x' })).toMatch(
      /valor, minimo, maximo/,
    );
    expect(validarCriterio({ tipo: 'cantidad', selector: 'h1', maximo: 1, mensaje: 'x' })).toBeNull();
  });

  it('texto se cumple si alguno de los elementos del selector contiene el fragmento', () => {
    const criterio = { tipo: 'texto', selector: 'li', contiene: 'Lulo', mensaje: '' };
    expect(aprueba('<ul><li>Piña</li><li>Lulo</li></ul>', criterio)).toBe(true);
    expect(aprueba('<ul><li>Piña</li><li>Maíz</li></ul>', criterio)).toBe(false);
    expect(aprueba('<p>Lulo</p>', criterio)).toBe(false);
    expect(aprueba('<ul><li>Piña</li><li> Lulo </li></ul>', { ...criterio, exacto: true })).toBe(true);
  });

  it('orden exige que los elementos contengan los textos en ese orden, aunque haya otros en medio', () => {
    const criterio = { tipo: 'orden', selector: 'ol li', textos: ['Cocina', 'Mezcla', 'Sirve'], mensaje: '' };
    expect(aprueba('<ol><li>Cocina el maíz</li><li>Mezcla</li><li>Sirve frío</li></ol>', criterio)).toBe(
      true,
    );
    expect(
      aprueba('<ol><li>Cocina</li><li>Prepara el melado</li><li>Mezcla</li><li>Sirve</li></ol>', criterio),
    ).toBe(true);
    expect(aprueba('<ol><li>Mezcla</li><li>Cocina</li><li>Sirve</li></ol>', criterio)).toBe(false);
    expect(aprueba('<ol><li>Cocina</li><li>Sirve</li></ol>', criterio)).toBe(false);
    expect(aprueba('<ul><li>Cocina</li><li>Mezcla</li><li>Sirve</li></ul>', criterio)).toBe(false);
    expect(validarCriterio({ tipo: 'orden', selector: 'li', mensaje: 'x' })).toMatch(/textos/);
  });

  it('ancla distingue un enlace sin href, una ruta a otro archivo, un ancla sin destino y otro destino', () => {
    const criterio = {
      tipo: 'ancla',
      selector: 'nav a',
      internos: true,
      contiene: 'Agenda',
      mensaje: 'generico',
      mensajeSinHref: 'sin href: {texto}',
      mensajeRuta: 'ruta: {texto} {href}',
      mensajeSinDestino: 'sin destino: {href}',
      mensajeOtroDestino: 'otro destino: {href}',
    };
    const pagina = (enlace) =>
      `<nav>${enlace}</nav><section id="agenda"><h2>Agenda</h2></section><footer id="pie">Pie</footer>`;
    expect(aprueba(pagina('<a href="#agenda">Agenda</a>'), criterio)).toBe(true);
    expect(mensajeDe(pagina('<a>Agenda</a>'), criterio)).toBe('sin href: Agenda');
    expect(mensajeDe(pagina('<a href=" ">Agenda</a>'), criterio)).toBe('sin href: Agenda');
    expect(mensajeDe(pagina('<a href="agenda">Agenda</a>'), criterio)).toBe('ruta: Agenda agenda');
    expect(mensajeDe(pagina('<a href="#agend">Agenda</a>'), criterio)).toBe('sin destino: #agend');
    expect(mensajeDe(pagina('<a href="#">Agenda</a>'), criterio)).toBe('sin destino: #');
    expect(mensajeDe(pagina('<a href="#pie">Agenda</a>'), criterio)).toBe('otro destino: #pie');
    expect(mensajeDe(pagina('<p>Sin enlaces</p>'), criterio)).toBe('generico');
    expect(mensajeDe(pagina('<a>Agenda</a>'), { ...criterio, mensajeSinHref: undefined })).toBe('generico');
  });

  it('ancla revisa solo el enlace con ese rótulo y deja pasar rutas externas si no se piden internos', () => {
    const base = { tipo: 'ancla', selector: 'a', mensaje: 'falla' };
    const pagina = '<a href="https://univalle.edu.co">Univalle</a><a href="#x">Contacto</a><a>Agenda</a>';
    expect(aprueba(pagina, { ...base, rotulo: 'Univalle' })).toBe(true);
    expect(aprueba(pagina, { ...base, rotulo: 'Univalle', internos: true })).toBe(false);
    expect(aprueba(pagina, { ...base, rotulo: 'Contacto' })).toBe(false);
    expect(aprueba(`${pagina}<p id="x">x</p>`, { ...base, rotulo: 'Contacto' })).toBe(true);
    expect(aprueba(pagina, { ...base, rotulo: 'Agenda' })).toBe(false);
    expect(aprueba(pagina, { ...base, rotulo: 'Nadie' })).toBe(false);
  });

  it('alternativo explica si el alt falta, parece un archivo, empieza por imagen de o es muy corto', () => {
    const criterio = {
      tipo: 'alternativo',
      selector: 'img',
      minimo: 15,
      mensaje: 'generico',
      mensajeVacio: 'vacío',
      mensajeArchivo: 'archivo: {alt}',
      mensajePrefijo: 'prefijo: {alt}',
      mensajeCorto: 'corto: {alt} ({archivo})',
    };
    const foto = (atributos) => `<img src="fotos/plazoleta.svg" ${atributos}>`;
    expect(aprueba(foto('alt="Una banca sobre el césped y la cúpula de vidrio"'), criterio)).toBe(true);
    expect(mensajeDe(foto(''), criterio)).toBe('vacío');
    expect(mensajeDe(foto('alt=""'), criterio)).toBe('vacío');
    expect(mensajeDe(foto('alt="   "'), criterio)).toBe('vacío');
    expect(mensajeDe(foto('alt="plazoleta.svg"'), criterio)).toBe('archivo: plazoleta.svg');
    expect(mensajeDe(foto('alt="foto_plazoleta"'), criterio)).toBe('archivo: foto_plazoleta');
    expect(mensajeDe(foto('alt="DSC_0042.JPG"'), criterio)).toBe('archivo: DSC_0042.JPG');
    expect(mensajeDe(foto('alt="Imagen de la plazoleta con árboles"'), criterio)).toBe(
      'prefijo: Imagen de la plazoleta con árboles',
    );
    expect(mensajeDe(foto('alt="foto de la plazoleta y la cúpula"'), criterio)).toBe(
      'prefijo: foto de la plazoleta y la cúpula',
    );
    expect(mensajeDe(foto('alt="Plazoleta"'), criterio)).toBe('corto: Plazoleta (plazoleta.svg)');
    expect(mensajeDe('<p>Sin imagen</p>', criterio)).toBe('generico');
    expect(aprueba(foto('alt="Plazoleta"'), { ...criterio, minimo: 5 })).toBe(true);
    expect(aprueba(foto('alt="Una banca"'), { ...criterio, minimo: undefined })).toBe(false);
    expect(aprueba(foto('alt="Una banca al sol"'), { ...criterio, minimo: undefined })).toBe(true);
    expect(aprueba(`${foto('alt="Una banca sobre el césped"')}<img src="b.png">`, criterio)).toBe(false);
  });

  it('la retroalimentación usa el mensaje concreto del criterio cuando lo hay', () => {
    const criterio = { tipo: 'alternativo', selector: 'img', mensaje: 'generico', mensajeVacio: 'vacío' };
    const resultado = evaluar(documentoCon('<img src="a.png">'), [criterio]);
    expect(resultado.aprobado).toBe(false);
    expect(componerRetroalimentacion(resultado).mensajes).toEqual(['vacío']);
  });
});
