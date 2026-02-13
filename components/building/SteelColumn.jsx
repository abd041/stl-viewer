'use client';

import { memo, useMemo } from 'react';
import * as THREE from 'three';

/**
 * SteelColumn - Structural steel column component
 * Supports corner, intermediate, and custom positions
 * 
 * @param {Object} props
 * @param {number} props.height - Column height
 * @param {number} props.width - Column width (square cross-section)
 * @param {number} props.depth - Column depth (square cross-section)
 * @param {Array} props.position - [x, y, z] position
 * @param {string} props.color - Column color
 * @param {boolean} props.showBase - Show base plate
 */
const SteelColumn = memo(({ 
  height = 3,
  width = 0.15,
  depth = 0.15,
  position = [0, 0, 0],
  color = '#6b7280',
  showBase = true
}) => {
  const geometryArgs = useMemo(() => [width, height, depth], [width, height, depth]);
  const basePlateArgs = useMemo(() => [width * 2, 0.05, depth * 2], [width, depth]);
  const columnPosition = useMemo(() => [position[0], height / 2, position[2]], [position, height]);
  const basePosition = useMemo(() => [position[0], 0.025, position[2]], [position]);

  return (
    <group>
      {/* Main column */}
      <mesh
        position={columnPosition}
        castShadow
        receiveShadow
      >
        <boxGeometry args={geometryArgs} />
        <meshStandardMaterial 
          color={color}
          metalness={0.85}
          roughness={0.15}
        />
      </mesh>

      {/* Base plate (optional) */}
      {showBase && (
        <mesh
          position={basePosition}
          castShadow
          receiveShadow
        >
          <boxGeometry args={basePlateArgs} />
          <meshStandardMaterial 
            color={color}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
      )}
    </group>
  );
});

SteelColumn.displayName = 'SteelColumn';

export default SteelColumn;
