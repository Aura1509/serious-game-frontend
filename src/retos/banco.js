import { validarCriterio } from '../evaluador/plantillas.js';

/**
 * Banco de retos (RF-08). Cada reto es un archivo JSON en data/retos/<edificio>/<ID>.json,
 * con la estructura descrita en data/esquema-reto.json. Agregar un reto no exige cambiar código.
 */
const archivos = import.meta.glob('../../data/retos/**/*.json', { eager: true, import: 'default' });

const CAMPOS_OBLIGATORIOS = ['id', 'edificio', 'lugar', 'titulo', 'ra', 'base', 'editable', 'partes'];
const CAMPOS_DE_PARTE = ['teoria', 'consigna', 'criterios'];
const CAMPOS_DE_VARIANTE = ['nombre', 'base', 'caidas'];
const MINIMO_DE_VARIANTES = 3;

const listaDeTextos = (lista) => Array.isArray(lista) && lista.every((texto) => typeof texto === 'string');

function validarParte(parte) {
  const faltan = CAMPOS_DE_PARTE.filter((campo) => parte[campo] === undefined);
  if (faltan.length) return `le faltan: ${faltan.join(', ')}`;
  if (!Array.isArray(parte.criterios) || parte.criterios.length === 0) return 'necesita al menos un criterio';
  for (const criterio of parte.criterios) {
    const error = validarCriterio(criterio);
    if (error) return error;
  }
  if (parte.pistas !== undefined && !listaDeTextos(parte.pistas))
    return 'las pistas deben ser una lista de textos';
  if (
    parte.ejemplo !== undefined &&
    !(typeof parte.ejemplo.antes === 'string' && typeof parte.ejemplo.despues === 'string')
  )
    return 'el ejemplo necesita antes y despues';
  return null;
}

function validarVariante(variante, editable) {
  const faltan = CAMPOS_DE_VARIANTE.filter((campo) => variante[campo] === undefined);
  if (faltan.length) return `le faltan: ${faltan.join(', ')}`;
  if (typeof variante.nombre !== 'string' || !variante.nombre) return 'necesita un nombre';
  if (typeof variante.base?.[editable] !== 'string') return `su base necesita ${editable}`;
  if (!listaDeTextos(variante.caidas) || variante.caidas.length === 0)
    return 'las caídas deben ser una lista de textos con al menos uno';
  if (variante.pistas !== undefined && !listaDeTextos(variante.pistas))
    return 'las pistas deben ser una lista de textos';
  if (variante.solucion !== undefined && typeof variante.solucion !== 'object')
    return 'la solución debe tener las capas html, css o js';
  return null;
}

export function validarReto(reto) {
  const faltan = CAMPOS_OBLIGATORIOS.filter((campo) => reto[campo] === undefined);
  if (faltan.length) return `Al reto ${reto.id ?? '(sin id)'} le faltan: ${faltan.join(', ')}`;
  if (!['html', 'css', 'js'].includes(reto.editable)) return `${reto.id}: «editable» debe ser html, css o js`;
  if (!Array.isArray(reto.partes) || reto.partes.length === 0)
    return `${reto.id}: necesita al menos una parte`;
  for (const [i, parte] of reto.partes.entries()) {
    const error = validarParte(parte);
    if (error) return `${reto.id}, parte ${i + 1}: ${error}`;
  }
  if (reto.repaso !== undefined && !listaDeTextos(reto.repaso))
    return `${reto.id}: el repaso debe ser una lista de textos`;
  if (reto.variantes !== undefined) {
    if (!Array.isArray(reto.variantes) || reto.variantes.length < MINIMO_DE_VARIANTES)
      return `${reto.id}: el banco de variantes necesita al menos ${MINIMO_DE_VARIANTES} (RF-08)`;
    for (const [i, variante] of reto.variantes.entries()) {
      const error = validarVariante(variante, reto.editable);
      if (error) return `${reto.id}, variante ${i + 1}: ${error}`;
    }
  }
  return null;
}

export function elegirVariante(variantes, actual = null, azar = Math.random) {
  if (!variantes?.length) return null;
  const otras = variantes.filter((variante) => variante !== actual);
  const opciones = otras.length ? otras : variantes;
  return opciones[Math.min(opciones.length - 1, Math.floor(azar() * opciones.length))];
}

export function cargarBanco() {
  const banco = new Map();
  for (const reto of Object.values(archivos)) {
    const error = validarReto(reto);
    if (error) throw new Error(error);
    if (banco.has(reto.id)) throw new Error(`Reto duplicado: ${reto.id}`);
    banco.set(reto.id, reto);
  }
  return banco;
}
