import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { bordesDeEdificios, crearNeones, encenderNeones, entradasDe } from '../src/escena/neon.js';

function campusDePrueba() {
  const escena = new THREE.Group();
  const material = new THREE.MeshStandardMaterial();
  for (const [nombre, x] of [
    ['HTML_Fachada_1', -40],
    ['CSS_Ornamentos', -20],
    ['JS_Vidrios', 30],
    ['Suelo', 0],
  ]) {
    const malla = new THREE.Mesh(new THREE.BoxGeometry(4, 6, 4), material);
    malla.name = nombre;
    malla.position.set(x, 3, 0);
    escena.add(malla);
  }
  return escena;
}

describe('neon nocturno de los edificios', () => {
  it('toma los bordes de las fachadas de HTML, CSS y JS en coordenadas del campus', () => {
    const bordes = bordesDeEdificios(campusDePrueba());
    expect(bordes.map((borde) => borde.clave).sort()).toEqual(['CSS', 'HTML', 'JS']);
    const html = bordes.find((borde) => borde.clave === 'HTML');
    const posiciones = html.geometria.getAttribute('position');
    expect(posiciones.count).toBeGreaterThan(0);
    const caja = new THREE.Box3().setFromBufferAttribute(posiciones);
    expect(caja.min.x).toBeCloseTo(-42);
    expect(caja.max.y).toBeCloseTo(6);
  });

  it('se enciende suave de noche, sin pasar el umbral del brillo, y se apaga de dia', () => {
    const neones = crearNeones(campusDePrueba());
    encenderNeones(neones, 1);
    for (const neon of neones) {
      expect(neon.lineas.visible).toBe(true);
      expect(neon.material.opacity).toBeGreaterThan(0);
      expect(neon.material.opacity).toBeLessThan(0.5);
      const { r, g, b } = neon.material.color;
      expect(Math.max(r, g, b)).toBeLessThanOrEqual(1);
    }
    encenderNeones(neones, 0);
    for (const neon of neones) expect(neon.lineas.visible).toBe(false);
  });

  it('pone una luz sobre cada entrada', () => {
    const entradas = entradasDe({
      HTML: new THREE.Box3(new THREE.Vector3(-2, 0, 8), new THREE.Vector3(2, 3, 9)),
    });
    expect(entradas).toHaveLength(1);
    expect(entradas[0].x).toBeCloseTo(0);
    expect(entradas[0].y).toBeCloseTo(3.3);
    expect(entradas[0].z).toBeCloseTo(8.5);
  });
});
