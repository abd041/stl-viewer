'use client';

import { memo, useMemo } from 'react';
import * as THREE from 'three';

/**
 * GutterSystem - Gutter system around roof edges
 * 
 * @param {Object} props
 * @param {number} props.width - Building width
 * @param {number} props.depth - Building depth
 * @param {number} props.height - Building height
 * @param {number} props.roofHeight - Roof height
 * @param {number} props.overhang - Roof overhang
 * @param {string} props.color - Gutter color
 * @param {boolean} props.showGutter - Show/hide gutter
 */
const GutterSystem = memo(({ 
  width = 4,
  depth = 4,
  height = 3,
  roofHeight = 0.8,
  overhang = 0.2,
  color = '#6b7280',
  showGutter = false
}) => {
  if (!showGutter) return null;

  const gutterWidth = 0.15;
  const gutterHeight = 0.1;
  const gutterDepth = 0.15;
  const roofY = height + roofHeight;
  
  const gutterGeometryArgs = useMemo(() => [gutterWidth, gutterHeight, gutterDepth], [gutterWidth, gutterHeight, gutterDepth]);
  const halfWidth = width / 2 + overhang;
  const halfDepth = depth / 2 + overhang;

  const gutters = useMemo(() => [
    // Front gutter
    { position: [0, roofY, -halfDepth], rotation: [0, 0, 0], length: width + overhang * 2 },
    // Back gutter
    { position: [0, roofY, halfDepth], rotation: [0, 0, 0], length: width + overhang * 2 },
    // Left gutter
    { position: [-halfWidth, roofY, 0], rotation: [0, Math.PI / 2, 0], length: depth + overhang * 2 },
    // Right gutter
    { position: [halfWidth, roofY, 0], rotation: [0, Math.PI / 2, 0], length: depth + overhang * 2 },
  ], [width, depth, roofY, halfWidth, halfDepth, overhang]);

  return (
    <group>
      {gutters.map((gutter, index) => (
        <mesh key={index} position={gutter.position} rotation={gutter.rotation} castShadow>
          <boxGeometry args={[gutter.length, gutterHeight, gutterDepth]} />
          <meshStandardMaterial color={color} metalness={0.85} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
});

GutterSystem.displayName = 'GutterSystem';

export default GutterSystem;
