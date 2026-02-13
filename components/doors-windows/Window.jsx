'use client';

import { memo, useMemo } from 'react';
import * as THREE from 'three';

/**
 * Window types configuration
 */
const WINDOW_TYPES = {
  fixed: {
    name: 'Fixed Window',
    frameWidth: 0.08,
    frameDepth: 0.12,
    hasGlass: true,
  },
  sliding: {
    name: 'Sliding Window',
    frameWidth: 0.1,
    frameDepth: 0.15,
    hasGlass: true,
  },
  awning: {
    name: 'Awning Window',
    frameWidth: 0.08,
    frameDepth: 0.12,
    hasGlass: true,
  },
};

/**
 * Window - Window component with multiple types
 * 
 * @param {Object} props
 * @param {string} props.type - Window type: 'fixed', 'sliding', 'awning'
 * @param {number} props.width - Window width
 * @param {number} props.height - Window height
 * @param {Array} props.position - [x, y, z] position on wall
 * @param {string} props.wallSide - Which wall: 'front', 'back', 'left', 'right'
 * @param {string} props.frameColor - Frame color
 */
const Window = memo(({ 
  type = 'fixed',
  width = 1.2,
  height = 0.8,
  position = [0, 0, 0],
  wallSide = 'front',
  frameColor = '#6b7280'
}) => {
  const windowConfig = WINDOW_TYPES[type] || WINDOW_TYPES.fixed;
  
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
    width + windowConfig.frameWidth * 2,
    height + windowConfig.frameWidth * 2,
    windowConfig.frameDepth
  ], [width, height, windowConfig]);

  const glassGeometryArgs = useMemo(() => [
    width,
    height,
    0.02
  ], [width, height]);

  return (
    <group position={offset} rotation={rotation}>
      {/* Window Frame */}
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

      {/* Glass Panel */}
      {windowConfig.hasGlass && (
        <mesh
          position={[0, 0, windowConfig.frameDepth / 2 + 0.01]}
        >
          <boxGeometry args={glassGeometryArgs} />
          <meshStandardMaterial 
            color="#e0f2fe"
            transparent
            opacity={0.3}
            metalness={0.1}
            roughness={0.1}
          />
        </mesh>
      )}

      {/* Window Divider (for sliding windows) */}
      {type === 'sliding' && (
        <mesh
          position={[0, 0, windowConfig.frameDepth / 2 + 0.015]}
          castShadow
        >
          <boxGeometry args={[0.02, height, 0.01]} />
          <meshStandardMaterial 
            color={frameColor}
            metalness={0.85}
            roughness={0.15}
          />
        </mesh>
      )}
    </group>
  );
});

Window.displayName = 'Window';

export default Window;
export { WINDOW_TYPES };
