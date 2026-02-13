'use client';

import { useState, useRef, useCallback } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * MeasurementTool - Interactive measurement tool for 3D scene
 * Click two points to measure distance
 * 
 * @param {Object} props
 * @param {boolean} props.enabled - Enable/disable measurement tool
 * @param {Function} props.onMeasurement - Callback with measurement result
 */
export function useMeasurementTool(enabled = false, onMeasurement = null) {
  const { raycaster, camera, scene } = useThree();
  const [points, setPoints] = useState([]);
  const [isMeasuring, setIsMeasuring] = useState(false);
  const pointsRef = useRef([]);

  const handleClick = useCallback((event) => {
    if (!enabled) return;

    const mouse = new THREE.Vector2();
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(scene.children, true);

    if (intersects.length > 0) {
      const point = intersects[0].point;
      const newPoints = [...pointsRef.current, point];
      pointsRef.current = newPoints;
      setPoints(newPoints);

      if (newPoints.length === 2) {
        const distance = newPoints[0].distanceTo(newPoints[1]);
        if (onMeasurement) {
          onMeasurement({
            distance,
            points: newPoints,
            unit: 'm',
          });
        }
        // Reset for next measurement
        pointsRef.current = [];
        setPoints([]);
      }
    }
  }, [enabled, raycaster, camera, scene, onMeasurement]);

  const reset = useCallback(() => {
    pointsRef.current = [];
    setPoints([]);
  }, []);

  return {
    points,
    isMeasuring: points.length > 0,
    handleClick,
    reset,
  };
}

/**
 * MeasurementLine - Visual line between measurement points
 */
export function MeasurementLine({ start, end, distance }) {
  if (!start || !end) return null;

  const points = [start, end];
  const geometry = new THREE.BufferGeometry().setFromPoints(points.map(p => new THREE.Vector3(...p)));

  return (
    <line geometry={geometry}>
      <lineBasicMaterial color="#3b82f6" linewidth={2} />
    </line>
  );
}
