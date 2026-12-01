import { describe, expect, it } from 'vitest';
import { consejoPedido } from '../src/asistente/guion.js';
import {
  conRecursos,
  construirDocumento,
  ESTILO_ETIQUETAS,
  mostrarVistaPrevia,
} from '../src/ejecucion/sandbox.js';
import { puntoDelReto } from '../src/escena/interacciones.js';
import { ORDEN_DE_MEDALLAS } from '../src/logros/logros.js';
import { PUNTO_CUPULA, palabrasDelPremio, proximoPaso, siguienteReto } from '../src/logros/recorrido.js';

const TODO_HTML = ['H1', 'H2', 'H3', 'H4', 'HF'];

function iframeDePrueba() {
  const iframe = new EventTarget();
  const cargados = [];
  iframe.atributos = {};
  iframe.setAttribute = (nombre, valor) => {
    iframe.atributos[nombre] = valor;
  };
  Object.defineProperty(iframe, 'srcdoc', {
    set: (valor) => {
      cargados.push(valor);
    },
  });
  return { iframe, cargados };
}

describe('después de cada reto', () => {
  it('el siguiente reto es el primero sin medalla, en el orden de los edificios', () => {
    expect(siguienteReto([])).toBe('H1');
    expect(siguienteReto(['H1'])).toBe('H2');
    expect(siguienteReto(TODO_HTML)).toBe('C1');
    expect(siguienteReto(ORDEN_DE_MEDALLAS)).toBeNull();
  });

  it('el robot dice qué se ganó y explica cómo se consiguen las llaves', () => {
    const primera = palabrasDelPremio({ tipo: 'medalla', id: 'H1', repetido: false }, ['H1']);
    expect(primera).toContain('¡Ganaste la Medalla Semántica!');
    expect(primera).toContain('Llevas 1 de 5 medallas del edificio HTML');
    expect(primera).toContain('llave de estructura, que abre el edificio CSS');
    expect(primera).toContain('cartelera de la cúpula');
    expect(palabrasDelPremio({ tipo: 'medalla', id: 'H1', repetido: true }, ['H1'])).toContain('Ya tenías');
    expect(palabrasDelPremio({ tipo: 'medalla', id: 'HF', repetido: false }, TODO_HTML)).toContain(
      'Ya tienes las 5 medallas del edificio HTML',
    );
    expect(palabrasDelPremio({ tipo: 'llave', id: 'HTML' }, TODO_HTML)).toContain('se abre el edificio CSS');
    expect(palabrasDelPremio({ tipo: 'llave', id: 'GENAI' }, ORDEN_DE_MEDALLAS)).toContain('cuatro llaves');
  });

  it('lleva al siguiente reto si ya está en el juego y, si no, a la cartelera de la cúpula', () => {
    const disponibles = { H1: 'INT_HTML_Aula_A1', H2: 'INT_HTML_Aula_A2' };
    const conH2 = proximoPaso(['H1'], (id) => disponibles[id] ?? null);
    expect(conH2.punto).toBe('INT_HTML_Aula_A2');
    expect(conH2.robot).toContain('Tu siguiente reto es el H2');
    const sinH2 = proximoPaso(['H1'], (id) => (id === 'H1' ? disponibles.H1 : null));
    expect(sinH2.id).toBe('H2');
    expect(sinH2.punto).toBe(PUNTO_CUPULA);
    expect(sinH2.robot).toContain('todavía no está en este prototipo');
    expect(sinH2.objetivo).toContain('cúpula');
    expect(proximoPaso(ORDEN_DE_MEDALLAS).id).toBeNull();
    expect(puntoDelReto('H1')).toBe('INT_HTML_Aula_A1');
    expect(puntoDelReto('HF')).toBe('INT_HTML_Examen');
  });

  it('recorre las aulas del edificio HTML: H2 y H3 en el aula 2 y H4 en el aula 3', () => {
    expect(puntoDelReto('H2')).toBe('INT_HTML_Aula_A2');
    expect(puntoDelReto('H3')).toBe('INT_HTML_Aula_A2');
    expect(puntoDelReto('H4')).toBe('INT_HTML_Aula_A3');
    const trasH1 = proximoPaso(['H1'], puntoDelReto);
    expect(trasH1).toMatchObject({ id: 'H2', punto: 'INT_HTML_Aula_A2' });
    expect(trasH1.objetivo).toContain('«La receta del champús»');
    const trasH2 = proximoPaso(['H1', 'H2'], puntoDelReto);
    expect(trasH2).toMatchObject({ id: 'H3', punto: 'INT_HTML_Aula_A2' });
    const trasH3 = proximoPaso(['H1', 'H2', 'H3'], puntoDelReto);
    expect(trasH3).toMatchObject({ id: 'H4', punto: 'INT_HTML_Aula_A3' });
    expect(trasH3.robot).toContain('«Dale voz a la foto»');
    const trasH4 = proximoPaso(['H1', 'H2', 'H3', 'H4'], puntoDelReto);
    expect(trasH4).toMatchObject({ id: 'HF', punto: 'INT_HTML_Examen' });
    const trasHF = proximoPaso(TODO_HTML, puntoDelReto, (clave) => `INT_${clave}_Puerta`);
    expect(trasHF).toMatchObject({ id: 'C1', punto: 'INT_CSS_Puerta' });
    expect(trasHF.robot).toContain('El edificio CSS ya está abierto');
    expect(proximoPaso(TODO_HTML, puntoDelReto)).toMatchObject({ id: 'C1', punto: PUNTO_CUPULA });
    expect(
      proximoPaso(
        ['H1', 'H2', 'H3', 'H4'],
        () => null,
        (clave) => `INT_${clave}_Puerta`,
      ).punto,
    ).toBe('INT_HTML_Puerta');
    expect(proximoPaso(['H2', 'H3'], puntoDelReto)).toMatchObject({ id: 'H1', punto: 'INT_HTML_Aula_A1' });
  });

  it('con R el robot recuerda el siguiente paso y señala el camino', () => {
    const consejo = consejoPedido({ info: null, superado: true, siguiente: 'Ve a la cúpula.' });
    expect(consejo).toMatchObject({ texto: 'Ve a la cúpula.', gesto: 'senalar' });
  });
});

describe('vista previa del tablero', () => {
  it('los enlaces con # se quedan en la cartelera y las etiquetas solo van en la vista previa', () => {
    const conEtiquetas = construirDocumento({ html: '<nav></nav>' }, { etiquetas: true });
    const sinEtiquetas = construirDocumento({ html: '<nav></nav>' });
    expect(conEtiquetas).toContain('<base href="about:srcdoc">');
    expect(sinEtiquetas).toContain('<base href="about:srcdoc">');
    expect(conEtiquetas).toContain(ESTILO_ETIQUETAS);
    expect(sinEtiquetas).not.toContain(ESTILO_ETIQUETAS);
    for (const texto of ['<header> · banner', '<nav> · navegación', '<div> · sin significado'])
      expect(ESTILO_ETIQUETAS).toContain(JSON.stringify(texto));
  });

  it('las imagenes con ruta relativa se sirven desde la carpeta retos del juego', () => {
    expect(conRecursos('<img src="afiche.svg" alt="">')).toMatch(
      /src="https?:\/\/[^"]+\/retos\/afiche\.svg"/,
    );
    expect(conRecursos('<img src="data:image/png;base64,AA">')).toContain('src="data:image/png;base64,AA"');
    expect(conRecursos('<img src="https://ejemplo.test/a.png">')).toContain(
      'src="https://ejemplo.test/a.png"',
    );
    expect(construirDocumento({ html: '<img src="a.svg">' })).toMatch(/\/retos\/a\.svg/);
  });

  it('carga la cartelera sin scripts y la vuelve a cargar si un enlace la saca a otra página', () => {
    const { iframe, cargados } = iframeDePrueba();
    mostrarVistaPrevia(iframe, { html: '<p>Cartelera</p>' });
    expect(iframe.atributos.sandbox).toBe('allow-same-origin');
    expect(cargados).toHaveLength(1);
    expect(cargados[0]).not.toContain('<script');
    iframe.dispatchEvent(new Event('load'));
    expect(cargados).toHaveLength(1);
    iframe.dispatchEvent(new Event('load'));
    expect(cargados).toHaveLength(2);
    expect(cargados[1]).toBe(cargados[0]);
    iframe.dispatchEvent(new Event('load'));
    expect(cargados).toHaveLength(2);
  });
});
