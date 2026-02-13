/**
 * PricingEngine - Calculate building costs based on materials and dimensions
 */

/**
 * Base pricing per unit (in USD)
 */
const BASE_PRICING = {
  steel: {
    perKg: 1.5, // $ per kg
    density: 7850, // kg per m³
  },
  panels: {
    perSqm: 45, // $ per square meter
  },
  foundation: {
    perCubicMeter: 120, // $ per cubic meter
  },
  doors: {
    walkIn: 350,
    sliding: 800,
    rollUp: 1200,
  },
  windows: {
    fixed: 150,
    sliding: 250,
    awning: 300,
  },
  labor: {
    installation: 25, // $ per hour
    fabrication: 30, // $ per hour
  },
};

/**
 * Calculate material costs
 */
export function calculateMaterialCosts(materials, dimensions, doors = [], windows = []) {
  const { width, height, depth, roofHeight, roofAngle, structure } = dimensions;
  const panelThickness = structure?.panelThickness || 0.1;
  
  // Calculate areas and volumes
  const wallArea = 2 * (width * height) + 2 * (depth * height);
  const floorArea = width * depth;
  
  // Roof area (simplified)
  const roofSlope = Math.tan(roofAngle);
  const roofLength = Math.sqrt((width / 2) ** 2 + (width / 2 * roofSlope) ** 2);
  const roofArea = 2 * roofLength * depth;
  
  const totalPanelArea = wallArea + roofArea;
  const steelVolume = totalPanelArea * panelThickness;
  const steelWeight = steelVolume * BASE_PRICING.steel.density;
  
  // Foundation volume
  const foundationVolume = floorArea * 0.3; // 0.3m depth
  
  // Calculate costs
  const panelCost = totalPanelArea * BASE_PRICING.panels.perSqm;
  const steelCost = steelWeight * BASE_PRICING.steel.perKg;
  const foundationCost = foundationVolume * BASE_PRICING.foundation.perCubicMeter;
  
  // Door costs
  const doorCosts = doors.reduce((total, door) => {
    const doorType = door.type || 'walkIn';
    return total + (BASE_PRICING.doors[doorType] || BASE_PRICING.doors.walkIn);
  }, 0);
  
  // Window costs
  const windowCosts = windows.reduce((total, window) => {
    const windowType = window.type || 'fixed';
    return total + (BASE_PRICING.windows[windowType] || BASE_PRICING.windows.fixed);
  }, 0);
  
  return {
    materials: {
      panels: panelCost,
      steel: steelCost,
      foundation: foundationCost,
      doors: doorCosts,
      windows: windowCosts,
      total: panelCost + steelCost + foundationCost + doorCosts + windowCosts,
    },
    quantities: {
      panelArea: totalPanelArea,
      steelWeight,
      foundationVolume,
      doorCount: doors.length,
      windowCount: windows.length,
    },
  };
}

/**
 * Estimate labor costs
 */
export function estimateLaborCosts(materials, complexity = 1.0) {
  const baseHours = 40; // Base installation hours
  const complexityMultiplier = complexity;
  const totalHours = baseHours * complexityMultiplier;
  
  const installationCost = totalHours * BASE_PRICING.labor.installation;
  const fabricationCost = totalHours * BASE_PRICING.labor.fabrication * 0.5; // 50% fabrication
  
  return {
    installation: installationCost,
    fabrication: fabricationCost,
    total: installationCost + fabricationCost,
    hours: totalHours,
  };
}

/**
 * Calculate total building cost
 */
export function calculateTotalCost(dimensions, doors = [], windows = [], complexity = 1.0) {
  const materialCosts = calculateMaterialCosts(null, dimensions, doors, windows);
  const laborCosts = estimateLaborCosts(null, complexity);
  
  const subtotal = materialCosts.materials.total + laborCosts.total;
  const tax = subtotal * 0.1; // 10% tax (configurable)
  const total = subtotal + tax;
  
  return {
    materials: materialCosts.materials,
    labor: laborCosts,
    subtotal,
    tax,
    total,
    breakdown: {
      ...materialCosts.quantities,
      laborHours: laborCosts.hours,
    },
  };
}
