import {
  CUPULA,
  EDIFICIOS,
  MEDALLAS,
  ORDEN_DE_MEDALLAS,
  edificioSiguiente,
  edificiosAbiertos,
  grupoDe,
} from './logros.js';

export const PUNTO_CUPULA = 'INT_Atril';

export function siguienteReto(superados) {
  return ORDEN_DE_MEDALLAS.find((id) => !superados.includes(id)) ?? null;
}

export function palabrasDelPremio(premio, superados) {
  if (premio.tipo === 'llave') {
    const edificio = EDIFICIOS.find((opcion) => opcion.id === premio.id);
    const siguiente = edificioSiguiente(premio.id);
    return siguiente
      ? `¡Completaste el ${edificio.nombre} y ganaste la ${edificio.llave.toLowerCase()}! Con ella se abre el ${siguiente.nombre}: ahí siguen tus retos.`
      : '¡Tienes las cuatro llaves! Ve a la cúpula: desde el atril lanzarás la cartelera.';
  }
  const medalla = MEDALLAS[premio.id];
  const inicio = premio.repetido
    ? `Ya tenías la ${medalla.nombre}, ¡y lo lograste otra vez!`
    : `¡Ganaste la ${medalla.nombre}!`;
  const grupo = grupoDe(premio.id);
  if (!grupo || grupo === CUPULA) return `${inicio} Con ella completas el recorrido.`;
  const total = grupo.retos.length;
  const ganadas = grupo.retos.filter((id) => superados.includes(id)).length;
  const siguiente = edificioSiguiente(grupo.id);
  const abre = siguiente ? `, que abre el ${siguiente.nombre}` : ', la última que necesitas para la cúpula';
  const avance =
    ganadas < total
      ? `Llevas ${ganadas} de ${total} medallas del ${grupo.nombre}: con las ${total} ganas la ${grupo.llave.toLowerCase()}${abre}.`
      : `Ya tienes las ${total} medallas del ${grupo.nombre}.`;
  return `${inicio} Cada reto que superas te da una medalla. ${avance} Tus medallas quedan en la cartelera de la cúpula.`;
}

export function proximoPaso(superados, puntoDe = () => null, puertaDe = () => null) {
  const id = siguienteReto(superados);
  if (!id) {
    return {
      id: null,
      punto: PUNTO_CUPULA,
      objetivo: 'Completaste todos los retos. Tus medallas y llaves están en la cartelera de la cúpula.',
      robot: '¡Completaste todos los retos! Ve a la cúpula a ver tu cartelera de logros.',
    };
  }
  const { reto } = MEDALLAS[id];
  const grupo = grupoDe(id);
  const lugar = grupo.nombre;
  const punto = puntoDe(id);
  if (punto) {
    return {
      id,
      punto,
      objetivo: `Tu siguiente reto es el ${id}, «${reto}», en el ${lugar}. Sigue la columna de luz amarilla.`,
      robot: `Tu siguiente reto es el ${id}, «${reto}», en el ${lugar}. Te muestro el camino: sigue la columna de luz amarilla.`,
    };
  }
  const puerta = edificiosAbiertos(superados).includes(grupo.id) ? puertaDe(grupo.id) : null;
  if (puerta) {
    return {
      id,
      punto: puerta,
      objetivo: `El ${lugar} ya está abierto. Sus retos llegarán en la siguiente versión; mientras tanto, mira tu llave en la cartelera de la cúpula.`,
      robot: `¡El ${lugar} ya está abierto! Sus retos, empezando por el ${id} «${reto}», llegarán en la siguiente versión. Te muestro la entrada: sigue la columna de luz amarilla. Mientras tanto, mira tu llave en la cartelera de la cúpula.`,
    };
  }
  return {
    id,
    punto: PUNTO_CUPULA,
    objetivo: `Mira tus medallas en la pantalla de la cúpula. El siguiente reto, el ${id} «${reto}», estará en el ${lugar} en una próxima versión.`,
    robot: `Tu siguiente reto será el ${id}, «${reto}», en el ${lugar}, pero todavía no está en este prototipo. Mientras tanto, ve a la cúpula y mira tu medalla en la cartelera: sigue la columna de luz amarilla.`,
  };
}
