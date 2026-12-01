const LADOS_DE_BANCA = [-0.6, 0.6];
const ADELANTE_BANCA = 0.06;
const ADELANTE_SILLA = 0.03;
const ALCANCE = 1.3;
const OCUPADO = 0.45;

function enfrente(lugar, lateral, adelante) {
  return {
    x: lugar.x + Math.cos(lugar.giro) * lateral + Math.sin(lugar.giro) * adelante,
    z: lugar.z - Math.sin(lugar.giro) * lateral + Math.cos(lugar.giro) * adelante,
    giro: lugar.giro,
  };
}

export function crearAsientos(paisaje) {
  const asientos = [];
  for (const banca of paisaje?.bancas ?? []) {
    for (const lado of LADOS_DE_BANCA) {
      asientos.push({ ...enfrente(banca, lado, ADELANTE_BANCA), clase: 'banca' });
    }
  }
  for (const silla of paisaje?.estudio?.sillas ?? []) {
    asientos.push({ ...enfrente(silla, 0, ADELANTE_SILLA), clase: 'silla' });
  }
  return asientos.map((asiento, i) => ({ ...asiento, nombre: `ASIENTO_${asiento.clase}_${i}` }));
}

export function asientoLibreCercano(posicion, asientos, personas = []) {
  let elegido = null;
  let distancia = ALCANCE;
  for (const asiento of asientos) {
    const lejania = Math.hypot(asiento.x - posicion.x, asiento.z - posicion.z);
    if (lejania >= distancia) continue;
    const ocupado = personas.some(
      (persona) =>
        persona.tipo === 'sentada' &&
        Math.hypot(persona.grupo.position.x - asiento.x, persona.grupo.position.z - asiento.z) < OCUPADO,
    );
    if (ocupado) continue;
    elegido = asiento;
    distancia = lejania;
  }
  return elegido;
}
