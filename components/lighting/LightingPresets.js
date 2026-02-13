/**
 * Lighting Presets - Predefined lighting configurations
 */

export const LIGHTING_PRESETS = {
  day: {
    name: 'Day',
    hemisphereLight: {
      skyColor: '#87ceeb',
      groundColor: '#8b7355',
      intensity: 0.6,
    },
    directionalLight: {
      position: [10, 10, 5],
      intensity: 1.2,
      color: '#ffffff',
    },
    fillLight: {
      position: [-5, 3, -5],
      intensity: 0.3,
      color: '#fff8e1',
    },
    ambientLight: {
      intensity: 0.2,
    },
    environment: 'sunset',
  },
  night: {
    name: 'Night',
    hemisphereLight: {
      skyColor: '#1a1a2e',
      groundColor: '#16213e',
      intensity: 0.3,
    },
    directionalLight: {
      position: [-5, 5, -5],
      intensity: 0.4,
      color: '#4a5568',
    },
    fillLight: {
      position: [5, 3, 5],
      intensity: 0.2,
      color: '#2d3748',
    },
    ambientLight: {
      intensity: 0.1,
    },
    environment: 'night',
  },
  sunset: {
    name: 'Sunset',
    hemisphereLight: {
      skyColor: '#ff6b6b',
      groundColor: '#ffa500',
      intensity: 0.7,
    },
    directionalLight: {
      position: [-5, 3, -8],
      intensity: 0.8,
      color: '#ff8c42',
    },
    fillLight: {
      position: [5, 2, 5],
      intensity: 0.4,
      color: '#ffd93d',
    },
    ambientLight: {
      intensity: 0.3,
    },
    environment: 'sunset',
  },
  overcast: {
    name: 'Overcast',
    hemisphereLight: {
      skyColor: '#b0c4de',
      groundColor: '#778899',
      intensity: 0.8,
    },
    directionalLight: {
      position: [5, 8, 5],
      intensity: 0.6,
      color: '#d3d3d3',
    },
    fillLight: {
      position: [-3, 4, -3],
      intensity: 0.4,
      color: '#e6e6fa',
    },
    ambientLight: {
      intensity: 0.4,
    },
    environment: 'city',
  },
};

export const DEFAULT_LIGHTING_PRESET = 'day';
