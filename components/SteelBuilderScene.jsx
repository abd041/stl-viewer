'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { Suspense, useState, memo, useMemo, useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { SteelColumn, SteelBeam, WallPanel, Foundation, StructuralGrid } from './building';
import { Door, Window, Opening, DEFAULT_DOOR_CONFIG, DEFAULT_WINDOW_CONFIG } from './doors-windows';
import { GabledRoof, HipRoof, FlatRoof, MonitorRoof, RoofVent, Skylight, GutterSystem } from './roof';
import { DEFAULT_MATERIAL, MaterialEditor } from './materials';
import DynamicLighting from './lighting/DynamicLighting';
import { DimensionLabels, calculateTotalCost, estimateMaterials, useScreenshotCapture, exportConfiguration, captureCanvasScreenshot } from './tools';
import ExportPanel from './ui/ExportPanel';
import PricePanel from './ui/PricePanel';
import { useKeyboardShortcuts, ShortcutHelp, SHORTCUTS } from './shortcuts';
import { TemplateSelector, applyTemplate } from './templates';

// ============================================================================
// CONSTANTS & CONFIGURATION
// ============================================================================

/**
 * Default building dimensions configuration
 */
const DEFAULT_BUILDING_CONFIG = {
  width: 4,
  height: 3,
  depth: 4,
  roofHeight: 0.8,
  roofAngle: Math.PI / 6, // 30 degrees in radians
  // Roof configuration
  roof: {
    type: 'gabled', // 'gabled', 'hip', 'flat', 'monitor'
    overhang: 0.2,
    showGutter: false,
    vents: [],
    skylights: [],
  },
  // Structural elements configuration
  structure: {
    showColumns: true,
    showBeams: true,
    showFoundation: true,
    showGrid: false,
    columnSpacing: 2, // Spacing between columns
    panelThickness: 0.1,
  },
  // Doors and windows configuration
  doors: [],
  windows: [],
};

/**
 * Dimension constraints for sliders
 */
const DIMENSION_LIMITS = {
  width: { min: 2, max: 10, step: 0.1 },
  height: { min: 1, max: 8, step: 0.1 },
  depth: { min: 2, max: 10, step: 0.1 },
};

/**
 * Default color configuration
 */
const DEFAULT_COLORS = {
  building: '#6b7280',
  roof: '#6b7280',
  structure: '#6b7280', // Columns and beams
  foundation: '#525252',
};

/**
 * Default material configurations
 */
const DEFAULT_MATERIALS = {
  building: { color: '#6b7280', metalness: 0.85, roughness: 0.15, preset: 'galvanized' },
  roof: { color: '#6b7280', metalness: 0.85, roughness: 0.15, preset: 'galvanized' },
  structure: { color: '#6b7280', metalness: 0.85, roughness: 0.15, preset: 'galvanized' },
  foundation: { color: '#525252', metalness: 0.1, roughness: 0.8, preset: 'insulated' },
};

/**
 * Camera preset configurations with smooth easing targets
 */
const CAMERA_PRESETS = {
  front: {
    position: [0, 2, 8],
    target: [0, 2, 0],
    name: 'Front View',
  },
  side: {
    position: [8, 2, 0],
    target: [0, 2, 0],
    name: 'Side View',
  },
  top: {
    position: [5, 8, 5],
    target: [0, 2, 0],
    name: 'Top Angle',
  },
};

/**
 * Metallic material properties for steel
 * Legacy support - components now use material system
 */
const STEEL_MATERIAL_PROPS = {
  metalness: 0.85,
  roughness: 0.15,
};

/**
 * Sky shader code - moved outside component for performance
 */
const SKY_VERTEX_SHADER = `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT_SHADER = `
  varying vec3 vWorldPosition;
  void main() {
    vec3 direction = normalize(vWorldPosition);
    float h = direction.y;
    vec3 skyColorTop = vec3(0.5, 0.7, 1.0);
    vec3 skyColorBottom = vec3(0.9, 0.95, 1.0);
    vec3 skyColor = mix(skyColorBottom, skyColorTop, h * 0.5 + 0.5);
    gl_FragColor = vec4(skyColor, 1.0);
  }
`;

// ============================================================================
// CUSTOM HOOKS
// ============================================================================

/**
 * Hook for smooth color transitions
 * Only animates when color actually changes
 */
function useColorTransition(color) {
  const materialRef = useRef();
  const targetColorRef = useRef(new THREE.Color(color));
  const isAnimatingRef = useRef(false);

  // Update target when color changes
  useEffect(() => {
    const newColor = new THREE.Color(color);
    if (!targetColorRef.current.equals(newColor)) {
      targetColorRef.current.copy(newColor);
      isAnimatingRef.current = true;
    }
  }, [color]);

  // Smooth color interpolation
  useFrame(() => {
    if (materialRef.current && isAnimatingRef.current) {
      const material = materialRef.current;
      const currentColor = material.color;
      const targetColor = targetColorRef.current;
      
      // Calculate color distance manually (Euclidean distance in RGB space)
      const dr = currentColor.r - targetColor.r;
      const dg = currentColor.g - targetColor.g;
      const db = currentColor.b - targetColor.b;
      const distance = Math.sqrt(dr * dr + dg * dg + db * db);
      
      if (distance > 0.001) {
        material.color.lerp(targetColorRef.current, 0.1);
      } else {
        material.color.copy(targetColorRef.current);
        isAnimatingRef.current = false;
      }
    }
  });

  return materialRef;
}

/**
 * Hook for memoizing geometry args to prevent unnecessary recreation
 * React Three Fiber handles geometry disposal automatically
 */
function useGeometryArgs(createArgs, dependencies) {
  return useMemo(() => createArgs(), dependencies);
}

// ============================================================================
// 3D COMPONENTS - GEOMETRY
// ============================================================================

/**
 * Ground plane component - optimized with memoization
 */
const GroundPlane = memo(() => {
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      receiveShadow
    >
      <planeGeometry args={[30, 30]} />
      <meshStandardMaterial 
        color="#d4d4d8" 
        roughness={0.8}
        metalness={0.1}
      />
    </mesh>
  );
});

GroundPlane.displayName = 'GroundPlane';

/**
 * Main building body component
 * Uses memoized geometry args to prevent unnecessary recreation
 */
const BuildingBody = memo(({ width, height, depth, color }) => {
  const geometryArgs = useGeometryArgs(
    () => [width, height, depth],
    [width, height, depth]
  );
  
  const position = useMemo(() => [0, height / 2, 0], [height]);
  const materialRef = useColorTransition(color);

  return (
    <mesh
      position={position}
      castShadow
      receiveShadow
    >
      <boxGeometry args={geometryArgs} />
      <meshStandardMaterial 
        ref={materialRef}
        color={color}
        {...STEEL_MATERIAL_PROPS}
      />
    </mesh>
  );
});

BuildingBody.displayName = 'BuildingBody';

/**
 * Pitched roof component - two halves with ridge line
 * Creates realistic roof geometry using BoxGeometry with rotation
 * Uses memoized geometry args for performance
 */
const PitchedRoof = memo(({ width, depth, roofHeight, roofAngle, buildingHeight, color }) => {
  const leftMaterialRef = useColorTransition(color);
  const rightMaterialRef = useColorTransition(color);
  
  // Calculate roof dimensions
  const roofWidth = width * 1.05; // Slight overhang
  const roofDepth = depth * 1.05;
  
  // Calculate roof geometry parameters
  const halfWidth = roofWidth / 2;
  const roofSlope = Math.tan(roofAngle);
  const peakHeight = halfWidth * roofSlope;
  const roofThickness = 0.1;
  
  // Memoize geometry args - roof extends from building top upward
  const roofGeometryArgs = useGeometryArgs(
    () => [roofDepth, peakHeight, roofThickness],
    [roofDepth, peakHeight, roofThickness]
  );

  // Position group at top of building
  const roofPosition = useMemo(() => [0, buildingHeight, 0], [buildingHeight]);
  
  // Position and rotation for left half - centered vertically on the slope
  const leftPosition = useMemo(() => [-halfWidth / 2, peakHeight / 2, 0], [halfWidth, peakHeight]);
  const leftRotation = useMemo(() => [roofAngle, 0, 0], [roofAngle]);
  
  // Position and rotation for right half - centered vertically on the slope
  const rightPosition = useMemo(() => [halfWidth / 2, peakHeight / 2, 0], [halfWidth, peakHeight]);
  const rightRotation = useMemo(() => [-roofAngle, 0, 0], [roofAngle]);

  return (
    <group position={roofPosition}>
      {/* Left half */}
      <mesh
        position={leftPosition}
        rotation={leftRotation}
        castShadow
        receiveShadow
      >
        <boxGeometry args={roofGeometryArgs} />
        <meshStandardMaterial 
          ref={leftMaterialRef}
          color={color}
          {...STEEL_MATERIAL_PROPS}
        />
      </mesh>
      
      {/* Right half */}
      <mesh
        position={rightPosition}
        rotation={rightRotation}
        castShadow
        receiveShadow
      >
        <boxGeometry args={roofGeometryArgs} />
        <meshStandardMaterial 
          ref={rightMaterialRef}
          color={color}
          {...STEEL_MATERIAL_PROPS}
        />
      </mesh>
    </group>
  );
});

PitchedRoof.displayName = 'PitchedRoof';

/**
 * Steel building component - main building structure
 * Now includes structural elements: columns, beams, panels, foundation
 * Also includes doors and windows with openings
 */
/**
 * Dynamic Roof Component - Selects roof type based on configuration
 */
const DynamicRoof = memo(({ roofType, width, depth, height, roofHeight, roofAngle, buildingHeight, color, overhang }) => {
  const commonProps = {
    width,
    depth,
    height: roofHeight,
    roofAngle,
    buildingHeight,
    color,
    overhang,
  };

  switch (roofType) {
    case 'hip':
      return <HipRoof {...commonProps} />;
    case 'flat':
      return <FlatRoof width={width} depth={depth} height={roofHeight} buildingHeight={buildingHeight} color={color} overhang={overhang} />;
    case 'monitor':
      return <MonitorRoof {...commonProps} />;
    case 'gabled':
    default:
      return <GabledRoof {...commonProps} />;
  }
});

DynamicRoof.displayName = 'DynamicRoof';

const SteelBuilding = memo(({ config = DEFAULT_BUILDING_CONFIG, colors = DEFAULT_COLORS }) => {
  const { width, height, depth, roofHeight, roofAngle, roof, structure, doors = [], windows = [] } = config;
  const { building: buildingColor, roof: roofColor, structure: structureColor, foundation: foundationColor } = colors;

  // Calculate column positions
  const columnPositions = useMemo(() => {
    if (!structure.showColumns) return [];
    
    const positions = [];
    const spacing = structure.columnSpacing || 2;
    const halfWidth = width / 2;
    const halfDepth = depth / 2;
    
    // Corner columns
    positions.push([-halfWidth, 0, -halfDepth]);
    positions.push([halfWidth, 0, -halfDepth]);
    positions.push([halfWidth, 0, halfDepth]);
    positions.push([-halfWidth, 0, halfDepth]);
    
    // Intermediate columns along width (if spacing allows)
    if (width > spacing * 2) {
      const numColumns = Math.floor(width / spacing) - 1;
      for (let i = 1; i <= numColumns; i++) {
        const x = -halfWidth + (i * spacing);
        if (Math.abs(x) < halfWidth - 0.1) {
          positions.push([x, 0, -halfDepth]);
          positions.push([x, 0, halfDepth]);
        }
      }
    }
    
    // Intermediate columns along depth (if spacing allows)
    if (depth > spacing * 2) {
      const numColumns = Math.floor(depth / spacing) - 1;
      for (let i = 1; i <= numColumns; i++) {
        const z = -halfDepth + (i * spacing);
        if (Math.abs(z) < halfDepth - 0.1) {
          positions.push([-halfWidth, 0, z]);
          positions.push([halfWidth, 0, z]);
        }
      }
    }
    
    return positions;
  }, [width, depth, structure.showColumns, structure.columnSpacing]);

  // Calculate beam positions
  const beamPositions = useMemo(() => {
    if (!structure.showBeams) return [];
    
    const beams = [];
    const halfWidth = width / 2;
    const halfDepth = depth / 2;
    
    // Top beams (at roof level)
    beams.push({
      startPosition: [-halfWidth, height, -halfDepth],
      endPosition: [halfWidth, height, -halfDepth],
      orientation: 'horizontal'
    });
    beams.push({
      startPosition: [halfWidth, height, -halfDepth],
      endPosition: [halfWidth, height, halfDepth],
      orientation: 'horizontal'
    });
    beams.push({
      startPosition: [halfWidth, height, halfDepth],
      endPosition: [-halfWidth, height, halfDepth],
      orientation: 'horizontal'
    });
    beams.push({
      startPosition: [-halfWidth, height, halfDepth],
      endPosition: [-halfWidth, height, -halfDepth],
      orientation: 'horizontal'
    });
    
    return beams;
  }, [width, depth, height, structure.showBeams]);

  return (
    <group>
      {/* Foundation */}
      {structure.showFoundation && (
        <Foundation
          width={width}
          depth={depth}
          color={foundationColor}
        />
      )}

      {/* Structural Grid (optional visual aid) */}
      {structure.showGrid && (
        <StructuralGrid
          width={width}
          depth={depth}
          height={height}
          showGrid={structure.showGrid}
        />
      )}

      {/* Structural Columns */}
      {structure.showColumns && columnPositions.map((pos, index) => (
        <SteelColumn
          key={`column-${index}`}
          height={height}
          position={pos}
          color={structureColor}
          showBase={structure.showFoundation}
        />
      ))}

      {/* Structural Beams */}
      {structure.showBeams && beamPositions.map((beam, index) => (
        <SteelBeam
          key={`beam-${index}`}
          startPosition={beam.startPosition}
          endPosition={beam.endPosition}
          orientation={beam.orientation}
          color={structureColor}
        />
      ))}

      {/* Wall Panels */}
      <WallPanel
        width={width}
        height={height}
        thickness={structure.panelThickness}
        position={[0, 0, -depth / 2]}
        rotation={[0, 0, 0]}
        color={buildingColor}
        side="front"
      />
      <WallPanel
        width={width}
        height={height}
        thickness={structure.panelThickness}
        position={[0, 0, depth / 2]}
        rotation={[0, Math.PI, 0]}
        color={buildingColor}
        side="back"
      />
      <WallPanel
        width={depth}
        height={height}
        thickness={structure.panelThickness}
        position={[-width / 2, 0, 0]}
        rotation={[0, Math.PI / 2, 0]}
        color={buildingColor}
        side="left"
      />
      <WallPanel
        width={depth}
        height={height}
        thickness={structure.panelThickness}
        position={[width / 2, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        color={buildingColor}
        side="right"
      />

      {/* Door Openings */}
      {doors.map((door, index) => (
        <Opening
          key={`door-opening-${index}`}
          width={door.width}
          height={door.height}
          position={door.position}
          wallSide={door.wallSide}
          wallThickness={structure.panelThickness}
        />
      ))}

      {/* Window Openings */}
      {windows.map((window, index) => (
        <Opening
          key={`window-opening-${index}`}
          width={window.width}
          height={window.height}
          position={window.position}
          wallSide={window.wallSide}
          wallThickness={structure.panelThickness}
        />
      ))}

      {/* Doors */}
      {doors.map((door, index) => (
        <Door
          key={`door-${index}`}
          type={door.type || DEFAULT_DOOR_CONFIG.type}
          width={door.width || DEFAULT_DOOR_CONFIG.width}
          height={door.height || DEFAULT_DOOR_CONFIG.height}
          position={door.position}
          wallSide={door.wallSide}
          color={door.color || DEFAULT_DOOR_CONFIG.color}
          frameColor={door.frameColor || DEFAULT_DOOR_CONFIG.frameColor}
        />
      ))}

      {/* Windows */}
      {windows.map((window, index) => (
        <Window
          key={`window-${index}`}
          type={window.type || DEFAULT_WINDOW_CONFIG.type}
          width={window.width || DEFAULT_WINDOW_CONFIG.width}
          height={window.height || DEFAULT_WINDOW_CONFIG.height}
          position={window.position}
          wallSide={window.wallSide}
          frameColor={window.frameColor || DEFAULT_WINDOW_CONFIG.frameColor}
        />
      ))}

      {/* Main building body (kept for backward compatibility) */}
      <BuildingBody 
        width={width} 
        height={height} 
        depth={depth} 
        color={buildingColor}
      />

      {/* Dynamic Roof */}
      <DynamicRoof
        roofType={roof?.type || 'gabled'}
        width={width}
        depth={depth}
        height={roofHeight}
        roofAngle={roofAngle}
        buildingHeight={height}
        color={roofColor}
        overhang={roof?.overhang || 0.2}
      />

      {/* Roof Vents */}
      {roof?.vents?.map((vent, index) => (
        <RoofVent
          key={`vent-${index}`}
          position={vent.position}
          size={vent.size || 0.3}
          color={roofColor}
        />
      ))}

      {/* Skylights */}
      {roof?.skylights?.map((skylight, index) => (
        <Skylight
          key={`skylight-${index}`}
          position={skylight.position}
          width={skylight.width || 1.0}
          height={skylight.height || 0.8}
          frameColor={structureColor}
        />
      ))}

      {/* Gutter System */}
      <GutterSystem
        width={width}
        depth={depth}
        height={height}
        roofHeight={roofHeight}
        overhang={roof?.overhang || 0.2}
        color={structureColor}
        showGutter={roof?.showGutter || false}
      />
    </group>
  );
});

SteelBuilding.displayName = 'SteelBuilding';

// ============================================================================
// 3D COMPONENTS - ENVIRONMENT
// ============================================================================

/**
 * Sky gradient background using shader
 * Single background system (removed CSS gradient duplicate)
 */
const SkyGradient = memo(() => {
  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[50, 32, 32]} />
      <shaderMaterial
        side={THREE.DoubleSide}
        depthWrite={false}
        vertexShader={SKY_VERTEX_SHADER}
        fragmentShader={SKY_FRAGMENT_SHADER}
      />
    </mesh>
  );
});

SkyGradient.displayName = 'SkyGradient';

/**
 * Lighting setup component
 * Now uses DynamicLighting for advanced control
 * Kept for backward compatibility
 */
const SceneLighting = memo(({ preset, timeOfDay, showShadows }) => {
  return (
    <DynamicLighting 
      preset={preset || 'day'} 
      timeOfDay={timeOfDay || 12}
      showShadows={showShadows !== false}
    />
  );
});

SceneLighting.displayName = 'SceneLighting';

// ============================================================================
// 3D COMPONENTS - CAMERA
// ============================================================================

/**
 * Easing function for smooth camera transitions
 * Ease-in-out curve for natural movement
 */
function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Camera controller with improved transitions
 * Prevents overlapping animations and ensures OrbitControls sync
 */
function CameraController({ preset, onTransitionComplete }) {
  const { camera } = useThree();
  const controlsRef = useRef();
  const isAnimatingRef = useRef(false);
  const animationStartTimeRef = useRef(0);
  const animationDurationRef = useRef(1.5); // 1.5 seconds
  const startPositionRef = useRef(new THREE.Vector3());
  const startTargetRef = useRef(new THREE.Vector3());
  const targetPositionRef = useRef(new THREE.Vector3());
  const targetTargetRef = useRef(new THREE.Vector3());
  const currentPresetRef = useRef(null);

  // Initialize camera transition when preset changes
  useEffect(() => {
    // Prevent overlapping animations
    if (isAnimatingRef.current) {
      return;
    }

    if (preset && CAMERA_PRESETS[preset] && preset !== currentPresetRef.current && controlsRef.current) {
      const presetConfig = CAMERA_PRESETS[preset];
      
      // Store starting positions
      startPositionRef.current.copy(camera.position);
      // Access target directly from OrbitControls
      if (controlsRef.current.target) {
        startTargetRef.current.copy(controlsRef.current.target);
      } else {
        startTargetRef.current.set(0, 0, 0);
      }
      
      // Set target positions
      targetPositionRef.current.set(...presetConfig.position);
      targetTargetRef.current.set(...presetConfig.target);
      
      currentPresetRef.current = preset;
      isAnimatingRef.current = true;
      animationStartTimeRef.current = performance.now();
      
      // Disable controls during animation
      controlsRef.current.enabled = false;
    }
  }, [preset, camera]);

  // Smooth camera animation with easing
  useFrame((state, delta) => {
    if (isAnimatingRef.current && controlsRef.current) {
      const elapsed = (performance.now() - animationStartTimeRef.current) / 1000;
      const progress = Math.min(elapsed / animationDurationRef.current, 1);
      const easedProgress = easeInOutCubic(progress);
      
      // Interpolate position and target
      camera.position.lerpVectors(
        startPositionRef.current,
        targetPositionRef.current,
        easedProgress
      );
      
      // Access target directly from OrbitControls
      if (controlsRef.current.target) {
        const currentTarget = controlsRef.current.target;
        currentTarget.lerpVectors(
          startTargetRef.current,
          targetTargetRef.current,
          easedProgress
        );
        controlsRef.current.update();
      }
      
      // Check if animation is complete
      if (progress >= 1) {
        camera.position.copy(targetPositionRef.current);
        controlsRef.current.target.copy(targetTargetRef.current);
        controlsRef.current.update();
        isAnimatingRef.current = false;
        controlsRef.current.enabled = true;
        
        if (onTransitionComplete) {
          onTransitionComplete();
        }
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      minDistance={3}
      maxDistance={20}
      dampingFactor={0.05}
      enableDamping={true}
    />
  );
}

// ============================================================================
// SCENE COMPOSITION
// ============================================================================

/**
 * Scene content component
 * Composed of lighting, environment, building, and camera
 */
const SceneContent = memo(({ 
  buildingConfig, 
  colors, 
  cameraPreset, 
  onCameraTransitionComplete,
  lightingPreset,
  timeOfDay,
  showShadows,
  showDimensionLabels
}) => {
  const { width, height, depth } = buildingConfig;
  
  return (
    <>
      <SkyGradient />
      <SceneLighting 
        preset={lightingPreset}
        timeOfDay={timeOfDay}
        showShadows={showShadows}
      />
      <Environment preset={lightingPreset === 'night' ? 'night' : 'sunset'} />
      <GroundPlane />
      <SteelBuilding config={buildingConfig} colors={colors} />
      <DimensionLabels 
        width={width} 
        height={height} 
        depth={depth} 
        showLabels={showDimensionLabels}
      />
      <CameraController 
        preset={cameraPreset} 
        onTransitionComplete={onCameraTransitionComplete}
      />
    </>
  );
});

SceneContent.displayName = 'SceneContent';

// ============================================================================
// UI COMPONENTS
// ============================================================================

/**
 * 3D Loading indicator component for Suspense fallback
 * Must be a 3D object since it's rendered inside Canvas
 * Uses animated rotation for visual feedback
 */
function SceneLoader3D() {
  const meshRef = useRef();
  
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 2;
      meshRef.current.rotation.x += delta * 1;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 2, 0]}>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial color="#3b82f6" metalness={0.8} roughness={0.2} />
    </mesh>
  );
}

/**
 * Dimension slider component
 */
function DimensionSlider({ label, value, onChange, min, max, step, unit = 'm' }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          {label}
        </label>
        <span className="text-sm text-zinc-600 dark:text-zinc-400">
          {value.toFixed(1)} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer dark:bg-zinc-700 accent-blue-600"
      />
    </div>
  );
}

/**
 * Color picker component
 */
function ColorPicker({ label, value, onChange }) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-20 rounded border border-zinc-300 dark:border-zinc-600 cursor-pointer bg-transparent"
          style={{ 
            WebkitAppearance: 'none',
            MozAppearance: 'none',
            appearance: 'none',
          }}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-3 py-2 text-sm rounded border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="#6b7280"
        />
      </div>
    </div>
  );
}

/**
 * Camera preset button component
 */
function CameraPresetButton({ preset, label, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
        isActive
          ? 'bg-blue-600 text-white shadow-md'
          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
      }`}
    >
      {label}
    </button>
  );
}

/**
 * Toggle switch component
 */
function ToggleSwitch({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between py-2">
      <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
        {label}
      </label>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          checked ? 'bg-blue-600' : 'bg-zinc-300 dark:bg-zinc-600'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

/**
 * Building controls panel component
 * Collapsible for smaller screens
 * Now includes structural element controls
 */
function BuildingControls({ 
  dimensions, 
  onDimensionsChange, 
  colors, 
  onColorsChange,
  structure,
  onStructureChange,
  roof,
  onRoofChange,
  roofAngle,
  onRoofAngleChange,
  doors,
  onDoorsChange,
  windows,
  onWindowsChange,
  lightingPreset,
  onLightingPresetChange,
  timeOfDay,
  onTimeOfDayChange,
  showShadows,
  onShowShadowsChange,
  showDimensionLabels,
  onShowDimensionLabelsChange,
  showPrice,
  onShowPriceChange,
  onTemplateSelect,
  currentTemplate,
  onShowShortcuts
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { width, height, depth } = dimensions;
  const { building: buildingColor, roof: roofColor, structure: structureColor, foundation: foundationColor, materials } = colors;
  const { width: widthLimits, height: heightLimits, depth: depthLimits } = DIMENSION_LIMITS;

  const handleDimensionChange = useCallback((key, value) => {
    onDimensionsChange({ ...dimensions, [key]: value });
  }, [dimensions, onDimensionsChange]);

  const handleColorChange = useCallback((key, value) => {
    onColorsChange({ ...colors, [key]: value });
  }, [colors, onColorsChange]);

  const handleStructureChange = useCallback((key, value) => {
    onStructureChange({ ...structure, [key]: value });
  }, [structure, onStructureChange]);

  return (
    <div className={`absolute top-4 left-4 z-10 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm rounded-lg shadow-lg border border-zinc-200 dark:border-zinc-800 transition-all duration-300 ${
      isCollapsed ? 'w-12' : 'w-80'
    }`}>
      {/* Header with collapse button */}
      <div className="flex items-center justify-between p-4 border-b border-zinc-200 dark:border-zinc-800">
        {!isCollapsed && (
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Configuration
          </h2>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          aria-label={isCollapsed ? 'Expand panel' : 'Collapse panel'}
        >
          <svg
            className={`w-5 h-5 text-zinc-600 dark:text-zinc-400 transition-transform ${
              isCollapsed ? '' : 'rotate-180'
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {!isCollapsed && (
        <div className="p-6 max-h-[calc(90vh-4rem)] overflow-y-auto">
          {/* Templates Section */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-3 text-zinc-800 dark:text-zinc-200">
              Templates
            </h3>
            <TemplateSelector
              onSelectTemplate={onTemplateSelect}
              currentTemplate={currentTemplate}
            />
          </div>

          {/* Shortcuts Help Button */}
          <div className="mb-6 flex justify-end">
            <button
              onClick={() => onShowShortcuts(true)}
              className="px-3 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              title="Keyboard Shortcuts (? or click)"
            >
              ⌨️ Shortcuts
            </button>
          </div>

          {/* Dimensions Section */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-3 text-zinc-800 dark:text-zinc-200">
              Dimensions
            </h3>
            <div className="flex flex-col gap-4">
              <DimensionSlider
                label="Width"
                value={width}
                onChange={(value) => handleDimensionChange('width', value)}
                min={widthLimits.min}
                max={widthLimits.max}
                step={widthLimits.step}
              />
              <DimensionSlider
                label="Height"
                value={height}
                onChange={(value) => handleDimensionChange('height', value)}
                min={heightLimits.min}
                max={heightLimits.max}
                step={heightLimits.step}
              />
              <DimensionSlider
                label="Length"
                value={depth}
                onChange={(value) => handleDimensionChange('depth', value)}
                min={depthLimits.min}
                max={depthLimits.max}
                step={depthLimits.step}
              />
            </div>
          </div>

          {/* Lighting Section */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-3 text-zinc-800 dark:text-zinc-200">
              Lighting
            </h3>
            <div className="flex flex-col gap-3">
              {/* Lighting Preset Selector */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Preset
                </label>
                <select
                  value={lightingPreset || 'day'}
                  onChange={(e) => onLightingPresetChange(e.target.value)}
                  className="px-3 py-2 text-sm rounded border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="day">Day</option>
                  <option value="night">Night</option>
                  <option value="sunset">Sunset</option>
                  <option value="overcast">Overcast</option>
                </select>
              </div>

              {/* Time of Day Slider */}
              <DimensionSlider
                label="Time of Day"
                value={timeOfDay || 12}
                onChange={onTimeOfDayChange}
                min={0}
                max={24}
                step={0.5}
                unit="h"
              />

              {/* Shadows Toggle */}
              <ToggleSwitch
                label="Show Shadows"
                checked={showShadows !== false}
                onChange={onShowShadowsChange}
              />
            </div>
          </div>

          {/* Roof Configuration Section */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-3 text-zinc-800 dark:text-zinc-200">
              Roof Configuration
            </h3>
            <div className="flex flex-col gap-3">
              {/* Roof Type Selector */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Roof Type
                </label>
                <select
                  value={roof?.type || 'gabled'}
                  onChange={(e) => onRoofChange({ ...roof, type: e.target.value })}
                  className="px-3 py-2 text-sm rounded border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="gabled">Gabled</option>
                  <option value="hip">Hip</option>
                  <option value="flat">Flat</option>
                  <option value="monitor">Monitor</option>
                </select>
              </div>

              {/* Roof Overhang */}
              <DimensionSlider
                label="Overhang"
                value={roof?.overhang ?? 0.2}
                onChange={(value) => onRoofChange({ ...roof, overhang: value })}
                min={0}
                max={1}
                step={0.05}
              />

              {/* Roof Pitch Angle (only for pitched roofs) */}
              {(roof?.type === 'gabled' || roof?.type === 'hip' || roof?.type === 'monitor') && (
                <DimensionSlider
                  label="Roof Pitch"
                  value={roofAngle * (180 / Math.PI)}
                  onChange={(value) => {
                    onRoofAngleChange((value * Math.PI) / 180);
                  }}
                  min={15}
                  max={60}
                  step={1}
                  unit="°"
                />
              )}

              {/* Gutter Toggle */}
              <ToggleSwitch
                label="Show Gutter"
                checked={roof?.showGutter ?? false}
                onChange={(checked) => onRoofChange({ ...roof, showGutter: checked })}
              />
            </div>
          </div>

          {/* Structural Elements Section */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-3 text-zinc-800 dark:text-zinc-200">
              Structural Elements
            </h3>
            <div className="flex flex-col gap-2">
              <ToggleSwitch
                label="Show Columns"
                checked={structure?.showColumns ?? true}
                onChange={(checked) => handleStructureChange('showColumns', checked)}
              />
              <ToggleSwitch
                label="Show Beams"
                checked={structure?.showBeams ?? true}
                onChange={(checked) => handleStructureChange('showBeams', checked)}
              />
              <ToggleSwitch
                label="Show Foundation"
                checked={structure?.showFoundation ?? true}
                onChange={(checked) => handleStructureChange('showFoundation', checked)}
              />
              <ToggleSwitch
                label="Show Grid"
                checked={structure?.showGrid ?? false}
                onChange={(checked) => handleStructureChange('showGrid', checked)}
              />
              <DimensionSlider
                label="Column Spacing"
                value={structure?.columnSpacing ?? 2}
                onChange={(value) => handleStructureChange('columnSpacing', value)}
                min={1}
                max={5}
                step={0.5}
              />
              <DimensionSlider
                label="Panel Thickness"
                value={structure?.panelThickness ?? 0.1}
                onChange={(value) => handleStructureChange('panelThickness', value)}
                min={0.05}
                max={0.3}
                step={0.01}
              />
            </div>
          </div>

          {/* Tools Section */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-3 text-zinc-800 dark:text-zinc-200">
              Tools
            </h3>
            <div className="flex flex-col gap-2">
              <ToggleSwitch
                label="Show Dimension Labels"
                checked={showDimensionLabels || false}
                onChange={onShowDimensionLabelsChange}
              />
              <ToggleSwitch
                label="Show Price Estimate"
                checked={showPrice || false}
                onChange={onShowPriceChange}
              />
            </div>
          </div>

          {/* Doors & Windows Section */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-3 text-zinc-800 dark:text-zinc-200">
              Doors & Windows
            </h3>
            <div className="flex flex-col gap-3">
              {/* Add Door Button */}
              <button
                onClick={() => {
                  const newDoor = {
                    ...DEFAULT_DOOR_CONFIG,
                    position: [0, 0, -dimensions.depth / 2],
                    wallSide: 'front',
                    id: Date.now(),
                  };
                  onDoorsChange([...doors, newDoor]);
                }}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                + Add Door
              </button>

              {/* Add Window Button */}
              <button
                onClick={() => {
                  const newWindow = {
                    ...DEFAULT_WINDOW_CONFIG,
                    position: [0, dimensions.height / 2, -dimensions.depth / 2],
                    wallSide: 'front',
                    id: Date.now(),
                  };
                  onWindowsChange([...windows, newWindow]);
                }}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                + Add Window
              </button>

              {/* Doors List */}
              {doors.length > 0 && (
                <div className="mt-2">
                  <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                    Doors ({doors.length})
                  </p>
                  <div className="flex flex-col gap-2 max-h-32 overflow-y-auto">
                    {doors.map((door, index) => (
                      <div key={door.id || index} className="flex items-center justify-between p-2 bg-zinc-100 dark:bg-zinc-800 rounded text-xs">
                        <span className="text-zinc-700 dark:text-zinc-300">
                          {door.type || 'walkIn'} - {door.wallSide}
                        </span>
                        <button
                          onClick={() => {
                            onDoorsChange(doors.filter((_, i) => i !== index));
                          }}
                          className="text-red-600 hover:text-red-700"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Windows List */}
              {windows.length > 0 && (
                <div className="mt-2">
                  <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                    Windows ({windows.length})
                  </p>
                  <div className="flex flex-col gap-2 max-h-32 overflow-y-auto">
                    {windows.map((window, index) => (
                      <div key={window.id || index} className="flex items-center justify-between p-2 bg-zinc-100 dark:bg-zinc-800 rounded text-xs">
                        <span className="text-zinc-700 dark:text-zinc-300">
                          {window.type || 'fixed'} - {window.wallSide}
                        </span>
                        <button
                          onClick={() => {
                            onWindowsChange(windows.filter((_, i) => i !== index));
                          }}
                          className="text-red-600 hover:text-red-700"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Materials Section */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-3 text-zinc-800 dark:text-zinc-200">
              Materials
            </h3>
            <div className="flex flex-col gap-4">
              <MaterialEditor
                label="Building Panels"
                material={materials?.building || DEFAULT_MATERIALS.building}
                onChange={(material) => {
                  handleColorChange('building', material.color);
                  onColorsChange({
                    ...colors,
                    materials: {
                      ...colors.materials,
                      building: material,
                    },
                  });
                }}
              />
              <MaterialEditor
                label="Roof"
                material={materials?.roof || DEFAULT_MATERIALS.roof}
                onChange={(material) => {
                  handleColorChange('roof', material.color);
                  onColorsChange({
                    ...colors,
                    materials: {
                      ...colors.materials,
                      roof: material,
                    },
                  });
                }}
              />
              <MaterialEditor
                label="Structure"
                material={materials?.structure || DEFAULT_MATERIALS.structure}
                onChange={(material) => {
                  handleColorChange('structure', material.color);
                  onColorsChange({
                    ...colors,
                    materials: {
                      ...colors.materials,
                      structure: material,
                    },
                  });
                }}
              />
            </div>
          </div>

          {/* Colors Section (Simplified) */}
          <div>
            <h3 className="text-sm font-semibold mb-3 text-zinc-800 dark:text-zinc-200">
              Quick Colors
            </h3>
            <div className="flex flex-col gap-4">
              <ColorPicker
                label="Building Panels"
                value={buildingColor}
                onChange={(value) => handleColorChange('building', value)}
              />
              <ColorPicker
                label="Roof"
                value={roofColor}
                onChange={(value) => handleColorChange('roof', value)}
              />
              <ColorPicker
                label="Structure (Columns/Beams)"
                value={structureColor}
                onChange={(value) => handleColorChange('structure', value)}
              />
              <ColorPicker
                label="Foundation"
                value={foundationColor}
                onChange={(value) => handleColorChange('foundation', value)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Camera preset controls component
 */
function CameraPresetControls({ activePreset, onPresetChange }) {
  return (
    <div className="absolute top-4 right-4 z-10 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm rounded-lg shadow-lg p-4 border border-zinc-200 dark:border-zinc-800">
      <h3 className="text-sm font-semibold mb-3 text-zinc-800 dark:text-zinc-200">
        Camera Views
      </h3>
      <div className="flex flex-col gap-2">
        <CameraPresetButton
          preset="front"
          label="Front View"
          isActive={activePreset === 'front'}
          onClick={() => onPresetChange('front')}
        />
        <CameraPresetButton
          preset="side"
          label="Side View"
          isActive={activePreset === 'side'}
          onClick={() => onPresetChange('side')}
        />
        <CameraPresetButton
          preset="top"
          label="Top Angle"
          isActive={activePreset === 'top'}
          onClick={() => onPresetChange('top')}
        />
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * SteelBuilderScene - Production-ready 3D steel building configurator
 * 
 * Features:
 * - Optimized performance with geometry refs and memoization
 * - Realistic pitched roof with two halves
 * - Environment map lighting for reflections
 * - Smooth camera transitions with easing
 * - Collapsible responsive UI
 * - Extensible architecture for future features
 */
export default function SteelBuilderScene() {
  const [dimensions, setDimensions] = useState({
    width: DEFAULT_BUILDING_CONFIG.width,
    height: DEFAULT_BUILDING_CONFIG.height,
    depth: DEFAULT_BUILDING_CONFIG.depth,
  });

  const [colors, setColors] = useState({
    building: DEFAULT_COLORS.building,
    roof: DEFAULT_COLORS.roof,
    structure: DEFAULT_COLORS.structure,
    foundation: DEFAULT_COLORS.foundation,
    materials: DEFAULT_MATERIALS,
  });

  const [structure, setStructure] = useState(DEFAULT_BUILDING_CONFIG.structure);
  const [roof, setRoof] = useState(DEFAULT_BUILDING_CONFIG.roof);
  const [roofAngle, setRoofAngle] = useState(DEFAULT_BUILDING_CONFIG.roofAngle);
  const [doors, setDoors] = useState([]);
  const [windows, setWindows] = useState([]);
  
  // Lighting state
  const [lightingPreset, setLightingPreset] = useState('day');
  const [timeOfDay, setTimeOfDay] = useState(12);
  const [showShadows, setShowShadows] = useState(true);
  
  // Tools state
  const [showDimensionLabels, setShowDimensionLabels] = useState(false);
  const [showPrice, setShowPrice] = useState(false);

  const [cameraPreset, setCameraPreset] = useState(null);
  const [activeCameraPreset, setActiveCameraPreset] = useState(null);
  
  // Template and shortcuts state
  const [currentTemplate, setCurrentTemplate] = useState(null);
  const [showShortcuts, setShowShortcuts] = useState(false);

  // Handle template selection
  const handleTemplateSelect = useCallback((templateName) => {
    const templateConfig = applyTemplate(templateName);
    if (templateConfig) {
      setDimensions({
        width: templateConfig.width,
        height: templateConfig.height,
        depth: templateConfig.depth,
      });
      setStructure(templateConfig.structure);
      setRoof(templateConfig.roof);
      setRoofAngle(templateConfig.roofAngle);
      setDoors(templateConfig.doors || []);
      setWindows(templateConfig.windows || []);
      setCurrentTemplate(templateName);
    }
  }, []);

  // Memoize building config to prevent unnecessary re-renders
  const buildingConfig = useMemo(
    () => ({
      ...dimensions,
      roofHeight: DEFAULT_BUILDING_CONFIG.roofHeight,
      roofAngle,
      roof,
      structure,
      doors,
      windows,
    }),
    [dimensions, roofAngle, roof, structure, doors, windows]
  );

  // Keyboard shortcuts
  useKeyboardShortcuts({
    RESET: () => {
      setDimensions({ width: DEFAULT_BUILDING_CONFIG.width, height: DEFAULT_BUILDING_CONFIG.height, depth: DEFAULT_BUILDING_CONFIG.depth });
      setStructure(DEFAULT_BUILDING_CONFIG.structure);
      setRoof(DEFAULT_BUILDING_CONFIG.roof);
      setRoofAngle(DEFAULT_BUILDING_CONFIG.roofAngle);
      setDoors([]);
      setWindows([]);
      setCurrentTemplate(null);
    },
    EXPORT: () => {
      exportConfiguration(buildingConfig, 'steel-building-config');
    },
    SCREENSHOT: () => {
      const canvas = document.querySelector('canvas');
      if (canvas) {
        captureCanvasScreenshot(canvas, 'steel-building', 'png');
      }
    },
    TOGGLE_LABELS: () => setShowDimensionLabels(!showDimensionLabels),
    TOGGLE_PRICE: () => setShowPrice(!showPrice),
    TOGGLE_GRID: () => setStructure({ ...structure, showGrid: !structure.showGrid }),
    FRONT_VIEW: () => setCameraPreset('front'),
    SIDE_VIEW: () => setCameraPreset('side'),
    TOP_VIEW: () => setCameraPreset('top'),
  }, true);

  // Memoize colors
  const memoizedColors = useMemo(() => colors, [colors]);

  const handleCameraPresetChange = useCallback((preset) => {
    setCameraPreset(preset);
    setActiveCameraPreset(preset);
  }, []);

  const handleCameraTransitionComplete = useCallback(() => {
    setCameraPreset(null);
  }, []);

  return (
    <div className="w-full h-screen relative">
      {/* Building controls panel */}
      <BuildingControls
        dimensions={dimensions}
        onDimensionsChange={setDimensions}
        colors={colors}
        onColorsChange={setColors}
        structure={structure}
        onStructureChange={setStructure}
        roof={roof}
        onRoofChange={setRoof}
        roofAngle={roofAngle}
        onRoofAngleChange={setRoofAngle}
        doors={doors}
        onDoorsChange={setDoors}
        windows={windows}
        onWindowsChange={setWindows}
        lightingPreset={lightingPreset}
        onLightingPresetChange={setLightingPreset}
        timeOfDay={timeOfDay}
        onTimeOfDayChange={setTimeOfDay}
        showShadows={showShadows}
        onShowShadowsChange={setShowShadows}
        showDimensionLabels={showDimensionLabels}
        onShowDimensionLabelsChange={setShowDimensionLabels}
        showPrice={showPrice}
        onShowPriceChange={setShowPrice}
        onTemplateSelect={handleTemplateSelect}
        currentTemplate={currentTemplate}
        onShowShortcuts={setShowShortcuts}
      />

      {/* Camera preset controls */}
      <CameraPresetControls
        activePreset={activeCameraPreset}
        onPresetChange={handleCameraPresetChange}
      />

      {/* 3D Canvas */}
      <Canvas
        camera={{
          position: [5, 5, 5],
          fov: 50,
        }}
        gl={{ 
          antialias: true,
          toneMappingExposure: 1.2,
        }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = true;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
        shadows
        className="w-full h-full"
      >
        <Suspense fallback={<SceneLoader3D />}>
          <SceneContent 
            buildingConfig={buildingConfig} 
            colors={memoizedColors}
            cameraPreset={cameraPreset}
            onCameraTransitionComplete={handleCameraTransitionComplete}
            lightingPreset={lightingPreset}
            timeOfDay={timeOfDay}
            showShadows={showShadows}
            showDimensionLabels={showDimensionLabels}
          />
        </Suspense>
      </Canvas>

      {/* Export Panel */}
      <ExportPanel 
        buildingConfig={buildingConfig}
      />

      {/* Price Panel */}
      <PricePanel
        buildingConfig={buildingConfig}
        doors={doors}
        windows={windows}
        showPrice={showPrice}
      />

      {/* Keyboard Shortcuts Help */}
      <ShortcutHelp show={showShortcuts} onClose={() => setShowShortcuts(false)} />
    </div>
  );
}
