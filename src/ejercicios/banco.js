import { validarCriterio } from '../evaluador/plantillas.js';

const archivos = import.meta.glob('../../data/ejercicios/*.json', { eager: true, import: 'default' });

const CAMPOS_OBLIGATORIOS = [
  'id',
  'titulo',
  'estudiante',
  'tema',
  'editable',
  'base',
  'peticion',
  'consigna',
  'criterios',
  'pista',
  'exito',
  'gracias',
  'solucion',
];
const TEXTOS = [
  'id',
  'titulo',
  'estudiante',
  'peticion',
  'consigna',
  'pista',
  'exito',
  'gracias',
  'solucion',
];
const CAPAS = ['html', 'css', 'js'];

export function validarEjercicio(ejercicio) {
  const nombre = ejercicio.id ?? '(sin id)';
  const faltan = CAMPOS_OBLIGATORIOS.filter((campo) => ejercicio[campo] === undefined);
  if (faltan.length) return `Al ejercicio ${nombre} le faltan: ${faltan.join(', ')}`;
  const vacios = TEXTOS.filter((campo) => typeof ejercicio[campo] !== 'string' || !ejercicio[campo].trim());
  if (vacios.length) return `${nombre}: deben ser textos no vacíos: ${vacios.join(', ')}`;
  if (!CAPAS.includes(ejercicio.tema)) return `${nombre}: «tema» debe ser html, css o js`;
  if (!CAPAS.includes(ejercicio.editable)) return `${nombre}: «editable» debe ser html, css o js`;
  if (ejercicio.previo !== undefined && typeof ejercicio.previo !== 'boolean')
    return `${nombre}: «previo» debe ser true o false`;
  if (typeof ejercicio.base !== 'object' || typeof ejercicio.base[ejercicio.editable] !== 'string')
    return `${nombre}: la base necesita la capa ${ejercicio.editable} como texto`;
  if (
    ejercicio.despues !== undefined &&
    (!Array.isArray(ejercicio.despues) ||
      !ejercicio.despues.length ||
      ejercicio.despues.some((linea) => typeof linea !== 'string' || !linea.trim()))
  )
    return `${nombre}: «despues» debe ser una lista de textos`;
  if (!Array.isArray(ejercicio.criterios) || ejercicio.criterios.length === 0)
    return `${nombre}: necesita al menos un criterio`;
  for (const criterio of ejercicio.criterios) {
    const error = validarCriterio(criterio);
    if (error) return `${nombre}: ${error}`;
  }
  return null;
}

export function cargarEjercicios() {
  const banco = new Map();
  for (const ejercicio of Object.values(archivos)) {
    const error = validarEjercicio(ejercicio);
    if (error) throw new Error(error);
    if (banco.has(ejercicio.id)) throw new Error(`Ejercicio duplicado: ${ejercicio.id}`);
    banco.set(ejercicio.id, ejercicio);
  }
  return banco;
}
