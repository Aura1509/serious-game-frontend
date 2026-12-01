import { PERFIL_JUGADOR, crearHumano } from './humano.js';
import { crearPersonaje } from './elenco.js';
import { JUGADORA } from './conversaciones.js';

function quitarPersonaje(avatar) {
  const anterior = avatar.userData.personaje;
  if (!anterior) return;
  avatar.remove(anterior.grupo);
  for (const material of anterior.materiales) material.dispose();
  avatar.userData.personaje = null;
}

export function vestirAvatar(campus, recursos = null, aspecto = JUGADORA, perfil = PERFIL_JUGADOR) {
  const avatar = campus.avatar;
  if (avatar.userData.humano) return avatar.userData.humano;
  if (avatar.userData.personaje && avatar.userData.aspecto === aspecto) return avatar.userData.personaje;
  const partes = avatar.userData.partes;
  if (partes?.cuerpo) partes.cuerpo.visible = false;
  const modelo = recursos?.modelos?.[aspecto.modelo] ?? recursos?.modelos?.[JUGADORA.modelo];
  if (modelo) {
    quitarPersonaje(avatar);
    const personaje = crearPersonaje(modelo, recursos.animaciones, {
      ...aspecto,
      marchas: 'jugador',
      jugador: true,
    });
    avatar.add(personaje.grupo);
    avatar.userData.personaje = personaje;
    avatar.userData.aspecto = aspecto;
    avatar.userData.partes = { ...partes, materiales: personaje.materiales };
    return personaje;
  }
  const humano = crearHumano(perfil, { resolucionCara: 512 });
  humano.material.alphaHash = true;
  avatar.add(humano.grupo);
  avatar.userData.humano = humano;
  avatar.userData.partes = { ...partes, materiales: [humano.material] };
  return humano;
}
