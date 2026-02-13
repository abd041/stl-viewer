'use client';

import { memo, useMemo } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

/**
 * DimensionLabel - 3D label component for displaying dimensions
 * 
 * @param {Object} props
 * @param {Array} props.position - [x, y, z] position
 * @param {string} props.text - Label text
 * @param {string} props.color - Text color
 */
const DimensionLabel = memo(({ position, text, color = '#000000' }) => {
  return (
    <Html position={position} center>
      <div className="px-2 py-1 bg-white/90 dark:bg-zinc-900/90 rounded shadow-md text-xs font-medium text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-700">
        {text}
      </div>
    </Html>
  );
});

DimensionLabel.displayName = 'DimensionLabel';

/**
 * DimensionLabels - Auto-generated dimension labels for building
 * 
 * @param {Object} props
 * @param {number} props.width - Building width
 * @param {number} props.height - Building height
 * @param {number} props.depth - Building depth
 * @param {boolean} props.showLabels - Show/hide labels
 */
const DimensionLabels = memo(({ width, height, depth, showLabels = false }) => {
  if (!showLabels) return null;

  const labels = useMemo(() => {
    const halfWidth = width / 2;
    const halfDepth = depth / 2;
    
    return [
      // Width label (front)
      { position: [0, height / 2, -depth / 2 - 0.5], text: `${width.toFixed(1)}m` },
      // Height label (front-left corner)
      { position: [-halfWidth - 0.5, height / 2, -halfDepth], text: `${height.toFixed(1)}m` },
      // Depth label (left side)
      { position: [-halfWidth - 0.5, height / 2, 0], text: `${depth.toFixed(1)}m` },
    ];
  }, [width, height, depth]);

  return (
    <group>
      {labels.map((label, index) => (
        <DimensionLabel key={index} position={label.position} text={label.text} />
      ))}
    </group>
  );
});

DimensionLabels.displayName = 'DimensionLabels';

export default DimensionLabels;
