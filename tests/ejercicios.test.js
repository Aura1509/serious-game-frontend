import { describe, expect, it } from 'vitest';
import { JSDOM, VirtualConsole } from 'jsdom';
import * as THREE from 'three';
import { ASIGNACION, ejercicioDe } from '../src/ejercicios/asignacion.js';
import { cargarEjercicios, validarEjercicio } from '../src/ejercicios/banco.js';
import {
  conEjercicio,
  consejoDeEjercicio,
  consejoPedidoDeEjercicio,
  lineasDespues,
} from '../src/ejercicios/interaccion.js';
import { construirDocumento } from '../src/ejecucion/sandbox.js';
import { ESTUDIO, TODOS } from '../src/escena/conversaciones.js';
import { describirInteraccion } from '../src/escena/interacciones.js';
import { repartirUtiles, zonaDeEstudio } from '../src/escena/paisaje.js';
import { SILLAS_OCUPADAS } from '../src/escena/sillasOcupadas.js';
import { evaluar, validarCriterio } from '../src/evaluador/plantillas.js';
import { cargarProgreso } from '../src/progreso/guardado.js';
import { componerRetroalimentacion } from '../src/retroalimentacion/mensajes.js';

const ejercicios = [...cargarEjercicios().values()];
const [e1, e2, e3, e4, e5, e6] = ejercicios;
const sentados = ESTUDIO.filter((datos) => datos.tipo === 'sentada').map((datos) => datos.nombre);
const oraciones = (texto) => texto.split(/[.!?]+/).filter((o) => o.trim()).length;
const personaDe = (nombre) => `PERSONA_${TODOS.findIndex((datos) => datos.nombre === nombre)}`;

function revisar(ejercicio, codigo) {
  const pagina = construirDocumento({ ...ejercicio.base, [ejercicio.editable]: codigo });
  const { window } = new JSDOM(pagina, { runScripts: 'dangerously', virtualConsole: new VirtualConsole() });
  const resultado = evaluar(window.document, ejercicio.criterios, window);
  return componerRetroalimentacion(resultado, window.__errores ?? [], ejercicio.exito);
}

const documentoCon = (html) =>
  new DOMParser().parseFromString(`<!doctype html><html><body>${html}</body></html>`, 'text/html');

describe('banco de ejercicios', () => {
  it('carga seis ejercicios válidos, dos por tema y con repaso previo en JavaScript', () => {
    expect(ejercicios.map((e) => e.id)).toEqual(['E1', 'E2', 'E3', 'E4', 'E5', 'E6']);
    for (const ejercicio of ejercicios) expect(validarEjercicio(ejercicio)).toBeNull();
    expect(ejercicios.map((e) => e.tema)).toEqual(['html', 'html', 'css', 'css', 'js', 'js']);
    expect(ejercicios.map((e) => e.editable)).toEqual(ejercicios.map((e) => e.tema));
    expect(ejercicios.filter((e) => e.previo).map((e) => e.id)).toEqual(['E5', 'E6']);
  });

  it('la petición es corta y la consigna tiene cinco oraciones o menos (RNF-06)', () => {
    for (const ejercicio of ejercicios) {
      expect(oraciones(ejercicio.peticion), ejercicio.id).toBeLessThanOrEqual(3);
      expect(oraciones(ejercicio.consigna), ejercicio.id).toBeLessThanOrEqual(5);
    }
  });

  it('detecta ejercicios incompletos', () => {
    expect(validarEjercicio({ id: 'E9' })).toMatch(/le faltan/);
    expect(validarEjercicio({ ...e1, tema: 'php' })).toMatch(/tema/);
    expect(validarEjercicio({ ...e1, pista: '  ' })).toMatch(/pista/);
    expect(validarEjercicio({ ...e1, previo: 'sí' })).toMatch(/previo/);
    expect(validarEjercicio({ ...e1, base: { css: '' } })).toMatch(/capa html/);
    expect(validarEjercicio({ ...e1, criterios: [] })).toMatch(/al menos un criterio/);
    expect(validarEjercicio({ ...e1, criterios: [{ tipo: 'clic', mensaje: 'x' }] })).toMatch(/objetivo/);
  });

  it('la base no supera los criterios y la solución sí', () => {
    for (const ejercicio of ejercicios) {
      const base = revisar(ejercicio, ejercicio.base[ejercicio.editable]);
      expect(base.aprobado, ejercicio.id).toBe(false);
      expect(base.mensajes.length, ejercicio.id).toBeGreaterThan(0);
      const solucion = revisar(ejercicio, ejercicio.solucion);
      expect(solucion, ejercicio.id).toEqual({ aprobado: true, mensajes: [ejercicio.exito] });
    }
  });

  it('explica la causa del error de cada base con un solo mensaje por grupo', () => {
    expect(revisar(e1, e1.base.html).mensajes).toEqual([e1.criterios[1].mensaje]);
    expect(revisar(e2, e2.base.html).mensajes).toEqual([e2.criterios[1].mensaje]);
    expect(revisar(e3, e3.base.css).mensajes).toEqual([e3.criterios[0].mensaje]);
    expect(revisar(e4, e4.base.css).mensajes).toEqual([e4.criterios[0].mensaje, e4.criterios[1].mensaje]);
    expect(revisar(e5, e5.base.js).mensajes).toEqual([e5.criterios[0].mensaje]);
    expect(revisar(e6, e6.base.js).mensajes).toEqual([e6.criterios[1].mensaje]);
  });

  it('acepta soluciones equivalentes y rechaza atajos', () => {
    expect(revisar(e1, e1.solucion.replace('</li>\n</ul>', '</li></ul>')).aprobado).toBe(true);
    expect(revisar(e1, e1.solucion.replace('</ul>\n<h3>Lugar</h3>', '<h3>Lugar</h3>\n</ul>')).aprobado).toBe(
      false,
    );
    expect(revisar(e2, e2.solucion.replace(/alt="[^"]*"/, 'alt=""')).mensajes).toEqual([
      e2.criterios[1].mensaje,
    ]);
    expect(revisar(e3, e3.solucion.replace('#aviso', 'p#aviso')).aprobado).toBe(true);
    const conShorthand = e4.solucion.replace('background-color: #1a4fd6;', 'background: #1a4fd6;');
    expect(revisar(e4, conShorthand).aprobado).toBe(true);
    expect(revisar(e4, e4.solucion.replace('padding: 10px 20px;', 'padding: 10px;')).mensajes).toEqual([
      e4.criterios[2].mensaje,
    ]);
    expect(revisar(e5, e5.solucion.replace('return total;', 'return a + b;')).aprobado).toBe(true);
    expect(revisar(e5, e5.solucion.replace('return total;', 'return total + 10;')).aprobado).toBe(false);
    const fueraDelEvento = `${e6.base.js}\nmensaje.textContent = '¡Hola!';`;
    expect(revisar(e6, fueraDelEvento).mensajes).toEqual([e6.criterios[0].mensaje]);
  });

  it('avisa cuando el código del estudiante se detiene por un error', () => {
    expect(revisar(e6, 'boton.addEventListener();').mensajes[0]).toMatch(/^El código se detuvo/);
  });
});

describe('tipos de criterio atributo, clic y texto exacto', () => {
  it('atributo exige un valor no vacío en todos los elementos del selector', () => {
    const criterio = { tipo: 'atributo', selector: 'img', atributo: 'alt', mensaje: '' };
    const aprueba = (html) => evaluar(documentoCon(html), [criterio]).aprobado;
    expect(aprueba('<img src="a.png" alt="Afiche">')).toBe(true);
    expect(aprueba('<img src="a.png">')).toBe(false);
    expect(aprueba('<img src="a.png" alt="  ">')).toBe(false);
    expect(aprueba('<img src="a.png" alt="Afiche"><img src="b.png">')).toBe(false);
    expect(aprueba('<p>Sin imagen</p>')).toBe(false);
  });

  it('clic pulsa un elemento y luego compara el texto del objetivo', () => {
    const criterio = {
      tipo: 'clic',
      selector: '#saludar',
      objetivo: '#mensaje',
      contiene: 'Hola',
      mensaje: '',
    };
    document.body.innerHTML = '<p id="mensaje">Pulsa</p><button id="saludar">Saludar</button>';
    expect(evaluar(document, [criterio]).aprobado).toBe(false);
    document.querySelector('#saludar').addEventListener('click', () => {
      document.querySelector('#mensaje').textContent = '¡Hola!';
    });
    expect(evaluar(document, [criterio]).aprobado).toBe(true);
    expect(evaluar(document, [{ ...criterio, contiene: '¡Hola!', exacto: true }]).aprobado).toBe(true);
    expect(evaluar(document, [{ ...criterio, selector: '#nada' }]).aprobado).toBe(false);
  });

  it('texto compara el contenido completo cuando exacto es true', () => {
    const doc = documentoCon('<p id="total"> En total son 17 créditos. </p>');
    const parcial = { tipo: 'texto', selector: '#total', contiene: '7 créditos', mensaje: '' };
    expect(evaluar(doc, [parcial]).aprobado).toBe(true);
    const exacto = { ...parcial, contiene: 'En total son 7 créditos.', exacto: true };
    expect(evaluar(doc, [exacto]).aprobado).toBe(false);
    expect(evaluar(doc, [{ ...exacto, contiene: 'En total son 17 créditos.' }]).aprobado).toBe(true);
  });

  it('valida los campos de los tipos nuevos', () => {
    expect(validarCriterio({ tipo: 'atributo', selector: 'img', mensaje: 'x' })).toMatch(
      /le faltan: atributo/,
    );
    expect(validarCriterio({ tipo: 'clic', selector: '#b', mensaje: 'x' })).toMatch(/objetivo, contiene/);
    expect(
      validarCriterio({ tipo: 'clic', selector: '#b', objetivo: '#p', contiene: 'Hola', mensaje: 'x' }),
    ).toBeNull();
  });
});

describe('asignación de ejercicios a estudiantes', () => {
  it('solo nombra estudiantes sentados de la zona de estudio, cada uno con un ejercicio', () => {
    const nombres = Object.keys(ASIGNACION);
    expect(nombres).toHaveLength(6);
    for (const nombre of nombres) expect(sentados).toContain(nombre);
    expect(new Set(Object.values(ASIGNACION)).size).toBe(6);
    expect(ASIGNACION).toEqual({
      Sara: 'E1',
      'Juan Pablo': 'E2',
      Valeria: 'E3',
      Natalia: 'E4',
      Santiago: 'E5',
      Esteban: 'E6',
    });
  });

  it('ejercicioDe devuelve el ejercicio por nombre o null', () => {
    expect(ejercicioDe('Sara')?.id).toBe('E1');
    expect(ejercicioDe('Camila')).toBeNull();
    expect(ejercicioDe('Nadie')).toBeNull();
  });
});

describe('interacción con un estudiante que tiene ejercicio', () => {
  it('cambia la charla por la ayuda con el ejercicio y, después de ayudar, por lo que cuenta el estudiante', () => {
    const info = conEjercicio(describirInteraccion(personaDe('Sara')));
    expect(info).toMatchObject({
      tipo: 'ejercicio',
      ejercicio: 'E1',
      repaso: false,
      accion: 'Ayudar a Sara con su ejercicio',
    });
    expect(info.persona.nombre).toBe('Sara');
    const despues = conEjercicio(describirInteraccion(personaDe('Sara')), ['E1']);
    expect(despues).toMatchObject({ tipo: 'charla', accion: 'Hablar con Sara' });
    expect(despues.lineas).toEqual(cargarEjercicios().get('E1').despues);
    expect(lineasDespues({ gracias: 'Gracias.' })).toEqual(['Gracias.']);
  });

  it('deja igual a las personas sin ejercicio y a los demás puntos', () => {
    const camila = describirInteraccion(personaDe('Camila'));
    expect(camila.tipo).toBe('charla');
    expect(conEjercicio(camila)).toBe(camila);
    const guia = describirInteraccion('INT_Guia');
    expect(conEjercicio(guia)).toBe(guia);
    expect(conEjercicio(null)).toBeNull();
  });

  it('el robot presenta el ejercicio al acercarse y al pedir consejo', () => {
    const info = conEjercicio(describirInteraccion(personaDe('Sara')));
    expect(consejoDeEjercicio(info).texto).toMatch(/^Es Sara\. Necesita ayuda/);
    expect(consejoPedidoDeEjercicio(info).texto).toBe(
      'Sara, estudiante de Ingeniería de Sistemas. Pulsa Enter para ayudar a Sara con su ejercicio.',
    );
  });
});

describe('guardado de las ayudas', () => {
  const almacenFalso = () => {
    const datos = new Map();
    return {
      getItem: (k) => datos.get(k) ?? null,
      setItem: (k, v) => datos.set(k, v),
      removeItem: (k) => datos.delete(k),
    };
  };

  it('guarda los estudiantes ayudados sin duplicarlos y aparte de los retos', () => {
    const almacen = almacenFalso();
    const progreso = cargarProgreso(almacen);
    progreso.marcarAyuda('E1');
    progreso.marcarAyuda('E1');
    progreso.marcarSuperado('H1');
    const otro = cargarProgreso(almacen);
    expect(otro.ayudados()).toEqual(['E1']);
    expect(otro.superados()).toEqual(['H1']);
    otro.reemplazar([]);
    expect(cargarProgreso(almacen).ayudados()).toEqual(['E1']);
  });

  it('borrar elimina también las ayudas y resiste un almacén dañado o ausente', () => {
    const almacen = almacenFalso();
    const progreso = cargarProgreso(almacen);
    progreso.marcarAyuda('E2');
    progreso.borrar();
    expect(cargarProgreso(almacen).ayudados()).toEqual([]);
    almacen.setItem('serious-game-frontend:ayudas', '{no es json');
    expect(cargarProgreso(almacen).ayudados()).toEqual([]);
    expect(cargarProgreso(null).ayudados()).toEqual([]);
  });
});

describe('portátiles de la zona de estudio', () => {
  it('pone un portátil delante de cada silla ocupada y cuadernos en las demás', () => {
    const estudio = zonaDeEstudio({ arco: new THREE.Vector3(0, 0, 33), afuera: new THREE.Vector3(0, 0, 1) });
    const { conPortatil, conCuaderno } = repartirUtiles(estudio.sillas);
    expect(SILLAS_OCUPADAS.length).toBeGreaterThanOrEqual(sentados.length);
    expect(conPortatil).toEqual(SILLAS_OCUPADAS.map((i) => estudio.sillas[i]));
    expect(conCuaderno).toHaveLength(estudio.sillas.length - SILLAS_OCUPADAS.length);
    for (const cuaderno of conCuaderno) {
      expect(cuaderno.color).toMatch(/^#/);
      expect(conPortatil.some((silla) => silla.x === cuaderno.x && silla.z === cuaderno.z)).toBe(false);
    }
  });
});

describe('lo que dicen los estudiantes después de la ayuda', () => {
  it('cada estudiante tiene dos o tres frases para después y se validan', () => {
    for (const ejercicio of cargarEjercicios().values()) {
      expect(ejercicio.despues.length).toBeGreaterThanOrEqual(2);
      expect(ejercicio.despues.length).toBeLessThanOrEqual(3);
    }
    const e1 = cargarEjercicios().get('E1');
    expect(validarEjercicio({ ...e1, despues: [] })).toMatch(/despues/);
    expect(validarEjercicio({ ...e1, despues: ['bien', 3] })).toMatch(/despues/);
  });
});
