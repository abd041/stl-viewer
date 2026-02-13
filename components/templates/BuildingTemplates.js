/**
 * BuildingTemplates - Predefined building configurations
 */

export const BUILDING_TEMPLATES = {
  smallWarehouse: {
    name: 'Small Warehouse',
    description: 'Compact storage building',
    config: {
      width: 6,
      height: 4,
      depth: 8,
      roofHeight: 1.2,
      roofAngle: Math.PI / 6,
      roof: {
        type: 'gabled',
        overhang: 0.3,
        showGutter: true,
      },
      structure: {
        showColumns: true,
        showBeams: true,
        showFoundation: true,
        showGrid: false,
        columnSpacing: 3,
        panelThickness: 0.1,
      },
      doors: [
        {
          id: 'door-1',
          type: 'rollUp',
          width: 3,
          height: 3.5,
          position: [0, 0, -4],
          wallSide: 'front',
        },
      ],
      windows: [],
    },
  },
  mediumWorkshop: {
    name: 'Medium Workshop',
    description: 'Workshop with multiple doors and windows',
    config: {
      width: 8,
      height: 5,
      depth: 10,
      roofHeight: 1.5,
      roofAngle: Math.PI / 5,
      roof: {
        type: 'monitor',
        overhang: 0.4,
        showGutter: true,
      },
      structure: {
        showColumns: true,
        showBeams: true,
        showFoundation: true,
        showGrid: false,
        columnSpacing: 4,
        panelThickness: 0.12,
      },
      doors: [
        {
          id: 'door-1',
          type: 'sliding',
          width: 4,
          height: 3.5,
          position: [-2, 0, -5],
          wallSide: 'front',
        },
        {
          id: 'door-2',
          type: 'walkIn',
          width: 0.9,
          height: 2.1,
          position: [3, 0, -5],
          wallSide: 'front',
        },
      ],
      windows: [
        {
          id: 'window-1',
          type: 'fixed',
          width: 1.5,
          height: 1.2,
          position: [-3, 2, -5],
          wallSide: 'front',
        },
        {
          id: 'window-2',
          type: 'sliding',
          width: 2,
          height: 1.2,
          position: [0, 2, -5],
          wallSide: 'front',
        },
      ],
    },
  },
  largeStorage: {
    name: 'Large Storage Building',
    description: 'Large storage facility',
    config: {
      width: 12,
      height: 6,
      depth: 15,
      roofHeight: 2,
      roofAngle: Math.PI / 6,
      roof: {
        type: 'hip',
        overhang: 0.5,
        showGutter: true,
      },
      structure: {
        showColumns: true,
        showBeams: true,
        showFoundation: true,
        showGrid: false,
        columnSpacing: 4,
        panelThickness: 0.15,
      },
      doors: [
        {
          id: 'door-1',
          type: 'rollUp',
          width: 4,
          height: 4,
          position: [-3, 0, -7.5],
          wallSide: 'front',
        },
        {
          id: 'door-2',
          type: 'rollUp',
          width: 4,
          height: 4,
          position: [3, 0, -7.5],
          wallSide: 'front',
        },
      ],
      windows: [
        {
          id: 'window-1',
          type: 'fixed',
          width: 1.5,
          height: 1.2,
          position: [-6, 3, -7.5],
          wallSide: 'front',
        },
        {
          id: 'window-2',
          type: 'fixed',
          width: 1.5,
          height: 1.2,
          position: [6, 3, -7.5],
          wallSide: 'front',
        },
      ],
    },
  },
  residentialGarage: {
    name: 'Residential Garage',
    description: 'Two-car garage',
    config: {
      width: 6,
      height: 3,
      depth: 6,
      roofHeight: 0.8,
      roofAngle: Math.PI / 4,
      roof: {
        type: 'gabled',
        overhang: 0.2,
        showGutter: true,
      },
      structure: {
        showColumns: false,
        showBeams: false,
        showFoundation: true,
        showGrid: false,
        columnSpacing: 2,
        panelThickness: 0.1,
      },
      doors: [
        {
          id: 'door-1',
          type: 'rollUp',
          width: 5,
          height: 2.5,
          position: [0, 0, -3],
          wallSide: 'front',
        },
      ],
      windows: [
        {
          id: 'window-1',
          type: 'fixed',
          width: 0.8,
          height: 0.6,
          position: [-2.5, 1.5, -3],
          wallSide: 'front',
        },
      ],
    },
  },
};

/**
 * Get template by name
 */
export function getTemplate(name) {
  return BUILDING_TEMPLATES[name] || null;
}

/**
 * Get all template names
 */
export function getTemplateNames() {
  return Object.keys(BUILDING_TEMPLATES);
}

/**
 * Apply template to building config
 */
export function applyTemplate(templateName) {
  const template = getTemplate(templateName);
  if (!template) return null;
  
  return {
    ...template.config,
    // Ensure all required fields are present
    doors: template.config.doors || [],
    windows: template.config.windows || [],
  };
}
