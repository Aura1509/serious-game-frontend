import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { cargarImagen } from './carteles.js';
import { ANCHO_MURAL, MURALES, ubicarMural } from './murales.js';

const URL_LOGO = './texturas/univalle/logosimbolo.png';

function centroDeLaPlaza(campus) {
  const plaza = campus.escenario?.getObjectByName('Plaza_Piso');
  if (!plaza) return new THREE.Vector3();
  return new THREE.Box3().setFromObject(plaza).getCenter(new THREE.Vector3()).setY(0);
}

function crearMural(mural, lugar, anisotropia) {
  const lienzo = document.createElement('canvas');
  lienzo.width = ANCHO_MURAL;
  lienzo.height = Math.round((ANCHO_MURAL * lugar.alto) / lugar.ancho);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = anisotropia;
  const material = new THREE.MeshStandardMaterial({ map: textura, roughness: 0.92, metalness: 0 });
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(lugar.ancho, lugar.alto), material);
  malla.name = `Mural_${mural.nombre}`;
  malla.position.copy(lugar.posicion);
  malla.rotation.y = lugar.giro;
  malla.receiveShadow = true;
  return { ...mural, lienzo, textura, malla };
}

function crearMurales(campus, anisotropia) {
  const centro = centroDeLaPlaza(campus);
  const murales = [];
  MURALES.forEach((mural, i) => {
    const panel = campus.escenario?.getObjectByName(`Muro_Mural_${i + 1}`);
    const lugar = ubicarMural(panel, centro);
    if (lugar) murales.push(crearMural(mural, lugar, anisotropia));
  });
  if (!murales.length) return null;
  const grupo = new THREE.Group();
  grupo.name = 'Murales';
  for (const mural of murales) grupo.add(mural.malla);
  return {
    grupo,
    murales,
    liberar() {
      for (const mural of murales) {
        mural.malla.geometry.dispose();
        mural.malla.material.dispose();
        mural.textura.dispose();
      }
    },
  };
}

function pintar(mural, logo) {
  mural.dibujar(mural.lienzo, { logo });
  mural.textura.needsUpdate = true;
}

export default function Anfiteatro({ campus }) {
  const anisotropia = useThree((estado) => estado.gl.capabilities.getMaxAnisotropy());
  const conjunto = useMemo(() => crearMurales(campus, anisotropia), [campus, anisotropia]);

  useEffect(() => {
    if (!conjunto) return undefined;
    let vigente = true;
    for (const mural of conjunto.murales) pintar(mural, null);
    const conLogo = conjunto.murales.filter((mural) => mural.logo);
    if (conLogo.length) {
      cargarImagen(URL_LOGO)
        .then((logo) => {
          if (vigente) for (const mural of conLogo) pintar(mural, logo);
        })
        .catch(() => {});
    }
    return () => {
      vigente = false;
    };
  }, [conjunto]);

  useEffect(() => () => conjunto?.liberar(), [conjunto]);

  return conjunto ? <primitive object={conjunto.grupo} /> : null;
}
