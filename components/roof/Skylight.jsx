'use client';

import { memo, useMemo } from 'react';
import * as THREE from 'three';

/**
 * Skylight - Roof window/skylight component
 * 
 * @param {Object} props
 * @param {Array} props.position - [x, y, z] position on roof
 * @param {number} props.width - Skylight width
 * @param {number} props.height - Skylight height
 * @param {string} props.frameColor - Frame color
 */
const Skylight = memo(({ 
  position = [0, 0, 0],
  width = 1.0,
  height = 0.8,
  frameColor = '#6b7280'
}) => {
  const frameWidth = 0.08;
  const frameGeometryArgs = useMemo(() => [
    width + frameWidth * 2,
    height + frameWidth * 2,
    0.1
  ], [width, height, frameWidth]);

  const glassGeometryArgs = useMemo(() => [width, height, 0.02], [width, height]);

  return (
    <group position={position}>
      {/* Frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={frameGeometryArgs} />
        <meshStandardMaterial color={frameColor} metalness={0.85} roughness={0.15} />
      </mesh>
      
      {/* Glass */}
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={glassGeometryArgs} />
        <meshStandardMaterial 
          color="#e0f2fe"
          transparent
          opacity={0.4}
          metalness={0.1}
          roughness={0.1}
        />
      </mesh>
    </group>
  );
});

Skylight.displayName = 'Skylight';

export default Skylight;
