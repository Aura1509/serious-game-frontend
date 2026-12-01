import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { LIENZO_CARTELERA, dibujarCartelera } from './carteles.js';

const PANTALLA = 'SCREEN_PracticaFinal';

function crearPantalla(campus) {
  const objeto = campus.escenario?.getObjectByName(PANTALLA);
  if (!objeto) return null;
  const caja = new THREE.Box3().setFromObject(objeto);
  const tamano = caja.getSize(new THREE.Vector3());
  const centro = caja.getCenter(new THREE.Vector3());
  const lienzo = document.createElement('canvas');
  lienzo.width = LIENZO_CARTELERA.ancho;
  lienzo.height = LIENZO_CARTELERA.alto;
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  const material = new THREE.MeshBasicMaterial({ map: textura, toneMapped: false });
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(tamano.x, tamano.y), material);
  malla.name = 'Cartelera_de_logros';
  malla.position.copy(centro).add(new THREE.Vector3(0, 0, 0.03));
  return {
    lienzo,
    textura,
    malla,
    liberar() {
      malla.geometry.dispose();
      material.dispose();
      textura.dispose();
    },
  };
}

export default function Cartelera({ campus, superados, recientes }) {
  const pantalla = useMemo(() => crearPantalla(campus), [campus]);

  useEffect(() => {
    if (!pantalla) return undefined;
    let vigente = true;
    dibujarCartelera(pantalla.lienzo, { superados, recientes })
      .then(() => {
        if (vigente) pantalla.textura.needsUpdate = true;
      })
      .catch(() => {});
    return () => {
      vigente = false;
    };
  }, [pantalla, superados, recientes]);

  useEffect(() => () => pantalla?.liberar(), [pantalla]);

  return pantalla ? <primitive object={pantalla.malla} /> : null;
}
