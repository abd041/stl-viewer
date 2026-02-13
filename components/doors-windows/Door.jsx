'use client';

import { memo, useMemo } from 'react';
import * as THREE from 'three';

/**
 * Door types configuration
 */
const DOOR_TYPES = {
  sliding: {
    name: 'Sliding Door',
    frameWidth: 0.1,
    frameDepth: 0.15,
  },
  rollUp: {
    name: 'Roll-Up Door',
    frameWidth: 0.1,
    frameDepth: 0.15,
  },
  walkIn: {
    name: 'Walk-In Door',
    frameWidth: 0.08,
    frameDepth: 0.12,
  },
};

/**
 * Door - Door component with multiple types
 * 
 * @param {Object} props
 * @param {string} props.type - Door type: 'sliding', 'rollUp', 'walkIn'
 * @param {number} props.width - Door width
 * @param {number} props.height - Door height
 * @param {Array} props.position - [x, y, z] position on wall
 * @param {string} props.wallSide - Which wall: 'front', 'back', 'left', 'right'
 * @param {string} props.color - Door color
 * @param {string} props.frameColor - Frame color
 */
const Door = memo(({ 
  type = 'walkIn',
  width = 0.9,
  height = 2.1,
  position = [0, 0, 0],
  wallSide = 'front',
  color = '#1f2937',
  frameColor = '#6b7280'
}) => {
  const doorConfig = DOOR_TYPES[type] || DOOR_TYPES.walkIn;
  
  // Calculate position offset based on wall side
  const { offset, rotation } = useMemo(() => {
    const [x, y, z] = position;
    switch (wallSide) {
      case 'front':
        return { offset: [x, y + height / 2, z], rotation: [0, 0, 0] };
      case 'back':
        return { offset: [x, y + height / 2, z], rotation: [0, Math.PI, 0] };
      case 'left':
        return { offset: [x, y + height / 2, z], rotation: [0, Math.PI / 2, 0] };
      case 'right':
        return { offset: [x, y + height / 2, z], rotation: [0, -Math.PI / 2, 0] };
      default:
        return { offset: [x, y + height / 2, z], rotation: [0, 0, 0] };
    }
  }, [position, height, wallSide]);

  const frameGeometryArgs = useMemo(() => [
    width + doorConfig.frameWidth * 2,
    height + doorConfig.frameWidth * 2,
    doorConfig.frameDepth
  ], [width, height, doorConfig]);

  const doorGeometryArgs = useMemo(() => [
    width,
    height,
    0.05
  ], [width, height]);

  return (
    <group position={offset} rotation={rotation}>
      {/* Door Frame */}
      <mesh
        position={[0, 0, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={frameGeometryArgs} />
        <meshStandardMaterial 
          color={frameColor}
          metalness={0.85}
          roughness={0.15}
        />
      </mesh>

      {/* Door Panel */}
      <mesh
        position={[0, 0, doorConfig.frameDepth / 2 + 0.025]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={doorGeometryArgs} />
        <meshStandardMaterial 
          color={color}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      {/* Door Handle (for walk-in doors) */}
      {type === 'walkIn' && (
        <mesh
          position={[width / 2 - 0.1, 0, doorConfig.frameDepth / 2 + 0.05]}
          castShadow
        >
          <cylinderGeometry args={[0.01, 0.01, 0.05, 8]} />
          <meshStandardMaterial 
            color="#d4d4d8"
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
      )}
    </group>
  );
});

Door.displayName = 'Door';

export default Door;
export { DOOR_TYPES };
