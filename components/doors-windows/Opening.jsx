'use client';

import { memo, useMemo } from 'react';
import * as THREE from 'three';

/**
 * Opening - Wall cutout for doors and windows
 * Creates a visual opening in the wall panel
 * 
 * @param {Object} props
 * @param {number} props.width - Opening width
 * @param {number} props.height - Opening height
 * @param {Array} props.position - [x, y, z] position
 * @param {string} props.wallSide - Which wall: 'front', 'back', 'left', 'right'
 * @param {number} props.wallThickness - Thickness of the wall
 */
const Opening = memo(({ 
  width = 0.9,
  height = 2.1,
  position = [0, 0, 0],
  wallSide = 'front',
  wallThickness = 0.1
}) => {
  // Calculate position and rotation based on wall side
  const { offset, rotation } = useMemo(() => {
    const [x, y, z] = position;
    const depth = wallThickness + 0.01; // Slightly deeper than wall
    
    switch (wallSide) {
      case 'front':
        return { 
          offset: [x, y + height / 2, z - wallThickness / 2], 
          rotation: [0, 0, 0] 
        };
      case 'back':
        return { 
          offset: [x, y + height / 2, z + wallThickness / 2], 
          rotation: [0, Math.PI, 0] 
        };
      case 'left':
        return { 
          offset: [x - wallThickness / 2, y + height / 2, z], 
          rotation: [0, Math.PI / 2, 0] 
        };
      case 'right':
        return { 
          offset: [x + wallThickness / 2, y + height / 2, z], 
          rotation: [0, -Math.PI / 2, 0] 
        };
      default:
        return { 
          offset: [x, y + height / 2, z - wallThickness / 2], 
          rotation: [0, 0, 0] 
        };
    }
  }, [position, height, wallSide, wallThickness]);

  const geometryArgs = useMemo(() => [width, height, wallThickness + 0.01], [width, height, wallThickness]);

  return (
    <mesh
      position={offset}
      rotation={rotation}
    >
      <boxGeometry args={geometryArgs} />
      <meshStandardMaterial 
        color="#000000"
        transparent
        opacity={0}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
});

Opening.displayName = 'Opening';

export default Opening;
