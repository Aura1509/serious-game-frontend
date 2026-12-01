import { describe, expect, it } from 'vitest';
import { AVATARES, AVATAR_INICIAL, GRUPOS, avatarPorId, avataresDelGrupo } from '../src/escena/avatares.js';
import { MODELOS, sexoDelModelo } from '../src/escena/elenco.js';
import { guardarAvatar, leerAvatar } from '../src/ui/preferencias.js';

function almacenDePrueba() {
  const datos = new Map();
  return {
    getItem: (clave) => (datos.has(clave) ? datos.get(clave) : null),
    setItem: (clave, valor) => datos.set(clave, String(valor)),
  };
}

describe('elección de avatar', () => {
  it('ofrece tres avatares de mujer y tres de hombre, con modelos que el juego carga', () => {
    expect(GRUPOS.map((grupo) => avataresDelGrupo(grupo.id).length)).toEqual([3, 3]);
    for (const avatar of avataresDelGrupo('mujer')) expect(sexoDelModelo(avatar.aspecto.modelo)).toBe('f');
    for (const avatar of avataresDelGrupo('hombre')) expect(sexoDelModelo(avatar.aspecto.modelo)).toBe('m');
    for (const avatar of AVATARES) expect(MODELOS).toContain(avatar.aspecto.modelo);
    expect(new Set(AVATARES.map((avatar) => avatar.id)).size).toBe(AVATARES.length);
    expect(new Set(AVATARES.map((avatar) => avatar.aspecto.modelo)).size).toBe(AVATARES.length);
  });

  it('vuelve al avatar inicial si el guardado no existe o es de la versión anterior', () => {
    expect(avatarPorId('no-existe').id).toBe(AVATAR_INICIAL);
    expect(avatarPorId('hombre-buzo').id).toBe(AVATAR_INICIAL);
    expect(avatarPorId('mateo').grupo).toBe('hombre');
    expect(avatarPorId('kenji').grupo).toBe('hombre');
    expect(avatarPorId('amara').grupo).toBe('mujer');
  });

  it('recuerda el avatar elegido en el navegador', () => {
    const almacen = almacenDePrueba();
    expect(leerAvatar(almacen)).toBe('');
    guardarAvatar('jamal', almacen);
    expect(leerAvatar(almacen)).toBe('jamal');
  });
});
