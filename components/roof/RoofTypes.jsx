'use client';

import { memo, useMemo } from 'react';
import * as THREE from 'three';

/**
 * Gabled Roof - Two sloping sides meeting at a ridge
 */
const GabledRoof = memo(({ width, depth, height, roofAngle, buildingHeight, color, overhang = 0.2 }) => {
  const roofWidth = width + overhang * 2;
  const roofDepth = depth + overhang * 2;
  const ridgeHeight = buildingHeight + height;
  
  const halfWidth = roofWidth / 2;
  const roofSlope = Math.tan(roofAngle);
  const peakHeight = halfWidth * roofSlope;
  const roofThickness = 0.1;
  
  const roofGeometryArgs = useMemo(() => [roofDepth, peakHeight, roofThickness], [roofDepth, peakHeight, roofThickness]);
  const roofPosition = useMemo(() => [0, ridgeHeight, 0], [ridgeHeight]);
  
  const leftPosition = useMemo(() => [-halfWidth / 2, peakHeight / 2, 0], [halfWidth, peakHeight]);
  const leftRotation = useMemo(() => [roofAngle, 0, 0], [roofAngle]);
  
  const rightPosition = useMemo(() => [halfWidth / 2, peakHeight / 2, 0], [halfWidth, peakHeight]);
  const rightRotation = useMemo(() => [-roofAngle, 0, 0], [roofAngle]);

  return (
    <group position={roofPosition}>
      <mesh position={leftPosition} rotation={leftRotation} castShadow receiveShadow>
        <boxGeometry args={roofGeometryArgs} />
        <meshStandardMaterial color={color} metalness={0.85} roughness={0.15} />
      </mesh>
      <mesh position={rightPosition} rotation={rightRotation} castShadow receiveShadow>
        <boxGeometry args={roofGeometryArgs} />
        <meshStandardMaterial color={color} metalness={0.85} roughness={0.15} />
      </mesh>
    </group>
  );
});

GabledRoof.displayName = 'GabledRoof';

/**
 * Hip Roof - Four sloping sides
 */
const HipRoof = memo(({ width, depth, height, roofAngle, buildingHeight, color, overhang = 0.2 }) => {
  const roofWidth = width + overhang * 2;
  const roofDepth = depth + overhang * 2;
  const ridgeHeight = buildingHeight + height;
  
  const halfWidth = roofWidth / 2;
  const halfDepth = roofDepth / 2;
  const roofSlope = Math.tan(roofAngle);
  const peakHeight = Math.min(halfWidth, halfDepth) * roofSlope;
  const roofThickness = 0.1;
  
  const roofGeometryArgs = useMemo(() => [roofDepth, peakHeight, roofThickness], [roofDepth, peakHeight, roofThickness]);
  const roofPosition = useMemo(() => [0, ridgeHeight, 0], [ridgeHeight]);

  // Four triangular sides
  const sides = [
    { pos: [-halfWidth / 2, peakHeight / 2, 0], rot: [roofAngle, 0, 0] }, // Left
    { pos: [halfWidth / 2, peakHeight / 2, 0], rot: [-roofAngle, 0, 0] }, // Right
    { pos: [0, peakHeight / 2, -halfDepth / 2], rot: [0, Math.PI / 2, roofAngle] }, // Front
    { pos: [0, peakHeight / 2, halfDepth / 2], rot: [0, Math.PI / 2, -roofAngle] }, // Back
  ];

  return (
    <group position={roofPosition}>
      {sides.map((side, index) => (
        <mesh key={index} position={side.pos} rotation={side.rot} castShadow receiveShadow>
          <boxGeometry args={roofGeometryArgs} />
          <meshStandardMaterial color={color} metalness={0.85} roughness={0.15} />
        </mesh>
      ))}
    </group>
  );
});

HipRoof.displayName = 'HipRoof';

/**
 * Flat Roof - Simple flat roof
 */
const FlatRoof = memo(({ width, depth, height, buildingHeight, color, overhang = 0.2 }) => {
  const roofWidth = width + overhang * 2;
  const roofDepth = depth + overhang * 2;
  const roofThickness = 0.1;
  const roofY = buildingHeight + height;
  
  const roofGeometryArgs = useMemo(() => [roofWidth, roofThickness, roofDepth], [roofWidth, roofThickness, roofDepth]);
  const roofPosition = useMemo(() => [0, roofY + roofThickness / 2, 0], [roofY, roofThickness]);

  return (
    <mesh position={roofPosition} castShadow receiveShadow>
      <boxGeometry args={roofGeometryArgs} />
      <meshStandardMaterial color={color} metalness={0.85} roughness={0.15} />
    </mesh>
  );
});

FlatRoof.displayName = 'FlatRoof';

/**
 * Monitor Roof - Raised center section with clerestory windows
 */
const MonitorRoof = memo(({ width, depth, height, roofAngle, buildingHeight, color, overhang = 0.2 }) => {
  const roofWidth = width + overhang * 2;
  const roofDepth = depth + overhang * 2;
  const ridgeHeight = buildingHeight + height;
  const monitorHeight = height * 0.3; // Height of raised section
  
  const halfWidth = roofWidth / 2;
  const roofSlope = Math.tan(roofAngle);
  const peakHeight = halfWidth * roofSlope;
  const roofThickness = 0.1;
  
  const roofGeometryArgs = useMemo(() => [roofDepth, peakHeight, roofThickness], [roofDepth, peakHeight, roofThickness]);
  const monitorGeometryArgs = useMemo(() => [roofDepth * 0.6, monitorHeight, roofThickness], [roofDepth, monitorHeight, roofThickness]);
  
  const roofPosition = useMemo(() => [0, ridgeHeight, 0], [ridgeHeight]);
  const monitorPosition = useMemo(() => [0, ridgeHeight + monitorHeight / 2, 0], [ridgeHeight, monitorHeight]);

  // Lower roof sections
  const leftPosition = useMemo(() => [-halfWidth / 2, peakHeight / 2, 0], [halfWidth, peakHeight]);
  const rightPosition = useMemo(() => [halfWidth / 2, peakHeight / 2, 0], [halfWidth, peakHeight]);
  const leftRotation = useMemo(() => [roofAngle, 0, 0], [roofAngle]);
  const rightRotation = useMemo(() => [-roofAngle, 0, 0], [roofAngle]);

  return (
    <group position={roofPosition}>
      {/* Lower roof sections */}
      <mesh position={leftPosition} rotation={leftRotation} castShadow receiveShadow>
        <boxGeometry args={roofGeometryArgs} />
        <meshStandardMaterial color={color} metalness={0.85} roughness={0.15} />
      </mesh>
      <mesh position={rightPosition} rotation={rightRotation} castShadow receiveShadow>
        <boxGeometry args={roofGeometryArgs} />
        <meshStandardMaterial color={color} metalness={0.85} roughness={0.15} />
      </mesh>
      
      {/* Raised monitor section */}
      <mesh position={monitorPosition} castShadow receiveShadow>
        <boxGeometry args={monitorGeometryArgs} />
        <meshStandardMaterial color={color} metalness={0.85} roughness={0.15} />
      </mesh>
    </group>
  );
});

MonitorRoof.displayName = 'MonitorRoof';

export { GabledRoof, HipRoof, FlatRoof, MonitorRoof };
