import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { crearUtiles } from './paisaje.js';

function material(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...extra });
}

function pieza(geometria, mat, x = 0, y = 0, z = 0) {
  const malla = new THREE.Mesh(geometria, mat);
  malla.position.set(x, y, z);
  malla.castShadow = true;
  return malla;
}

function caja(ancho, alto, fondo) {
  return new THREE.BoxGeometry(ancho, alto, fondo);
}

function cilindro(arriba, abajo, alto, segmentos = 16) {
  return new THREE.CylinderGeometry(arriba, abajo, alto, segmentos);
}

export function crearSandwich() {
  const grupo = new THREE.Group();
  grupo.name = 'Sandwich';
  const pan = material('#e9c88e');
  const capas = [
    [caja(0.12, 0.02, 0.1), pan, 0.01],
    [caja(0.126, 0.006, 0.106), material('#7cc24a'), 0.023],
    [caja(0.118, 0.008, 0.098), material('#e2605a'), 0.03],
    [caja(0.122, 0.006, 0.102), material('#f5cf4b'), 0.037],
    [caja(0.12, 0.02, 0.1), pan, 0.05],
  ];
  for (const [geometria, mat, y] of capas) grupo.add(pieza(geometria, mat, 0, y, 0));
  return grupo;
}

export function crearJugo() {
  const grupo = new THREE.Group();
  grupo.name = 'Jugo';
  const carton = material('#f08a24');
  grupo.add(
    pieza(caja(0.06, 0.1, 0.04), carton, 0, 0.05, 0),
    pieza(caja(0.062, 0.03, 0.042), material('#fdf6e3'), 0, 0.05, 0),
    pieza(caja(0.06, 0.006, 0.012), carton, 0, 0.103, 0),
  );
  const pitillo = pieza(
    cilindro(0.003, 0.003, 0.12, 8),
    material('#f4f4f4', { roughness: 0.5 }),
    0.016,
    0.13,
    0,
  );
  pitillo.rotation.z = 0.3;
  grupo.add(pitillo);
  return grupo;
}

export function crearCafe() {
  const grupo = new THREE.Group();
  grupo.name = 'Cafe';
  const tapa = material('#2f2f33', { roughness: 0.5 });
  grupo.add(
    pieza(cilindro(0.037, 0.029, 0.1), material('#f4f1ea', { roughness: 0.6 }), 0, 0.05, 0),
    pieza(cilindro(0.0375, 0.0335, 0.045), material('#8a5a3a'), 0, 0.052, 0),
    pieza(cilindro(0.039, 0.037, 0.012), tapa, 0, 0.106, 0),
    pieza(caja(0.014, 0.006, 0.01), tapa, 0.018, 0.115, 0),
  );
  return grupo;
}

export function crearCuaderno() {
  const grupo = new THREE.Group();
  grupo.name = 'Cuaderno';
  const papel = material('#f7f4ea', { roughness: 0.9 });
  const tapa = material('#2f6db5');
  const lineas = [];
  for (const lado of [-1, 1]) {
    grupo.add(
      pieza(caja(0.155, 0.004, 0.215), tapa, lado * 0.08, 0.002, 0),
      pieza(caja(0.15, 0.004, 0.21), papel, lado * 0.078, 0.006, 0),
    );
    for (let k = 0; k < 7; k++) {
      lineas.push(caja(0.12, 0.0006, 0.0025).translate(lado * 0.08, 0.0085, -0.078 + k * 0.026));
    }
  }
  grupo.add(pieza(mergeGeometries(lineas, false), material('#7fb0dc', { roughness: 0.9 })));
  const espiral = pieza(
    cilindro(0.006, 0.006, 0.215, 8),
    material('#2a2a2e', { roughness: 0.5 }),
    0,
    0.008,
    0,
  );
  espiral.rotation.x = Math.PI / 2;
  grupo.add(espiral);
  return grupo;
}

export function crearPortatil() {
  const grupo = new THREE.Group();
  grupo.name = 'Portatil';
  const utiles = crearUtiles();
  grupo.add(
    pieza(
      utiles.portatil.translate(0, -0.75, -0.36),
      material('#4a5058', { roughness: 0.4, metalness: 0.3 }),
    ),
    pieza(
      utiles.pantalla.translate(0, -0.75, -0.36),
      material('#d7ecfa', { emissive: '#8fc4ea', emissiveIntensity: 0.45, roughness: 0.3 }),
    ),
  );
  return grupo;
}

export const MERIENDAS = {
  sandwich: { crear: crearSandwich, mano: 'manoD' },
  jugo: { crear: crearJugo, mano: 'manoI' },
  cafe: { crear: crearCafe, mano: 'manoD' },
  cuaderno: { crear: crearCuaderno, lado: 1 },
  portatil: { crear: crearPortatil, lado: -1 },
};

export function crearMerienda(tipo) {
  const merienda = MERIENDAS[tipo];
  return merienda ? merienda.crear() : null;
}
