'use client';

import { memo, useMemo } from 'react';
import { LIGHTING_PRESETS } from './LightingPresets';

/**
 * DynamicLighting - Advanced lighting system with presets and time-of-day
 * 
 * @param {Object} props
 * @param {string} props.preset - Lighting preset name
 * @param {number} props.timeOfDay - Time of day (0-24 hours, affects sun position)
 * @param {boolean} props.showShadows - Enable/disable shadows
 */
const DynamicLighting = memo(({ 
  preset = 'day',
  timeOfDay = 12,
  showShadows = true
}) => {
  const lightingConfig = LIGHTING_PRESETS[preset] || LIGHTING_PRESETS.day;

  // Calculate sun position based on time of day
  const sunPosition = useMemo(() => {
    // Convert time (0-24) to sun angle (0-2π)
    const sunAngle = ((timeOfDay - 6) / 12) * Math.PI; // 6 AM to 6 PM
    const sunHeight = Math.max(0, Math.sin(sunAngle));
    const sunDistance = 15;
    
    // Calculate sun position
    const x = Math.cos(sunAngle) * sunDistance;
    const y = sunHeight * sunDistance;
    const z = Math.sin(sunAngle) * sunDistance * 0.5;
    
    return [x, y, z];
  }, [timeOfDay]);

  return (
    <>
      {/* Hemisphere light for ambient sky/ground color */}
      <hemisphereLight
        args={[
          lightingConfig.hemisphereLight.skyColor,
          lightingConfig.hemisphereLight.groundColor,
          lightingConfig.hemisphereLight.intensity
        ]}
      />
      
      {/* Main directional light (sun) with dynamic position */}
      <directionalLight
        position={sunPosition}
        intensity={lightingConfig.directionalLight.intensity * (timeOfDay >= 6 && timeOfDay <= 18 ? 1 : 0.3)}
        color={lightingConfig.directionalLight.color}
        castShadow={showShadows}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-bias={-0.0001}
        shadow-normalBias={0.02}
      />
      
      {/* Fill light for softer shadows */}
      <directionalLight
        position={lightingConfig.fillLight.position}
        intensity={lightingConfig.fillLight.intensity}
        color={lightingConfig.fillLight.color}
      />
      
      {/* Ambient light for base illumination */}
      <ambientLight intensity={lightingConfig.ambientLight.intensity} />
    </>
  );
});

DynamicLighting.displayName = 'DynamicLighting';

export default DynamicLighting;
