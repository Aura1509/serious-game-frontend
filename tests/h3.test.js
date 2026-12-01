import { describe, expect, it } from 'vitest';
import { evaluar } from '../src/evaluador/plantillas.js';
import { componerRetroalimentacion } from '../src/retroalimentacion/mensajes.js';
import { cargarBanco } from '../src/retos/banco.js';

const h3 = cargarBanco().get('H3');
const solucion = h3.solucion.html;
const criterios = h3.partes.flatMap((p) => p.criterios);
const ancla = (rotulo) => criterios.find((c) => c.tipo === 'ancla' && c.rotulo === rotulo);

function revisar(html) {
  const documento = new DOMParser().parseFromString(
    `<!doctype html><html><body>${html}</body></html>`,
    'text/html',
  );
  return componerRetroalimentacion(evaluar(documento, criterios), [], h3.partes[0].exito);
}

describe('reto H3: el menú roto', () => {
  it('es el complemento del aula 2 y su base tiene los tres enlaces dañados', () => {
    expect(h3.complemento).toBe(true);
    expect(h3.lugar).toBe('Edificio HTML · Piso 2 · Aula 2');
    expect(h3.partes).toHaveLength(1);
    expect(h3.partes[0].pistas).toHaveLength(3);
    expect(h3.base.html).toContain('<a>Noticias</a>');
    expect(h3.base.html).toContain('<a href="agenda">Agenda</a>');
    expect(h3.base.html).toContain('<a href="#contacto">Contacto</a>');
    expect(h3.base.html).not.toContain('id="contacto"');
    expect(h3.base.css).toContain(':target');
  });

  it('la base recibe un mensaje por cada enlace, con la pregunta del robot en el que no tiene href', () => {
    const { aprobado, mensajes } = revisar(h3.base.html);
    expect(aprobado).toBe(false);
    expect(mensajes).toHaveLength(3);
    expect(mensajes[0]).toContain('«Noticias» no tiene href');
    expect(mensajes[0]).toContain('¿A dónde voy?');
    expect(mensajes[1]).toContain('«Agenda» apunta a agenda');
    expect(mensajes[1]).toContain('destino no encontrado');
    expect(mensajes[2]).toContain('«Contacto» apunta a #contacto');
    expect(mensajes[2]).toContain('id="contacto"');
  });

  it('acepta la solución esperada y otras equivalentes', () => {
    expect(revisar(solucion)).toEqual({ aprobado: true, mensajes: [h3.partes[0].exito] });
    const idEnElParrafo = solucion
      .replace('<footer id="contacto">', '<footer>')
      .replace('<p>Oficina 101', '<p id="contacto">Oficina 101');
    expect(revisar(idEnElParrafo).aprobado).toBe(true);
    const otrosIds = solucion
      .replace('href="#noticia"', 'href="#monitorias"')
      .replace('id="noticia"', 'id="monitorias"');
    expect(revisar(otrosIds).aprobado).toBe(true);
    const enlacesEnLista = solucion.replace(
      /<nav>[\s\S]*?<\/nav>/,
      '<nav><ul><li><a href="#noticia">Noticias</a></li><li><a href="#agenda">Agenda</a></li><li><a href="#contacto">Contacto</a></li></ul></nav>',
    );
    expect(revisar(enlacesEnLista).aprobado).toBe(true);
  });

  it('explica cada error frecuente con el enlace y la ruta que escribió el estudiante', () => {
    const idMalEscrito = solucion.replace('href="#agenda"', 'href="#agend"');
    expect(revisar(idMalEscrito).mensajes).toEqual([
      'El enlace «Agenda» apunta a #agend, pero ninguna sección tiene ese id: destino no encontrado. La sección de la agenda tiene id="agenda"; revisa cómo lo escribiste.',
    ]);
    const sinAlmohadilla = solucion.replace('href="#noticia"', 'href="noticia.html"');
    expect(revisar(sinAlmohadilla).mensajes).toEqual([
      ancla('Noticias').mensajeRuta.replace('{texto}', 'Noticias').replace('{href}', 'noticia.html'),
    ]);
    const idEnElEnlace = solucion
      .replace('<footer id="contacto">', '<footer>')
      .replace('<a href="#contacto">', '<a href="#contacto" id="contacto">');
    expect(revisar(idEnElEnlace).mensajes).toEqual([ancla('Contacto').mensajeOtroDestino]);
    const haciaLaAgenda = solucion.replace('href="#noticia"', 'href="#agenda"');
    expect(revisar(haciaLaAgenda).mensajes).toEqual([
      ancla('Noticias').mensajeOtroDestino.replace('{texto}', 'Noticias').replace('{href}', '#agenda'),
    ]);
  });

  it('avisa si el menú pierde un enlace o si uno se queda sin href', () => {
    const sinContacto = solucion.replace('<a href="#contacto">Contacto</a>', '');
    expect(revisar(sinContacto).mensajes).toEqual([
      criterios.find((c) => c.tipo === 'cantidad').mensaje,
      ancla('Contacto').mensaje,
    ]);
    const hrefVacio = solucion.replace('href="#agenda"', 'href=""');
    expect(revisar(hrefVacio).mensajes).toEqual([
      ancla('Agenda').mensajeSinHref.replace('{texto}', 'Agenda'),
    ]);
  });
});
