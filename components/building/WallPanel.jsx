'use client';

import { memo, useMemo } from 'react';
import * as THREE from 'three';

/**
 * WallPanel - Wall panel component with customizable thickness
 * Can be used for all four walls of the building
 * 
 * @param {Object} props
 * @param {number} props.width - Panel width
 * @param {number} props.height - Panel height
 * @param {number} props.thickness - Panel thickness
 * @param {Array} props.position - [x, y, z] position
 * @param {Array} props.rotation - [x, y, z] rotation in radians
 * @param {string} props.color - Panel color
 * @param {string} props.side - Which side: 'front', 'back', 'left', 'right'
 */
const WallPanel = memo(({ 
  width = 4,
  height = 3,
  thickness = 0.1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color = '#6b7280',
  side = 'front'
}) => {
  const geometryArgs = useMemo(() => [width, height, thickness], [width, height, thickness]);
  const panelPosition = useMemo(() => [position[0], position[1] + height / 2, position[2]], [position, height]);

  return (
    <mesh
      position={panelPosition}
      rotation={rotation}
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
  );
});

WallPanel.displayName = 'WallPanel';

export default WallPanel;
