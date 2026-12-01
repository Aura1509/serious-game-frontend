import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  Bloom,
  EffectComposer,
  HueSaturation,
  N8AO,
  SMAA,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';

const BRILLO_DE_DIA = 0.5;
const BRILLO_DE_NOCHE = 0.85;

export default function Efectos({ reloj }) {
  const brillo = useRef(null);

  useFrame(() => {
    const efecto = brillo.current;
    if (!efecto || !reloj) return;
    efecto.intensity = BRILLO_DE_DIA + (BRILLO_DE_NOCHE - BRILLO_DE_DIA) * reloj.cielo.artificial;
  });

  return (
    <EffectComposer multisampling={0}>
      <N8AO
        aoRadius={1.6}
        distanceFalloff={0.5}
        intensity={2.2}
        aoSamples={8}
        denoiseSamples={4}
        denoiseRadius={12}
      />
      <Bloom
        ref={brillo}
        mipmapBlur
        luminanceThreshold={1.05}
        luminanceSmoothing={0.25}
        intensity={BRILLO_DE_DIA}
      />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <HueSaturation saturation={0.12} />
      <Vignette offset={0.32} darkness={0.42} />
      <SMAA />
    </EffectComposer>
  );
}
