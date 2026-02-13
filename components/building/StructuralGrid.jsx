'use client';

import { memo, useMemo } from 'react';
import * as THREE from 'three';

/**
 * StructuralGrid - Visual grid system for building alignment
 * Helps visualize structural layout
 * 
 * @param {Object} props
 * @param {number} props.width - Building width
 * @param {number} props.depth - Building depth
 * @param {number} props.height - Building height
 * @param {number} props.gridSpacing - Grid spacing
 * @param {boolean} props.showGrid - Show/hide grid
 * @param {string} props.color - Grid color
 */
const StructuralGrid = memo(({ 
  width = 4,
  depth = 4,
  height = 3,
  gridSpacing = 1,
  showGrid = false,
  color = '#94a3b8'
}) => {
  if (!showGrid) return null;

  const gridLines = useMemo(() => {
    const lines = [];
    const opacity = 0.3;

    // Horizontal grid lines (X-Z plane at different Y levels)
    for (let y = 0; y <= height; y += gridSpacing) {
      // Lines along X axis
      for (let z = -depth / 2; z <= depth / 2; z += gridSpacing) {
        const points = [
          [-width / 2, y, z],
          [width / 2, y, z]
        ];
        lines.push({ points, key: `x-${y}-${z}` });
      }
      
      // Lines along Z axis
      for (let x = -width / 2; x <= width / 2; x += gridSpacing) {
        const points = [
          [x, y, -depth / 2],
          [x, y, depth / 2]
        ];
        lines.push({ points, key: `z-${y}-${x}` });
      }
    }

    // Vertical grid lines
    for (let x = -width / 2; x <= width / 2; x += gridSpacing) {
      for (let z = -depth / 2; z <= depth / 2; z += gridSpacing) {
        const points = [
          [x, 0, z],
          [x, height, z]
        ];
        lines.push({ points, key: `v-${x}-${z}` });
      }
    }

    return lines;
  }, [width, depth, height, gridSpacing]);

  return (
    <group>
      {gridLines.map(({ points, key }) => {
        const geometry = new THREE.BufferGeometry().setFromPoints(
          points.map(p => new THREE.Vector3(...p))
        );
        return (
          <line key={key} geometry={geometry}>
            <lineBasicMaterial color={color} transparent opacity={0.3} />
          </line>
        );
      })}
    </group>
  );
});

StructuralGrid.displayName = 'StructuralGrid';

export default StructuralGrid;
