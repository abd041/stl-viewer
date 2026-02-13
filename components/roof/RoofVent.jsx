'use client';

import { memo, useMemo } from 'react';
import * as THREE from 'three';

/**
 * RoofVent - Roof ventilation component
 * 
 * @param {Object} props
 * @param {Array} props.position - [x, y, z] position on roof
 * @param {number} props.size - Vent size
 * @param {string} props.color - Vent color
 */
const RoofVent = memo(({ 
  position = [0, 0, 0],
  size = 0.3,
  color = '#6b7280'
}) => {
  const ventGeometryArgs = useMemo(() => [size, size * 0.3, size], [size]);
  const capGeometryArgs = useMemo(() => [size * 1.1, size * 0.1, size * 1.1], [size]);

  return (
    <group position={position}>
      {/* Vent base */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={ventGeometryArgs} />
        <meshStandardMaterial color={color} metalness={0.85} roughness={0.15} />
      </mesh>
      
      {/* Vent cap */}
      <mesh position={[0, size * 0.2, 0]} castShadow>
        <boxGeometry args={capGeometryArgs} />
        <meshStandardMaterial color={color} metalness={0.85} roughness={0.15} />
      </mesh>
    </group>
  );
});

RoofVent.displayName = 'RoofVent';

export default RoofVent;
