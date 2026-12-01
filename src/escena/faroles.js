import * as THREE from 'three';

const FAROL = /^Farol_\d+$/;
export const EMISIVO = 'M_Paleta_Emisivo';
const VENTANA = new THREE.Color('#ffbe6e');
const FUNDIDO = 0.6;
const BRILLO_DE_DIA = 1.5;
const BRILLO_DE_NOCHE = 4.5;
const caja = new THREE.Box3();

export function ubicarFaroles(escenario) {
  const faroles = [];
  escenario.traverse((objeto) => {
    if (!FAROL.test(objeto.name)) return;
    const cabeza = objeto.children.find((hijo) => hijo.material?.name === EMISIVO) ?? objeto;
    caja.setFromObject(cabeza);
    if (!caja.isEmpty()) faroles.push(caja.getCenter(new THREE.Vector3()));
  });
  return faroles;
}

export function materialesNocturnos(campus, materiales = {}) {
  return {
    emisivo: campus.escenario.getObjectByName(`Fusion_${EMISIVO}`)?.material ?? null,
    vidrio: materiales.vidrio ?? null,
    cristal: materiales.cristal ?? null,
  };
}

export function prepararVentanas({ vidrio, cristal }) {
  for (const material of [vidrio, cristal]) material?.emissive.copy(VENTANA);
}

export function apagarVentanas({ vidrio, cristal }) {
  for (const material of [vidrio, cristal]) {
    if (!material) continue;
    material.emissive.set(0x000000);
    material.emissiveIntensity = 1;
  }
}

export function encenderMateriales({ emisivo, vidrio, cristal }, artificial) {
  if (emisivo) emisivo.emissiveIntensity = BRILLO_DE_DIA + (BRILLO_DE_NOCHE - BRILLO_DE_DIA) * artificial;
  if (vidrio) vidrio.emissiveIntensity = 2.2 * artificial;
  if (cristal) cristal.emissiveIntensity = 0.5 * artificial;
}

export function ordenarFaroles(orden, faroles, posicion) {
  return orden.sort(
    (a, b) => faroles[a].distanceToSquared(posicion) - faroles[b].distanceToSquared(posicion),
  );
}

export function repartirFaroles(estados, orden, cantidad, delta) {
  for (const estado of estados) {
    const cerca = estado.farol >= 0 && orden.indexOf(estado.farol) < cantidad;
    estado.nivel = Math.min(1, Math.max(0, estado.nivel + ((cerca ? 1 : -1) * delta) / FUNDIDO));
    if (!cerca && estado.nivel === 0) estado.farol = -1;
  }
  for (let puesto = 0; puesto < cantidad; puesto++) {
    const farol = orden[puesto];
    if (estados.some((estado) => estado.farol === farol)) continue;
    const libre = estados.find((estado) => estado.farol < 0);
    if (libre) libre.farol = farol;
  }
  return estados;
}
