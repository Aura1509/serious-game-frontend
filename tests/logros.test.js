import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { RETOS } from '../src/progreso/codigo-continuacion.js';
import {
  CUPULA,
  EDIFICIOS,
  MEDALLAS,
  ORDEN_DE_MEDALLAS,
  edificiosAbiertos,
  llavesGanadas,
  premiosDelReto,
} from '../src/logros/logros.js';
import { svgDeLlave, svgDeMedalla } from '../src/logros/dibujos.js';
import { textoDelPremio } from '../src/logros/premios.js';
import { distribuirCartelera, LIENZO_CARTELERA, proyectar } from '../src/escena/carteles.js';
import { describirInteraccion } from '../src/escena/interacciones.js';
import { animarPuertas } from '../src/escena/puertas.js';
import { apartarDeCajas } from '../src/escena/fisica.js';

const TODO_HTML = ['H1', 'H2', 'H3', 'H4', 'HF'];

function esSvgValido(texto) {
  const documento = new DOMParser().parseFromString(texto, 'image/svg+xml');
  return documento.documentElement.nodeName === 'svg' && !documento.querySelector('parsererror');
}

describe('medallas y llaves', () => {
  it('cada uno de los 20 retos de la tesis tiene su medalla y su lugar', () => {
    expect(ORDEN_DE_MEDALLAS).toHaveLength(20);
    expect([...ORDEN_DE_MEDALLAS].sort()).toEqual([...RETOS].sort());
    expect(Object.keys(MEDALLAS).sort()).toEqual([...RETOS].sort());
    expect(CUPULA.retos).toEqual(['F1']);
    expect(new Set(Object.values(MEDALLAS).map((medalla) => medalla.nombre)).size).toBe(20);
  });

  it('dibuja una medalla distinta y válida para cada reto, encendida o apagada', () => {
    const dibujos = ORDEN_DE_MEDALLAS.map((id) => svgDeMedalla(id));
    for (const dibujo of dibujos) expect(esSvgValido(dibujo)).toBe(true);
    for (const id of ORDEN_DE_MEDALLAS) expect(esSvgValido(svgDeMedalla(id, { apagada: true }))).toBe(true);
    expect(new Set(dibujos).size).toBe(20);
    for (const edificio of EDIFICIOS) {
      expect(esSvgValido(svgDeLlave(edificio.id))).toBe(true);
      expect(esSvgValido(svgDeLlave(edificio.id, { apagada: true }))).toBe(true);
    }
  });

  it('entrega la llave al completar todas las medallas de un edificio y abre el siguiente', () => {
    expect(edificiosAbiertos([])).toEqual(['HTML']);
    expect(llavesGanadas(['H1', 'H2', 'H3', 'H4'])).toEqual([]);
    expect(llavesGanadas(TODO_HTML)).toEqual(['HTML']);
    expect(edificiosAbiertos(TODO_HTML)).toEqual(['HTML', 'CSS']);
  });

  it('al superar un reto anuncia su medalla y, si completa el edificio, la llave', () => {
    expect(premiosDelReto('H1', [], ['H1'])).toEqual([{ tipo: 'medalla', id: 'H1', repetido: false }]);
    expect(premiosDelReto('H1', ['H1'], ['H1'])).toEqual([{ tipo: 'medalla', id: 'H1', repetido: true }]);
    const antes = ['H1', 'H2', 'H3', 'H4'];
    expect(premiosDelReto('HF', antes, TODO_HTML)).toEqual([
      { tipo: 'medalla', id: 'HF', repetido: false },
      { tipo: 'llave', id: 'HTML' },
    ]);
    expect(textoDelPremio({ tipo: 'llave', id: 'HTML' }).cierre).toBe('Ya puedes entrar al edificio CSS.');
    expect(textoDelPremio({ tipo: 'medalla', id: 'H1' }).nombre).toBe('Medalla Semántica');
  });
});

describe('edificios cerrados', () => {
  it('la entrada de un edificio cerrado dice qué llave falta', () => {
    const cerrado = describirInteraccion('INT_CSS_Puerta', { abiertos: ['HTML'] });
    expect(cerrado.aviso).toContain('El edificio CSS está cerrado');
    expect(cerrado.aviso).toContain('llave de estructura');
    const abierto = describirInteraccion('INT_CSS_Puerta', { abiertos: ['HTML', 'CSS'] });
    expect(abierto.aviso).not.toContain('cerrado');
    expect(describirInteraccion('INT_HTML_Puerta', { abiertos: ['HTML'] }).aviso).not.toContain('cerrado');
  });

  it('la puerta de un edificio cerrado no se abre aunque el jugador esté al lado', () => {
    const hoja = () => new THREE.Object3D();
    const puerta = (nombre) => ({
      objeto: { name: nombre },
      izquierda: hoja(),
      derecha: hoja(),
      centro: new THREE.Vector3(),
      abierta: 0,
    });
    const puertas = [puerta('HTML_Puerta'), puerta('CSS_Puerta')];
    animarPuertas(puertas, [new THREE.Vector3(1, 0, 0)], 0.1, true, ['CSS']);
    expect(puertas[0].abierta).toBe(1);
    expect(puertas[1].abierta).toBe(0);
  });

  it('el jugador no atraviesa la entrada de un edificio cerrado', () => {
    const caja = new THREE.Box3(new THREE.Vector3(-1.7, 0, 9), new THREE.Vector3(1.7, 3, 9.35));
    const posicion = new THREE.Vector3(0.4, 0, 9.2);
    apartarDeCajas(posicion, [caja]);
    expect(posicion.z < 9 - 0.3 || posicion.z > 9.35 + 0.3).toBe(true);
    const lejos = new THREE.Vector3(0, 0, 12);
    apartarDeCajas(lejos, [caja]);
    expect(lejos.z).toBe(12);
  });
});

describe('carteles', () => {
  it('la cartelera de la cúpula ubica cada medalla y cada llave dentro del lienzo sin encimarlas', () => {
    const filas = distribuirCartelera();
    const espacios = filas.flatMap((fila) => [...fila.medallas, ...(fila.llave ? [fila.llave] : [])]);
    expect(filas.flatMap((fila) => fila.medallas)).toHaveLength(20);
    for (const { x, y, lado } of espacios) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + lado).toBeLessThanOrEqual(LIENZO_CARTELERA.ancho);
      expect(y + lado).toBeLessThanOrEqual(LIENZO_CARTELERA.alto);
    }
    espacios.forEach((a, i) =>
      espacios.slice(i + 1).forEach((b) => {
        const separadas =
          a.x + a.lado <= b.x || b.x + b.lado <= a.x || a.y + a.lado <= b.y || b.y + b.lado <= a.y;
        expect(separadas).toBe(true);
      }),
    );
  });

  it('el mapa del tablero se orienta hacia donde mira quien lo lee', () => {
    const cupula = proyectar(0, 0, 'frente');
    const entrada = proyectar(0, 44, 'frente');
    expect(entrada.y).toBeGreaterThan(cupula.y);
    expect(proyectar(30, 0, 'frente').x).toBeGreaterThan(cupula.x);
    expect(proyectar(0, 44, 'espalda').y).toBeLessThan(proyectar(0, 0, 'espalda').y);
    expect(proyectar(30, 0, 'espalda').x).toBeLessThan(proyectar(0, 0, 'espalda').x);
  });
});
