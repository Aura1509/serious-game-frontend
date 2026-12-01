import { EDIFICIOS, MEDALLAS, edificioSiguiente } from './logros.js';
import { imagenDeLlave, imagenDeMedalla } from './dibujos.js';

export function textoDelPremio(premio) {
  if (premio.tipo === 'llave') {
    const edificio = EDIFICIOS.find((opcion) => opcion.id === premio.id);
    const siguiente = edificioSiguiente(premio.id);
    return {
      aviso: '¡Conseguiste una llave!',
      nombre: edificio.llave,
      detalle: `Completaste todos los retos del ${edificio.nombre}.`,
      cierre: siguiente
        ? `Ya puedes entrar al ${siguiente.nombre}.`
        : 'Con las cuatro llaves ya puedes lanzar la cartelera en la cúpula.',
      imagen: imagenDeLlave(premio.id),
    };
  }
  const medalla = MEDALLAS[premio.id];
  return {
    aviso: premio.repetido ? '¡Superaste el reto otra vez!' : '¡Nueva medalla!',
    nombre: medalla.nombre,
    detalle: `Reto ${premio.id}: ${medalla.reto}.`,
    cierre: 'Ya está en la cartelera de logros de la cúpula.',
    imagen: imagenDeMedalla(premio.id),
  };
}
