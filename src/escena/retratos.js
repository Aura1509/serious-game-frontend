import * as THREE from 'three';
import { crearPersonaje } from './elenco.js';
import { animarPersonaje } from './personajes.js';

const ANCHO = 180;
const ALTO = 240;

export function retratarAvatares(personajes, avatares) {
  if (typeof document === 'undefined' || !personajes?.modelos) return {};
  const lienzo = document.createElement('canvas');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: lienzo,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
  } catch {
    return {};
  }
  renderer.setSize(ANCHO, ALTO, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  const escena = new THREE.Scene();
  escena.add(new THREE.HemisphereLight('#ffffff', '#7a8290', 2.2));
  const luz = new THREE.DirectionalLight('#ffffff', 2.4);
  luz.position.set(1.4, 2.6, 3);
  escena.add(luz);
  const camara = new THREE.PerspectiveCamera(24, ANCHO / ALTO, 0.1, 20);
  const retratos = {};
  for (const avatar of avatares) {
    const modelo = personajes.modelos[avatar.aspecto.modelo];
    if (!modelo) continue;
    const personaje = crearPersonaje(modelo, personajes.animaciones, avatar.aspecto);
    animarPersonaje(personaje, { reducir: true }, 0);
    escena.add(personaje.grupo);
    personaje.grupo.updateMatrixWorld(true);
    const alto = personaje.altura;
    camara.position.set(0, alto * 0.56, alto * 2.2);
    camara.lookAt(0, alto * 0.5, 0);
    renderer.render(escena, camara);
    retratos[avatar.id] = lienzo.toDataURL('image/png');
    escena.remove(personaje.grupo);
  }
  renderer.dispose();
  renderer.forceContextLoss();
  return retratos;
}
