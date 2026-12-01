import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const COLORES_NEON = { HTML: '#ff8a3d', CSS: '#4fb3ff', JS: '#ffe14d' };
const PIEZA = /^(HTML|CSS|JS)_(Fachada(_\d+)?|Ornamentos|Torre_Vidrio|Vidrios)$/;
const ANGULO = 32;
const OPACIDAD = 0.4;
const TINTE = new THREE.Color('#fff1dc');

export function bordesDeEdificios(escenario) {
  const partes = {};
  escenario.updateMatrixWorld(true);
  escenario.traverse((objeto) => {
    const pieza = PIEZA.exec(objeto.name);
    if (!pieza || !objeto.isMesh || !objeto.geometry.getAttribute('position')) return;
    const bordes = new THREE.EdgesGeometry(objeto.geometry, ANGULO).applyMatrix4(objeto.matrixWorld);
    (partes[pieza[1]] ??= []).push(bordes);
  });
  return Object.entries(partes).map(([clave, lista]) => ({ clave, geometria: mergeGeometries(lista) }));
}

export function crearNeones(escenario) {
  return bordesDeEdificios(escenario).map(({ clave, geometria }) => {
    const base = new THREE.Color(COLORES_NEON[clave] ?? '#ffffff').lerp(TINTE, 0.3);
    const material = new THREE.LineBasicMaterial({
      color: base,
      transparent: true,
      opacity: 0,
      toneMapped: false,
    });
    const lineas = new THREE.LineSegments(geometria, material);
    lineas.name = `Neon_${clave}`;
    lineas.visible = false;
    lineas.frustumCulled = true;
    return { clave, base, material, lineas };
  });
}

export function encenderNeones(neones, artificial) {
  for (const neon of neones) {
    neon.lineas.visible = artificial > 0.02;
    neon.material.opacity = OPACIDAD * artificial;
  }
}

export function liberarNeones(neones) {
  for (const neon of neones) {
    neon.lineas.geometry.dispose();
    neon.material.dispose();
  }
}

export function entradasDe(cierres = {}) {
  return Object.values(cierres).map((caja) => {
    const centro = caja.getCenter(new THREE.Vector3());
    centro.y = caja.max.y + 0.3;
    return centro;
  });
}
