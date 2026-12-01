import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { crearNeones, encenderNeones, liberarNeones } from './neon.js';

export default function NeonDeNoche({ campus, reloj }) {
  const neones = useMemo(() => crearNeones(campus.escenario), [campus]);

  useEffect(() => () => liberarNeones(neones), [neones]);

  useFrame(() => encenderNeones(neones, reloj.cielo?.artificial ?? 0));

  return neones.map((neon) => <primitive key={neon.clave} object={neon.lineas} />);
}
