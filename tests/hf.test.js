import { describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';
import HF from '../data/retos/html/HF.json';
import { mensajesDelCortocircuito, pistasDisponibles } from '../src/asistente/guion.js';
import { construirDocumento } from '../src/ejecucion/sandbox.js';
import { describirInteraccion, puntoDelReto } from '../src/escena/interacciones.js';
import { evaluar } from '../src/evaluador/plantillas.js';
import { premiosDelReto } from '../src/logros/logros.js';
import { componerRetroalimentacion } from '../src/retroalimentacion/mensajes.js';
import { elegirVariante, validarReto } from '../src/retos/banco.js';
import { baseDeVariante } from '../src/retos/useControladorReto.js';

const criterios = HF.partes[0].criterios;

function revisar(html) {
  const { window } = new JSDOM(construirDocumento({ ...HF.base, html }));
  return componerRetroalimentacion(evaluar(window.document, criterios, window), [], HF.partes[0].exito);
}

describe('reto HF: el cortocircuito', () => {
  it('es el reto final del edificio HTML, en el vestíbulo del tercer piso', () => {
    expect(validarReto(HF)).toBeNull();
    expect(puntoDelReto('HF')).toBe('INT_HTML_Examen');
    expect(describirInteraccion('INT_HTML_Examen')).toMatchObject({
      tipo: 'reto',
      reto: 'HF',
      lugar: 'Reto final del edificio HTML',
    });
    expect(HF.repaso.length).toBeGreaterThanOrEqual(3);
  });

  it('antes del cortocircuito la cartelera está completa y supera todos los criterios', () => {
    expect(revisar(HF.base.html).aprobado).toBe(true);
    expect(revisar(HF.solucion.html).aprobado).toBe(true);
  });

  it('tiene al menos tres variantes equivalentes que pierden etiquetas distintas (RF-08)', () => {
    expect(HF.variantes.length).toBeGreaterThanOrEqual(3);
    const perdidas = HF.variantes.map((variante) => [...variante.caidas].sort().join('|'));
    expect(new Set(perdidas).size).toBe(HF.variantes.length);
    for (const variante of HF.variantes) {
      expect(variante.caidas.length).toBeGreaterThanOrEqual(2);
      expect(variante.caidas.length).toBeLessThanOrEqual(4);
      for (const ficha of variante.caidas) {
        expect(HF.solucion.html).toContain(ficha);
        expect(variante.base.html.split(ficha).length).toBeLessThan(HF.solucion.html.split(ficha).length);
      }
    }
  });

  it('cada variante rota no supera el reto, su solución sí, y cada grupo da un solo mensaje', () => {
    for (const variante of HF.variantes) {
      const rota = revisar(variante.base.html);
      expect(rota.aprobado).toBe(false);
      expect(rota.mensajes.length).toBeGreaterThan(0);
      expect(new Set(rota.mensajes).size).toBe(rota.mensajes.length);
      expect(revisar(variante.solucion.html).aprobado).toBe(true);
    }
  });

  it('los mensajes explican la causa sin dictar la respuesta', () => {
    const suelto = revisar(HF.variantes[0].base.html);
    expect(suelto.mensajes.join(' ')).toMatch(/nav/);
    const muda = revisar(HF.variantes[2].base.html);
    expect(muda.mensajes.join(' ')).toMatch(/alt/);
    expect(muda.mensajes.join(' ')).toMatch(/article/);
  });

  it('las pistas son tres y van de la zona al tipo de etiqueta y a la etiqueta exacta', () => {
    for (const variante of HF.variantes) {
      expect(variante.pistas).toHaveLength(3);
      const exacta = variante.pistas[2];
      expect(variante.caidas.some((ficha) => exacta.includes(ficha))).toBe(true);
      expect(variante.caidas.some((ficha) => variante.pistas[0].includes(ficha))).toBe(false);
      expect(pistasDisponibles({ pistas: variante.pistas }, 0)).toBe(1);
      expect(pistasDisponibles({ pistas: variante.pistas }, 2)).toBe(3);
    }
  });

  it('elige una variante al azar y, al reiniciar, otra distinta', () => {
    const primera = elegirVariante(HF.variantes, null, () => 0);
    expect(primera).toBe(HF.variantes[0]);
    for (let i = 0; i < 20; i++) {
      const otra = elegirVariante(HF.variantes, primera, Math.random);
      expect(otra).not.toBe(primera);
      expect(HF.variantes).toContain(otra);
    }
    expect(baseDeVariante(HF, primera).html).toBe(primera.base.html);
    expect(baseDeVariante(HF, primera).css).toBe(HF.base.css);
    expect(elegirVariante([])).toBeNull();
  });

  it('valida el banco de variantes', () => {
    expect(validarReto({ ...HF, variantes: HF.variantes.slice(0, 2) })).toMatch(/al menos 3/);
    const sinCaidas = HF.variantes.map((variante, i) => (i === 0 ? { ...variante, caidas: [] } : variante));
    expect(validarReto({ ...HF, variantes: sinCaidas })).toMatch(/caídas/);
    expect(validarReto({ ...HF, repaso: 'texto' })).toMatch(/repaso/);
  });

  it('el robot hace cortocircuito, avisa y deja que el panel muestre las etiquetas caídas', () => {
    let avisado = 0;
    const mensajes = mensajesDelCortocircuito(() => {
      avisado += 1;
    });
    expect(mensajes[0]).toMatchObject({ expresion: 'averiado', etiqueta: 'Cortocircuito' });
    expect(mensajes[0].texto).toContain('¡Zzzt!');
    mensajes[0].alEmpezar();
    expect(avisado).toBe(1);
    expect(mensajesDelCortocircuito(null, { otra: true })[0].texto).toContain('otras');
  });

  it('al superarlo se completa el edificio y se gana la llave de estructura', () => {
    const antes = ['H1', 'H2', 'H3', 'H4'];
    expect(premiosDelReto('HF', antes, [...antes, 'HF'])).toEqual([
      { tipo: 'medalla', id: 'HF', repetido: false },
      { tipo: 'llave', id: 'HTML' },
    ]);
    expect(HF.partes[0].exito).toContain('llave de estructura');
  });
});
