import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

function crearBrillo() {
  const lienzo = document.createElement('canvas');
  lienzo.width = 128;
  lienzo.height = 128;
  const contexto = lienzo.getContext?.('2d');
  if (!contexto) return null;
  const degradado = contexto.createRadialGradient(64, 64, 6, 64, 64, 64);
  degradado.addColorStop(0, 'rgba(255, 216, 77, 0.85)');
  degradado.addColorStop(0.55, 'rgba(255, 128, 64, 0.3)');
  degradado.addColorStop(1, 'rgba(255, 110, 60, 0)');
  contexto.fillStyle = degradado;
  contexto.fillRect(0, 0, 128, 128);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  return textura;
}

export default function Pedestal({ avatar, reducirMovimiento }) {
  const grupo = useRef(null);
  const anillo = useRef(null);
  const brillo = useMemo(() => crearBrillo(), []);

  useEffect(() => () => brillo?.dispose(), [brillo]);

  useFrame((state) => {
    if (!grupo.current || !anillo.current) return;
    grupo.current.position.copy(avatar.position);
    grupo.current.position.y += 0.03;
    const tiempo = reducirMovimiento ? 0 : state.clock.elapsedTime;
    anillo.current.rotation.z = tiempo * 0.7;
    anillo.current.material.opacity = 0.7 + Math.sin(tiempo * 2.4) * 0.2;
  });

  return (
    <group ref={grupo}>
      <mesh rotation-x={-Math.PI / 2} renderOrder={2}>
        <circleGeometry args={[1, 48]} />
        <meshBasicMaterial
          map={brillo}
          color={brillo ? '#ffffff' : '#ffb347'}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={anillo} rotation-x={-Math.PI / 2} position-y={0.01} renderOrder={3}>
        <ringGeometry args={[0.8, 0.88, 64, 1, 0, Math.PI * 1.6]} />
        <meshBasicMaterial
          color="#ffd84d"
          transparent
          opacity={0.8}
          depthWrite={false}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
