import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { cargarImagen, lienzoDelLogo } from './carteles.js';

const URL_LOGO = './texturas/univalle/logosimbolo.png';
const LARGO = 13;
const DESPLAZAMIENTO = 2.5;

function crearLogo(imagen, campus, anisotropia) {
  const textura = new THREE.CanvasTexture(lienzoDelLogo(imagen));
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = anisotropia;
  const ancho = (LARGO * imagen.naturalWidth) / imagen.naturalHeight;
  const material = new THREE.MeshStandardMaterial({
    map: textura,
    roughness: 0.5,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(ancho, LARGO).rotateX(-Math.PI / 2), material);
  malla.name = 'Logo_Univalle_cupula';
  malla.receiveShadow = true;
  const vidrio = campus.escenario?.getObjectByName('Cupula_Vidrio');
  const centro = vidrio
    ? new THREE.Box3().setFromObject(vidrio).getCenter(new THREE.Vector3())
    : new THREE.Vector3();
  const atril = campus.puntos?.INT_Atril ?? new THREE.Vector3(0, 0, -1);
  const haciaAtril = new THREE.Vector3(atril.x - centro.x, 0, atril.z - centro.z).normalize();
  malla.rotation.y = Math.atan2(-haciaAtril.x, -haciaAtril.z);
  const x = centro.x - haciaAtril.x * DESPLAZAMIENTO;
  const z = centro.z - haciaAtril.z * DESPLAZAMIENTO;
  malla.position.set(x, alturaDelPiso(campus, x, z) + 0.006, z);
  return malla;
}

function alturaDelPiso(campus, x, z) {
  const rayo = new THREE.Ray(new THREE.Vector3(x, 20, z), new THREE.Vector3(0, -1, 0));
  const choque = campus.colisionador?.geometry.boundsTree?.raycastFirst(rayo, THREE.DoubleSide);
  return choque ? choque.point.y : 0.05;
}

function liberar(malla) {
  if (!malla) return;
  malla.geometry.dispose();
  malla.material.map?.dispose();
  malla.material.dispose();
}

export default function LogoCupula({ campus }) {
  const anisotropia = useThree((estado) => estado.gl.capabilities.getMaxAnisotropy());
  const [malla, setMalla] = useState(null);

  useEffect(() => {
    let vigente = true;
    let creada = null;
    cargarImagen(URL_LOGO)
      .then((imagen) => {
        if (!vigente) return;
        creada = crearLogo(imagen, campus, Math.min(8, anisotropia));
        setMalla(creada);
      })
      .catch(() => {});
    return () => {
      vigente = false;
      liberar(creada);
    };
  }, [campus, anisotropia]);

  return malla ? <primitive object={malla} /> : null;
}
