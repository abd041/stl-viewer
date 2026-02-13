'use client';

import { memo, useMemo } from 'react';
import * as THREE from 'three';

/**
 * Foundation - Base slab/foundation component
 * 
 * @param {Object} props
 * @param {number} props.width - Foundation width
 * @param {number} props.depth - Foundation depth
 * @param {number} props.height - Foundation height/thickness
 * @param {string} props.color - Foundation color
 */
const Foundation = memo(({ 
  width = 4,
  depth = 4,
  height = 0.3,
  color = '#525252'
}) => {
  const geometryArgs = useMemo(() => [width, height, depth], [width, height, depth]);
  const position = useMemo(() => [0, height / 2, 0], [height]);

  return (
    <mesh
      position={position}
      castShadow
      receiveShadow
    >
      <boxGeometry args={geometryArgs} />
      <meshStandardMaterial 
        color={color}
        roughness={0.8}
        metalness={0.1}
      />
    </mesh>
  );
});

Foundation.displayName = 'Foundation';

export default Foundation;
