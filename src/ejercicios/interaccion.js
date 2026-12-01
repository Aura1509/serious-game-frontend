import { ejercicioDe } from './asignacion.js';

export function lineasDespues(ejercicio) {
  return ejercicio.despues ?? [ejercicio.gracias];
}

export function conEjercicio(info, ayudados = []) {
  if (info?.tipo !== 'charla') return info;
  const ejercicio = ejercicioDe(info.persona.nombre);
  if (!ejercicio) return info;
  if (ayudados.includes(ejercicio.id)) return { ...info, lineas: lineasDespues(ejercicio) };
  return {
    ...info,
    tipo: 'ejercicio',
    ejercicio: ejercicio.id,
    repaso: false,
    accion: `Ayudar a ${info.persona.nombre} con su ejercicio`,
  };
}

export function consejoDeEjercicio(info) {
  return {
    texto: `Es ${info.persona.nombre}. Necesita ayuda con un ejercicio en su portátil: pulsa Enter para verlo.`,
    gesto: 'saludar',
  };
}

export function consejoPedidoDeEjercicio(info) {
  const accion = info.accion.charAt(0).toLowerCase() + info.accion.slice(1);
  return { texto: `${info.lugar}. Pulsa Enter para ${accion}.`, anunciar: true };
}
