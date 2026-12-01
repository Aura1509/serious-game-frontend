import { describe, expect, it } from 'vitest';
import { evaluar } from '../src/evaluador/plantillas.js';
import { componerRetroalimentacion } from '../src/retroalimentacion/mensajes.js';
import { cargarBanco } from '../src/retos/banco.js';

const h2 = cargarBanco().get('H2');
const solucion = h2.solucion.html;
const criterios = h2.partes.flatMap((p) => p.criterios);
const mensaje = (condicion) => criterios.find(condicion).mensaje;
const grupo = (nombre) => mensaje((c) => c.grupo === nombre);

function revisar(html) {
  const documento = new DOMParser().parseFromString(
    `<!doctype html><html><body>${html}</body></html>`,
    'text/html',
  );
  return componerRetroalimentacion(evaluar(documento, criterios), [], h2.partes[0].exito);
}

const cambiar = (html, reemplazos) =>
  reemplazos.reduce((texto, [antes, despues]) => texto.replace(antes, despues), html);

describe('reto H2: la receta del champús', () => {
  it('tiene una parte con teoría, ejemplo, tres pistas y la cafetería en texto plano', () => {
    expect(h2.partes).toHaveLength(1);
    expect(h2.partes[0].pistas).toHaveLength(3);
    expect(h2.partes[0].ejemplo.antes).toContain('<ul>');
    expect(h2.partes[0].ejemplo.despues).toContain('<ol>');
    expect(h2.base.html).not.toMatch(/<(h1|h2|ul|ol|li)\b/);
    expect(h2.base.html).toContain('champús');
  });

  it('la base en párrafos recibe un mensaje por el título, la sección, los ingredientes y los pasos', () => {
    const { aprobado, mensajes } = revisar(h2.base.html);
    expect(aprobado).toBe(false);
    expect(mensajes).toEqual([grupo('titulo'), grupo('seccion'), grupo('ingredientes'), grupo('pasos')]);
  });

  it('acepta la solución esperada y otras equivalentes', () => {
    expect(revisar(solucion)).toEqual({ aprobado: true, mensajes: [h2.partes[0].exito] });
    const sinH3 = solucion.replace(/<h3>(.*?)<\/h3>/g, '<p>$1</p>');
    expect(revisar(sinH3).aprobado).toBe(true);
    const enUnaLinea = solucion.replace(/\n\s*/g, '');
    expect(revisar(enUnaLinea).aprobado).toBe(true);
    const otroOrdenDeIngredientes = cambiar(solucion, [
      ['<li>Maíz cocido</li>', '<li>Piña</li>'],
      ['<li>Lulo</li>\n      <li>Piña</li>', '<li>Lulo</li>\n      <li>Maíz cocido</li>'],
    ]);
    expect(revisar(otroOrdenDeIngredientes).aprobado).toBe(true);
  });

  it('avisa si hay dos h1 o si el h1 no es el título de la página', () => {
    const dosH1 = solucion.replace('<h2>Cafetería', '<h1>Cafetería').replace('champús</h2>', 'champús</h1>');
    expect(revisar(dosH1).mensajes).toEqual([
      mensaje((c) => c.selector === 'h1' && c.maximo === 1),
      grupo('seccion'),
    ]);
    const recetaComoH1 = cambiar(solucion, [
      ['<h1>Cartelera de la Facultad de Ingeniería</h1>', '<p>Cartelera de la Facultad de Ingeniería</p>'],
      ['<h2>Cafetería', '<h1>Cafetería'],
      ['champús</h2>', 'champús</h1>'],
    ]);
    expect(revisar(recetaComoH1).mensajes).toEqual([
      mensaje((c) => c.selector === 'h1' && c.contiene === 'Cartelera'),
      grupo('seccion'),
    ]);
  });

  it('explica por qué los ingredientes van en ul y los pasos en ol', () => {
    const todoEnOl = solucion.replace('<ul>', '<ol>').replace('</ul>', '</ol>');
    expect(revisar(todoEnOl).mensajes).toEqual([
      grupo('ingredientes'),
      mensaje((c) => c.selector === '.cafeteria ol' && c.maximo === 1),
    ]);
    const todoEnUl = solucion.replace('<ol>', '<ul>').replace('</ol>', '</ul>');
    expect(revisar(todoEnUl).mensajes).toEqual([
      grupo('pasos'),
      mensaje((c) => c.selector === '.cafeteria ul' && c.maximo === 1),
    ]);
    const intercambiadas = cambiar(solucion, [
      ['<ul>', '<ol>'],
      ['</ul>', '</ol>'],
      ['<ol>\n      <li>Cocina', '<ul>\n      <li>Cocina'],
      ['frío.</li>\n    </ol>', 'frío.</li>\n    </ul>'],
    ]);
    expect(revisar(intercambiadas).mensajes).toEqual([
      mensaje((c) => c.selector === '.cafeteria ul' && c.contiene === 'Lulo'),
      mensaje((c) => c.selector === '.cafeteria ol' && c.contiene === 'Cocina el maíz'),
    ]);
  });

  it('explica que si los pasos se desordenan el champús sale mal', () => {
    const desordenados = cambiar(solucion, [
      ['<li>Cocina el maíz hasta que se abra.</li>', '<li>Sirve bien frío.</li>'],
      [
        '<li>Agrega el lulo y la piña picados.</li>\n      <li>Sirve bien frío.</li>',
        '<li>Agrega el lulo y la piña picados.</li>\n      <li>Cocina el maíz hasta que se abra.</li>',
      ],
    ]);
    expect(revisar(desordenados).mensajes).toEqual([mensaje((c) => c.tipo === 'orden')]);
  });

  it('avisa si un li queda fuera de una lista o si falta un ingrediente', () => {
    const liSuelto = solucion.replace('<h3>Ingredientes</h3>', '<li>Ingredientes</li>');
    expect(revisar(liSuelto).mensajes).toEqual([mensaje((c) => c.tipo === 'no-existe')]);
    const sinPanela = solucion.replace('<li>Panela</li>', '<p>Panela</p>');
    expect(revisar(sinPanela).mensajes).toEqual([mensaje((c) => c.selector === '.cafeteria ul li')]);
  });
});
