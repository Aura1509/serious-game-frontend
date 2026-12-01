import { cargarEjercicios } from './banco.js';

const porEstudiante = new Map();
for (const ejercicio of cargarEjercicios().values()) {
  if (porEstudiante.has(ejercicio.estudiante))
    throw new Error(
      `${ejercicio.estudiante} tiene más de un ejercicio: ${porEstudiante.get(ejercicio.estudiante).id} y ${ejercicio.id}`,
    );
  porEstudiante.set(ejercicio.estudiante, ejercicio);
}

export const ASIGNACION = Object.fromEntries(
  [...porEstudiante].map(([nombre, ejercicio]) => [nombre, ejercicio.id]),
);

export function ejercicioDe(nombre) {
  return porEstudiante.get(nombre) ?? null;
}
