import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { ANCHO_BIENVENIDA, dibujarBienvenida, planoDelCampus } from './carteles.js';

const NITIDEZ = 1.25;

function crearCara(nombre, ancho, alto, anisotropia) {
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(ANCHO_BIENVENIDA * NITIDEZ);
  lienzo.height = Math.round((ANCHO_BIENVENIDA * NITIDEZ * alto) / ancho);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = anisotropia;
  const material = new THREE.MeshBasicMaterial({ map: textura });
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), material);
  malla.name = `Tablero_de_bienvenida_${nombre}`;
  return { nombre, lienzo, textura, malla };
}

function cajaDe(campus, nombre) {
  const objeto = campus.escenario?.getObjectByName(nombre);
  return objeto ? new THREE.Box3().setFromObject(objeto) : null;
}

function crearTablero(campus, anisotropia) {
  const caja = cajaDe(campus, 'Guia_Tablero');
  if (!caja) return null;
  const tamano = caja.getSize(new THREE.Vector3());
  if (tamano.x < tamano.z) return null;
  const izquierdo = cajaDe(campus, 'Guia_PosteL');
  const derecho = cajaDe(campus, 'Guia_PosteR');
  const desde = Math.max(caja.min.x + 0.08, (izquierdo?.max.x ?? -Infinity) + 0.03);
  const hasta = Math.min(caja.max.x - 0.08, (derecho?.min.x ?? Infinity) - 0.03);
  const ancho = hasta - desde;
  const alto = tamano.y - 0.12;
  const x = (desde + hasta) / 2;
  const y = (caja.min.y + caja.max.y) / 2;
  const frente = crearCara('frente', ancho, alto, anisotropia);
  const espalda = crearCara('espalda', ancho, alto, anisotropia);
  frente.malla.position.set(x, y, caja.max.z + 0.005);
  espalda.malla.position.set(x, y, caja.min.z - 0.005);
  espalda.malla.rotation.y = Math.PI;
  const grupo = new THREE.Group();
  grupo.add(frente.malla, espalda.malla);
  const caras = [frente, espalda];
  return {
    grupo,
    caras,
    plano: planoDelCampus(campus),
    liberar() {
      for (const cara of caras) {
        cara.malla.geometry.dispose();
        cara.malla.material.dispose();
        cara.textura.dispose();
      }
    },
  };
}

function pintar(tablero, superados) {
  for (const cara of tablero.caras) {
    dibujarBienvenida(cara.lienzo, { plano: tablero.plano, cara: cara.nombre, superados });
    cara.textura.needsUpdate = true;
  }
}

export default function Bienvenida({ campus, superados }) {
  const anisotropia = useThree((estado) => estado.gl.capabilities.getMaxAnisotropy());
  const tablero = useMemo(() => crearTablero(campus, anisotropia), [campus, anisotropia]);

  useEffect(() => {
    if (tablero) pintar(tablero, superados);
  }, [tablero, superados]);

  useEffect(() => () => tablero?.liberar(), [tablero]);

  return tablero ? <primitive object={tablero.grupo} /> : null;
}
