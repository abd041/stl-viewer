/**
 * Calculator - Calculate building metrics
 */

/**
 * Calculate building area (floor area)
 */
export function calculateFloorArea(width, depth) {
  return width * depth;
}

/**
 * Calculate building volume
 */
export function calculateVolume(width, height, depth) {
  return width * height * depth;
}

/**
 * Calculate wall area
 */
export function calculateWallArea(width, height, depth) {
  const frontBack = 2 * (width * height);
  const leftRight = 2 * (depth * height);
  return frontBack + leftRight;
}

/**
 * Calculate roof area (for gabled roof)
 */
export function calculateRoofArea(width, depth, roofAngle) {
  const roofSlope = Math.tan(roofAngle);
  const halfWidth = width / 2;
  const roofHeight = halfWidth * roofSlope;
  const roofLength = Math.sqrt(halfWidth * halfWidth + roofHeight * roofHeight);
  return 2 * (roofLength * depth);
}

/**
 * Estimate material quantities
 */
export function estimateMaterials(width, height, depth, roofHeight, roofAngle, panelThickness) {
  const floorArea = calculateFloorArea(width, depth);
  const wallArea = calculateWallArea(width, height, depth);
  const roofArea = calculateRoofArea(width, depth, roofAngle);
  
  // Estimate steel panel area (walls + roof)
  const panelArea = wallArea + roofArea;
  
  // Estimate steel volume (approximate)
  const wallVolume = wallArea * panelThickness;
  const roofVolume = roofArea * panelThickness;
  const totalSteelVolume = wallVolume + roofVolume;
  
  // Estimate foundation volume
  const foundationDepth = 0.3;
  const foundationVolume = floorArea * foundationDepth;
  
  return {
    floorArea,
    wallArea,
    roofArea,
    panelArea,
    steelVolume: totalSteelVolume,
    foundationVolume,
    units: {
      area: 'm²',
      volume: 'm³',
    },
  };
}

/**
 * Calculate total surface area
 */
export function calculateTotalSurfaceArea(width, height, depth, roofArea) {
  const floorArea = calculateFloorArea(width, depth);
  const wallArea = calculateWallArea(width, height, depth);
  return floorArea + wallArea + roofArea;
}
