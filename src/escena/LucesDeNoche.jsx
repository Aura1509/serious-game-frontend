import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  apagarVentanas,
  encenderMateriales,
  materialesNocturnos,
  ordenarFaroles,
  prepararVentanas,
  repartirFaroles,
  ubicarFaroles,
} from './faroles.js';
import { entradasDe } from './neon.js';

const INTENSIDAD_FAROL = 55;

export default function LucesDeNoche({ campus, materiales, reloj, ligera }) {
  const faroles = useMemo(
    () => [...ubicarFaroles(campus.escenario), ...entradasDe(campus.cierres)],
    [campus],
  );
  const nocturnos = useMemo(() => materialesNocturnos(campus, materiales), [campus, materiales]);
  const cantidad = Math.min(faroles.length, ligera ? 3 : 5);
  const estados = useMemo(
    () => Array.from({ length: cantidad }, () => ({ farol: -1, nivel: 0 })),
    [cantidad],
  );
  const orden = useMemo(() => faroles.map((_, i) => i), [faroles]);
  const luces = useRef([]);

  useEffect(() => {
    prepararVentanas(nocturnos);
    return () => apagarVentanas(nocturnos);
  }, [nocturnos]);

  useFrame((_, delta) => {
    const { artificial } = reloj.cielo;
    encenderMateriales(nocturnos, artificial);
    if (!cantidad) return;
    ordenarFaroles(orden, faroles, campus.avatar.position);
    repartirFaroles(estados, orden, cantidad, Math.min(delta, 0.1));
    estados.forEach((estado, i) => {
      const luz = luces.current[i];
      if (!luz) return;
      if (estado.farol >= 0) luz.position.copy(faroles[estado.farol]);
      luz.intensity = INTENSIDAD_FAROL * artificial * estado.nivel;
    });
  });

  return estados.map((_, i) => (
    <pointLight
      key={i}
      ref={(elemento) => {
        luces.current[i] = elemento;
      }}
      color="#ffb866"
      intensity={0}
      distance={22}
      decay={2}
    />
  ));
}
