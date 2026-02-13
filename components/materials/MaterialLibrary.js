/**
 * Material Library - Predefined steel material presets
 * Each preset includes color, metalness, roughness, and optional texture maps
 */

export const MATERIAL_PRESETS = {
  galvanized: {
    name: 'Galvanized Steel',
    color: '#71717a',
    metalness: 0.9,
    roughness: 0.2,
    description: 'Standard galvanized steel finish',
  },
  painted: {
    name: 'Painted Steel',
    color: '#3b82f6',
    metalness: 0.7,
    roughness: 0.3,
    description: 'Painted steel with various color options',
  },
  weathered: {
    name: 'Weathered Steel',
    color: '#78716c',
    metalness: 0.8,
    roughness: 0.5,
    description: 'Aged and weathered steel appearance',
  },
  stainless: {
    name: 'Stainless Steel',
    color: '#d4d4d8',
    metalness: 0.95,
    roughness: 0.1,
    description: 'Polished stainless steel',
  },
  corrugated: {
    name: 'Corrugated Metal',
    color: '#6b7280',
    metalness: 0.85,
    roughness: 0.25,
    description: 'Corrugated metal panels',
    // Future: normal map for corrugation
  },
  insulated: {
    name: 'Insulated Panels',
    color: '#525252',
    metalness: 0.6,
    roughness: 0.4,
    description: 'Insulated steel panels',
  },
};

/**
 * Default material configuration
 */
export const DEFAULT_MATERIAL = MATERIAL_PRESETS.galvanized;

/**
 * Get material preset by name
 */
export function getMaterialPreset(name) {
  return MATERIAL_PRESETS[name] || DEFAULT_MATERIAL;
}

/**
 * Create material configuration from preset
 */
export function createMaterialConfig(preset) {
  return {
    color: preset.color,
    metalness: preset.metalness,
    roughness: preset.roughness,
  };
}
