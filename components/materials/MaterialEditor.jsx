'use client';

import { memo } from 'react';
import { MATERIAL_PRESETS, DEFAULT_MATERIAL } from './MaterialLibrary';

/**
 * MaterialEditor - Component for editing material properties
 * 
 * @param {Object} props
 * @param {Object} props.material - Current material configuration
 * @param {Function} props.onChange - Callback when material changes
 * @param {string} props.label - Label for the material editor
 */
function MaterialEditor({ material, onChange, label }) {
  const handlePresetChange = (presetName) => {
    const preset = MATERIAL_PRESETS[presetName] || DEFAULT_MATERIAL;
    onChange({
      ...material,
      ...preset,
    });
  };

  const handlePropertyChange = (property, value) => {
    onChange({
      ...material,
      [property]: value,
    });
  };

  return (
    <div className="flex flex-col gap-3">
      {label && (
        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          {label}
        </label>
      )}

      {/* Material Preset Selector */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
          Material Preset
        </label>
        <select
          value={material?.preset || 'galvanized'}
          onChange={(e) => handlePresetChange(e.target.value)}
          className="px-3 py-2 text-sm rounded border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {Object.entries(MATERIAL_PRESETS).map(([key, preset]) => (
            <option key={key} value={key}>
              {preset.name}
            </option>
          ))}
        </select>
      </div>

      {/* Custom Color Override */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
          Color Override
        </label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={material?.color || DEFAULT_MATERIAL.color}
            onChange={(e) => handlePropertyChange('color', e.target.value)}
            className="h-8 w-16 rounded border border-zinc-300 dark:border-zinc-600 cursor-pointer bg-transparent"
          />
          <input
            type="text"
            value={material?.color || DEFAULT_MATERIAL.color}
            onChange={(e) => handlePropertyChange('color', e.target.value)}
            className="flex-1 px-2 py-1 text-xs rounded border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800"
            placeholder="#71717a"
          />
        </div>
      </div>

      {/* Metalness Slider */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Metalness
          </label>
          <span className="text-xs text-zinc-500">
            {(material?.metalness ?? DEFAULT_MATERIAL.metalness).toFixed(2)}
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={material?.metalness ?? DEFAULT_MATERIAL.metalness}
          onChange={(e) => handlePropertyChange('metalness', parseFloat(e.target.value))}
          className="w-full h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer dark:bg-zinc-700 accent-blue-600"
        />
      </div>

      {/* Roughness Slider */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Roughness
          </label>
          <span className="text-xs text-zinc-500">
            {(material?.roughness ?? DEFAULT_MATERIAL.roughness).toFixed(2)}
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={material?.roughness ?? DEFAULT_MATERIAL.roughness}
          onChange={(e) => handlePropertyChange('roughness', parseFloat(e.target.value))}
          className="w-full h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer dark:bg-zinc-700 accent-blue-600"
        />
      </div>
    </div>
  );
}

export default memo(MaterialEditor);
