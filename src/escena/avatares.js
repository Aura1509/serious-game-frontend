import { JUGADOR, JUGADORA } from './conversaciones.js';

export const GRUPOS = [
  { id: 'mujer', nombre: 'Mujer' },
  { id: 'hombre', nombre: 'Hombre' },
];

const aspecto = (modelo, sexo, altura) => ({ modelo, sexo, altura, tintes: {} });

export const AVATARES = [
  { id: 'valentina', grupo: 'mujer', nombre: 'Valentina', aspecto: JUGADORA },
  { id: 'amara', grupo: 'mujer', nombre: 'Amara', aspecto: aspecto('amara', 'f', 1.63) },
  { id: 'sofia', grupo: 'mujer', nombre: 'Sofía', aspecto: aspecto('sofia', 'f', 1.65) },
  { id: 'mateo', grupo: 'hombre', nombre: 'Mateo', aspecto: JUGADOR },
  { id: 'jamal', grupo: 'hombre', nombre: 'Jamal', aspecto: aspecto('jamal', 'm', 1.77) },
  { id: 'kenji', grupo: 'hombre', nombre: 'Kenji', aspecto: aspecto('kenji', 'm', 1.73) },
];

export const AVATAR_INICIAL = AVATARES[0].id;

export function avatarPorId(id) {
  return AVATARES.find((avatar) => avatar.id === id) ?? AVATARES[0];
}

export function avataresDelGrupo(grupo) {
  return AVATARES.filter((avatar) => avatar.grupo === grupo);
}
