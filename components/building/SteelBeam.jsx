'use client';

import { memo, useMemo } from 'react';
import * as THREE from 'three';

/**
 * SteelBeam - Structural steel beam component
 * Supports horizontal, vertical, and diagonal orientations
 * 
 * @param {Object} props
 * @param {number} props.length - Beam length
 * @param {number} props.width - Beam width (flange width)
 * @param {number} props.height - Beam height (web height)
 * @param {Array} props.startPosition - [x, y, z] start position
 * @param {Array} props.endPosition - [x, y, z] end position (optional, uses length if not provided)
 * @param {string} props.color - Beam color
 * @param {string} props.orientation - 'horizontal', 'vertical', or 'diagonal'
 */
const SteelBeam = memo(({ 
  length = 4,
  width = 0.2,
  height = 0.15,
  startPosition = [0, 0, 0],
  endPosition = null,
  color = '#6b7280',
  orientation = 'horizontal'
}) => {
  // Calculate position and rotation based on orientation
  const { position, rotation } = useMemo(() => {
    if (endPosition) {
      // Calculate from start to end position
      const dx = endPosition[0] - startPosition[0];
      const dy = endPosition[1] - startPosition[1];
      const dz = endPosition[2] - startPosition[2];
      const calculatedLength = Math.sqrt(dx * dx + dy * dy + dz * dz);
      
      const midX = (startPosition[0] + endPosition[0]) / 2;
      const midY = (startPosition[1] + endPosition[1]) / 2;
      const midZ = (startPosition[2] + endPosition[2]) / 2;
      
      // Calculate rotation
      let rotX = 0;
      let rotY = 0;
      let rotZ = 0;
      
      if (dy !== 0) {
        rotX = Math.atan2(dy, Math.sqrt(dx * dx + dz * dz));
      }
      if (dx !== 0 || dz !== 0) {
        rotY = Math.atan2(dx, dz);
      }
      
      return {
        position: [midX, midY, midZ],
        rotation: [rotX, rotY, rotZ],
        length: calculatedLength
      };
    }
    
    // Default horizontal orientation
    switch (orientation) {
      case 'vertical':
        return {
          position: [startPosition[0], startPosition[1] + length / 2, startPosition[2]],
          rotation: [0, 0, 0],
          length
        };
      case 'diagonal':
        return {
          position: [startPosition[0] + length / 2, startPosition[1] + length / 2, startPosition[2]],
          rotation: [Math.PI / 4, 0, 0],
          length
        };
      default: // horizontal
        return {
          position: [startPosition[0] + length / 2, startPosition[1], startPosition[2]],
          rotation: [0, 0, 0],
          length
        };
    }
  }, [length, startPosition, endPosition, orientation]);

  const geometryArgs = useMemo(() => [length, height, width], [length, height, width]);

  return (
    <mesh
      position={position}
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

SteelBeam.displayName = 'SteelBeam';

export default SteelBeam;
