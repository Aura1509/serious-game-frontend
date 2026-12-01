import { afterEach, describe, expect, it, vi } from 'vitest';
import { detenerLectura, leerEnVozAlta, transcribir } from '../src/ejecucion/lector.js';
import { evaluar } from '../src/evaluador/plantillas.js';
import { componerRetroalimentacion } from '../src/retroalimentacion/mensajes.js';
import { cargarBanco } from '../src/retos/banco.js';

const h4 = cargarBanco().get('H4');
const solucion = h4.solucion.html;
const criterios = h4.partes.flatMap((p) => p.criterios);
const alternativo = criterios.find((c) => c.tipo === 'alternativo');

function revisar(html) {
  const documento = new DOMParser().parseFromString(
    `<!doctype html><html><body>${html}</body></html>`,
    'text/html',
  );
  return componerRetroalimentacion(evaluar(documento, criterios), [], h4.partes[0].exito);
}

const conAlt = (alt) =>
  h4.base.html.replace('<img src="plazoleta.svg"', `<img src="plazoleta.svg" alt="${alt}"`);

describe('reto H4: dale voz a la foto', () => {
  it('está en el aula 3, pide la lectura en voz alta y su base tiene la foto sin alt', () => {
    expect(h4.lugar).toBe('Edificio HTML · Piso 3 · Aula 3');
    expect(h4.lectura).toBe(true);
    expect(h4.partes).toHaveLength(1);
    expect(h4.partes[0].pistas).toHaveLength(3);
    expect(h4.base.html).toContain('<img src="plazoleta.svg"');
    expect(h4.base.html).not.toContain('alt=');
    expect(h4.partes[0].exito).toContain('respuesta modelo');
  });

  it('la base sin alt recibe un solo mensaje que dice que el lector solo oye «imagen»', () => {
    const { aprobado, mensajes } = revisar(h4.base.html);
    expect(aprobado).toBe(false);
    expect(mensajes).toEqual([alternativo.mensajeVacio]);
    expect(revisar(conAlt('')).mensajes).toEqual([alternativo.mensajeVacio]);
  });

  it('acepta la solución esperada y cualquier descripción equivalente', () => {
    expect(revisar(solucion)).toEqual({ aprobado: true, mensajes: [h4.partes[0].exito] });
    expect(revisar(conAlt('Una banca sobre el césped frente a la cúpula de vidrio')).aprobado).toBe(true);
    expect(revisar(conAlt('Árboles y una banca en la plazoleta de la Facultad')).aprobado).toBe(true);
    const altEnOtraLinea = solucion.replace(' alt="', '\n      alt="');
    expect(revisar(altEnOtraLinea).aprobado).toBe(true);
  });

  it('señala el problema concreto: nombre de archivo, «imagen de» o un alt muy corto', () => {
    expect(revisar(conAlt('plazoleta.svg')).mensajes).toEqual([
      alternativo.mensajeArchivo.replace('{alt}', 'plazoleta.svg'),
    ]);
    expect(revisar(conAlt('Imagen de la plazoleta con árboles y una banca')).mensajes).toEqual([
      alternativo.mensajePrefijo,
    ]);
    expect(revisar(conAlt('Foto de la plazoleta')).mensajes).toEqual([alternativo.mensajePrefijo]);
    expect(revisar(conAlt('La plazoleta')).mensajes).toEqual([
      alternativo.mensajeCorto.replace('{alt}', 'La plazoleta'),
    ]);
  });

  it('avisa si la foto desaparece de la cartelera', () => {
    const sinFoto = h4.base.html.replace(/<img[^>]*>/, '');
    expect(revisar(sinFoto).mensajes).toEqual([criterios[0].mensaje]);
  });
});

describe('lector de pantalla del tablero', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('lee las regiones, los títulos, los enlaces y dice solo «imagen» cuando no hay alt', () => {
    expect(transcribir(h4.base.html)).toEqual([
      'Banner',
      'Título de nivel 1: Cartelera de la Facultad de Ingeniería',
      'Navegación',
      'Enlace: Plazoleta',
      'Enlace: Contacto',
      'Contenido principal',
      'Sección',
      'Título de nivel 2: Así quedó la plazoleta',
      'Imagen',
      'La plazoleta reabrió esta semana con su jardín renovado. Pasa a conocerla a la salida de clase.',
      'Información de contacto',
      'Contacto: oficina 101, edificio de Ingeniería.',
    ]);
  });

  it('con alt describe la imagen y con listas cuenta sus elementos', () => {
    const lineas = transcribir(solucion);
    expect(lineas).toContain(
      'Imagen: La plazoleta de la Facultad: una banca sobre el césped, árboles a los lados y la cúpula de vidrio al fondo',
    );
    expect(transcribir('<img src="a.svg" alt="">')).toEqual(['Imagen']);
    expect(transcribir('<ul><li>Lulo</li><li>Piña</li></ul><ol><li>Cocina</li><li>Sirve</li></ol>')).toEqual([
      'Lista de 2 elementos',
      'Lulo',
      'Piña',
      'Lista numerada de 2 elementos',
      '1. Cocina',
      '2. Sirve',
    ]);
    expect(
      transcribir('<article><header><h2>Noticia</h2></header><p>Hola <strong>mundo</strong></p></article>'),
    ).toEqual(['Artículo', 'Título de nivel 2: Noticia', 'Hola mundo']);
    expect(transcribir('<a>Sin destino</a><button>Reservar</button>Texto suelto')).toEqual([
      'Sin destino',
      'Botón: Reservar',
      'Texto suelto',
    ]);
    expect(transcribir('')).toEqual(['Página en blanco']);
  });

  it('sin voz en el navegador solo entrega la transcripción', () => {
    expect(leerEnVozAlta(['Imagen'])).toBe(false);
    expect(() => detenerLectura()).not.toThrow();
  });

  it('con voz lee línea por línea, avisa cuál suena y cuándo termina', () => {
    const dichas = [];
    class Frase {
      constructor(texto) {
        this.texto = texto;
      }
    }
    const sintesis = {
      cancel: vi.fn(),
      getVoices: () => [{ lang: 'en-US' }, { lang: 'es_CO', name: 'Sabina' }],
      speak: (frase) => {
        dichas.push(frase);
        frase.onstart?.();
        frase.onend?.();
      },
    };
    vi.stubGlobal('speechSynthesis', sintesis);
    vi.stubGlobal('SpeechSynthesisUtterance', Frase);
    const vistas = [];
    let terminado = false;
    const hablo = leerEnVozAlta(['Banner', 'Imagen'], {
      alLinea: (i) => vistas.push(i),
      alTerminar: () => {
        terminado = true;
      },
    });
    expect(hablo).toBe(true);
    expect(sintesis.cancel).toHaveBeenCalled();
    expect(dichas.map((frase) => frase.texto)).toEqual(['Banner', 'Imagen']);
    expect(dichas[0].voice.name).toBe('Sabina');
    expect(dichas[0].lang).toBe('es_CO');
    expect(vistas).toEqual([0, 1]);
    expect(terminado).toBe(true);
  });

  it('detener corta la lectura y no sigue con las líneas que faltaban', () => {
    const dichas = [];
    const sintesis = {
      cancel: vi.fn(),
      getVoices: () => [],
      speak: (frase) => {
        dichas.push(frase);
      },
    };
    vi.stubGlobal('speechSynthesis', sintesis);
    vi.stubGlobal('SpeechSynthesisUtterance', class {});
    let terminado = false;
    leerEnVozAlta(['Uno', 'Dos'], {
      alTerminar: () => {
        terminado = true;
      },
    });
    expect(dichas).toHaveLength(1);
    expect(dichas[0].lang).toBe('es-CO');
    detenerLectura();
    dichas[0].onerror();
    dichas[0].onend();
    expect(dichas).toHaveLength(1);
    expect(terminado).toBe(false);
    expect(sintesis.cancel).toHaveBeenCalledTimes(2);
  });
});
