import { datosDePersona } from './conversaciones.js';
import { EDIFICIOS as DEL_RECORRIDO, MEDALLAS, edificioAnterior } from '../logros/logros.js';

const EDIFICIOS = {
  HTML: 'del edificio HTML',
  CSS: 'del edificio CSS',
  JS: 'del edificio JavaScript',
  GENAI: 'del laboratorio de IA',
};
const AULAS = { A1: 'Aula 1', A2: 'Aula 2', A3: 'Aula 3' };
const RETOS = {
  INT_HTML_Aula_A1: ['H1'],
  INT_HTML_Aula_A2: ['H2', 'H3'],
  INT_HTML_Aula_A3: ['H4'],
  INT_HTML_Examen: ['HF'],
};
const ENTRADAS = {
  HTML: 'El reto H1 está en el aula 1 de este piso; H2 y H3, en el aula 2 del segundo piso; H4, en el aula 3 del tercero, y el reto final HF, en el vestíbulo del tercer piso.',
};

export function puntoDelReto(id) {
  return Object.keys(RETOS).find((punto) => RETOS[punto].includes(id)) ?? null;
}

export function retoDelPunto(nombre, superados = []) {
  const lista = RETOS[nombre];
  if (!lista) return null;
  return lista.find((id) => !superados.includes(id)) ?? lista.at(-1);
}

function entradaCerrada(clave, lugar) {
  const edificio = DEL_RECORRIDO.find((opcion) => opcion.id === clave);
  const anterior = edificioAnterior(clave);
  return {
    tipo: 'aviso',
    lugar,
    accion: 'Leer la entrada',
    aviso: `El ${edificio.nombre} está cerrado. Necesitas la ${anterior.llave.toLowerCase()}: se gana al completar todos los retos del ${anterior.nombre}.`,
  };
}

export function describirInteraccion(nombre, { abiertos, superados = [] } = {}) {
  const persona = datosDePersona(nombre);
  if (persona) {
    return {
      tipo: 'charla',
      persona,
      lugar: `${persona.nombre}, ${persona.rol}`,
      accion: `Hablar con ${persona.nombre}`,
    };
  }
  if (nombre.startsWith('ASIENTO_')) {
    const silla = nombre.startsWith('ASIENTO_silla');
    return {
      tipo: 'asiento',
      lugar: silla ? 'Silla de la zona de estudio' : 'Banca',
      accion: silla ? 'Sentarte en la silla' : 'Sentarte en la banca',
    };
  }
  if (nombre === 'INT_Guia') {
    return { tipo: 'ayuda', lugar: 'Tablero de bienvenida', accion: 'Leer cómo se juega' };
  }
  if (nombre === 'INT_Atril') {
    return {
      tipo: 'aviso',
      lugar: 'Atril de la cúpula',
      accion: 'Ver el atril',
      aviso: 'Aquí se lanzará la cartelera al final del recorrido, cuando tengas las cuatro llaves.',
    };
  }
  const [, clave, tipo, aula] = nombre.split('_');
  const edificio = EDIFICIOS[clave] ?? 'del campus';
  const reto = retoDelPunto(nombre, superados);
  if (reto) {
    const verbo = superados.includes(reto) ? 'Repetir' : 'Empezar';
    return {
      tipo: 'reto',
      reto,
      lugar: tipo === 'Examen' ? `Reto final ${edificio}` : `${AULAS[aula]} ${edificio}`,
      accion: `${verbo} el reto ${reto}: ${MEDALLAS[reto].reto}`,
    };
  }
  if (tipo === 'Puerta') {
    if (abiertos && edificioAnterior(clave) && !abiertos.includes(clave))
      return entradaCerrada(clave, `Entrada ${edificio}`);
    const extra = ENTRADAS[clave] ?? 'Sus retos todavía no están en el prototipo.';
    return {
      tipo: 'aviso',
      lugar: `Entrada ${edificio}`,
      accion: 'Leer la entrada',
      aviso: `Entrada ${edificio}. ${extra}`,
    };
  }
  if (tipo === 'Aula') {
    return {
      tipo: 'aviso',
      lugar: `${AULAS[aula] ?? 'Aula'} ${edificio}`,
      accion: 'Ver el aula',
      aviso: 'El reto de esta aula todavía no está disponible en el prototipo.',
    };
  }
  if (tipo === 'Examen') {
    return {
      tipo: 'aviso',
      lugar: `Reto final ${edificio}`,
      accion: 'Ver el reto final',
      aviso: 'El reto final de este edificio todavía no está disponible en el prototipo.',
    };
  }
  return {
    tipo: 'aviso',
    lugar: 'Punto del campus',
    accion: 'Interactuar',
    aviso: 'Aquí no hay nada todavía.',
  };
}
