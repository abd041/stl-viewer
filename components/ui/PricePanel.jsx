'use client';

import { memo, useMemo } from 'react';
import { calculateTotalCost } from '../tools';

/**
 * PricePanel - Display building price breakdown
 */
const PricePanel = memo(({ buildingConfig, doors, windows, showPrice }) => {
  const priceBreakdown = useMemo(() => {
    if (!showPrice) return null;
    
    const { width, height, depth, roofHeight, roofAngle, structure } = buildingConfig;
    const dimensions = {
      width,
      height,
      depth,
      roofHeight,
      roofAngle,
      structure,
    };
    
    return calculateTotalCost(dimensions, doors, windows);
  }, [buildingConfig, doors, windows, showPrice]);

  if (!showPrice || !priceBreakdown) return null;

  return (
    <div className="absolute bottom-4 right-4 z-10 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm rounded-lg shadow-lg p-4 border border-zinc-200 dark:border-zinc-800 w-80">
      <h3 className="text-sm font-semibold mb-3 text-zinc-800 dark:text-zinc-200">
        Price Estimate
      </h3>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-zinc-600 dark:text-zinc-400">Materials:</span>
          <span className="font-medium">${priceBreakdown.materials.total.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-600 dark:text-zinc-400">Labor:</span>
          <span className="font-medium">${priceBreakdown.labor.total.toFixed(2)}</span>
        </div>
        <div className="flex justify-between pt-2 border-t border-zinc-200 dark:border-zinc-700">
          <span className="text-zinc-600 dark:text-zinc-400">Subtotal:</span>
          <span className="font-medium">${priceBreakdown.subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-600 dark:text-zinc-400">Tax (10%):</span>
          <span className="font-medium">${priceBreakdown.tax.toFixed(2)}</span>
        </div>
        <div className="flex justify-between pt-2 border-t-2 border-zinc-300 dark:border-zinc-600 font-semibold text-lg">
          <span>Total:</span>
          <span className="text-blue-600 dark:text-blue-400">${priceBreakdown.total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
});

PricePanel.displayName = 'PricePanel';

export default PricePanel;
