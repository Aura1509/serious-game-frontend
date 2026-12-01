/**
 * Guardado del progreso (RF-09, RNF-08): solo en el navegador del estudiante, sin cuentas ni servidor.
 */
const CLAVE = 'serious-game-frontend:progreso';
const CLAVE_AYUDAS = 'serious-game-frontend:ayudas';

function leer(almacen, clave) {
  try {
    const lista = JSON.parse(almacen?.getItem(clave) ?? '[]');
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

function escribir(almacen, clave, lista) {
  try {
    almacen?.setItem(clave, JSON.stringify(lista));
  } catch {
    /* el navegador puede bloquear el almacenamiento; el juego sigue funcionando */
  }
}

export function cargarProgreso(almacen = globalThis.localStorage) {
  let superados = leer(almacen, CLAVE);
  let ayudados = leer(almacen, CLAVE_AYUDAS);
  return {
    superados: () => [...superados],
    marcarSuperado(id) {
      if (!superados.includes(id)) superados.push(id);
      escribir(almacen, CLAVE, superados);
    },
    reemplazar(lista) {
      superados = [...lista];
      escribir(almacen, CLAVE, superados);
    },
    ayudados: () => [...ayudados],
    marcarAyuda(id) {
      if (!ayudados.includes(id)) ayudados.push(id);
      escribir(almacen, CLAVE_AYUDAS, ayudados);
    },
    borrar() {
      superados = [];
      ayudados = [];
      try {
        almacen?.removeItem(CLAVE);
        almacen?.removeItem(CLAVE_AYUDAS);
      } catch {
        /* sin almacenamiento disponible */
      }
    },
  };
}
