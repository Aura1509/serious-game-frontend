export const EDIFICIOS = [
  {
    id: 'HTML',
    nombre: 'edificio HTML',
    corto: 'HTML',
    llave: 'Llave de estructura',
    retos: ['H1', 'H2', 'H3', 'H4', 'HF'],
  },
  {
    id: 'CSS',
    nombre: 'edificio CSS',
    corto: 'CSS',
    llave: 'Llave de presentación',
    retos: ['C1', 'C2', 'C3', 'C4', 'C5', 'CF'],
  },
  {
    id: 'JS',
    nombre: 'edificio JavaScript',
    corto: 'JavaScript',
    llave: 'Llave de comportamiento',
    retos: ['J1', 'J2', 'J3', 'JF'],
  },
  {
    id: 'GENAI',
    nombre: 'laboratorio de IA',
    corto: 'Laboratorio de IA',
    llave: 'Llave del laboratorio',
    retos: ['A1', 'A2', 'A3', 'AF'],
  },
];

export const CUPULA = { id: 'CUPULA', nombre: 'cúpula', corto: 'Cúpula', retos: ['F1'] };

export const MEDALLAS = {
  H1: { nombre: 'Medalla Semántica', reto: 'De div a semántica' },
  H2: { nombre: 'Medalla Receta', reto: 'La receta del champús' },
  H3: { nombre: 'Medalla Enlace', reto: 'El menú roto' },
  H4: { nombre: 'Medalla Voz', reto: 'Dale voz a la foto' },
  HF: { nombre: 'Medalla Cortocircuito', reto: 'El cortocircuito', final: true },
  C1: { nombre: 'Medalla Reflector', reto: 'Reflectores' },
  C2: { nombre: 'Medalla Sintaxis', reto: 'Depuración de sintaxis CSS' },
  C3: { nombre: 'Medalla Caja', reto: 'Encaja la tarjeta' },
  C4: { nombre: 'Medalla Cascada', reto: 'El juicio de las reglas' },
  C5: { nombre: 'Medalla Herencia', reto: '¿Quién hereda?' },
  CF: { nombre: 'Medalla Decorador', reto: 'El robot decorador', final: true },
  J1: { nombre: 'Medalla Sello', reto: 'El sello de agotado' },
  J2: { nombre: 'Medalla Cupo', reto: 'Reserva tu cupo' },
  J3: { nombre: 'Medalla Monitoría', reto: 'Inscripción a la monitoría' },
  JF: { nombre: 'Medalla Apagón', reto: 'El apagón', final: true },
  A1: { nombre: 'Medalla Lectura', reto: 'Mesa de lectura' },
  A2: { nombre: 'Medalla Reparación', reto: 'Reparación en vivo' },
  A3: { nombre: 'Medalla Detective', reto: 'Tablero de detective' },
  AF: { nombre: 'Medalla Revisión', reto: 'Revisa antes de publicar', final: true },
  F1: { nombre: 'Medalla Lanzamiento', reto: 'Lanzamiento de la cartelera', final: true },
};

export const ORDEN_DE_MEDALLAS = [...EDIFICIOS.flatMap((edificio) => edificio.retos), ...CUPULA.retos];

export function grupoDe(id) {
  return (
    EDIFICIOS.find((edificio) => edificio.retos.includes(id)) ?? (CUPULA.retos.includes(id) ? CUPULA : null)
  );
}

export function medallasGanadas(superados) {
  return ORDEN_DE_MEDALLAS.filter((id) => superados.includes(id));
}

export function llavesGanadas(superados) {
  return EDIFICIOS.filter((edificio) => edificio.retos.every((id) => superados.includes(id))).map(
    (edificio) => edificio.id,
  );
}

export function edificiosAbiertos(superados) {
  const llaves = llavesGanadas(superados);
  return EDIFICIOS.filter((_, i) => i === 0 || llaves.includes(EDIFICIOS[i - 1].id)).map(
    (edificio) => edificio.id,
  );
}

export function edificioSiguiente(id) {
  const i = EDIFICIOS.findIndex((edificio) => edificio.id === id);
  return i >= 0 ? (EDIFICIOS[i + 1] ?? null) : null;
}

export function edificioAnterior(id) {
  const i = EDIFICIOS.findIndex((edificio) => edificio.id === id);
  return i > 0 ? EDIFICIOS[i - 1] : null;
}

export function premiosDelReto(id, antes, despues) {
  const premios = [];
  if (MEDALLAS[id]) premios.push({ tipo: 'medalla', id, repetido: antes.includes(id) });
  const llavesAntes = llavesGanadas(antes);
  for (const llave of llavesGanadas(despues)) {
    if (!llavesAntes.includes(llave)) premios.push({ tipo: 'llave', id: llave });
  }
  return premios;
}
