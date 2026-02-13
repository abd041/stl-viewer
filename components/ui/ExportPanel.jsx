'use client';

import { useCallback } from 'react';
import { captureCanvasScreenshot, exportConfiguration } from '../tools';

/**
 * ExportPanel - UI panel for export functionality
 */
export default function ExportPanel({ buildingConfig, onExport }) {
  const handleScreenshot = useCallback(async () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      await captureCanvasScreenshot(canvas, 'steel-building', 'png');
      if (onExport) onExport('screenshot');
    }
  }, [onExport]);

  const handleExportConfig = useCallback(() => {
    exportConfiguration(buildingConfig, 'steel-building-config');
    if (onExport) onExport('config');
  }, [buildingConfig, onExport]);

  return (
    <div className="absolute bottom-4 left-4 z-10 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm rounded-lg shadow-lg p-4 border border-zinc-200 dark:border-zinc-800">
      <h3 className="text-sm font-semibold mb-3 text-zinc-800 dark:text-zinc-200">
        Export
      </h3>
      <div className="flex flex-col gap-2">
        <button
          onClick={handleScreenshot}
          className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
        >
          Screenshot (PNG)
        </button>
        <button
          onClick={handleExportConfig}
          className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-600 text-white hover:bg-zinc-700 transition-colors"
        >
          Export Config (JSON)
        </button>
      </div>
    </div>
  );
}
