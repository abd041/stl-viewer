'use client';

import { memo } from 'react';
import { BUILDING_TEMPLATES, getTemplateNames } from './BuildingTemplates';

/**
 * TemplateSelector - UI component for selecting building templates
 */
const TemplateSelector = memo(({ onSelectTemplate, currentTemplate = null }) => {
  const templateNames = getTemplateNames();

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
        Building Templates
      </label>
      <select
        value={currentTemplate || ''}
        onChange={(e) => {
          if (e.target.value) {
            onSelectTemplate(e.target.value);
          }
        }}
        className="px-3 py-2 text-sm rounded border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">Select a template...</option>
        {templateNames.map((name) => {
          const template = BUILDING_TEMPLATES[name];
          return (
            <option key={name} value={name}>
              {template.name} - {template.description}
            </option>
          );
        })}
      </select>
      {currentTemplate && BUILDING_TEMPLATES[currentTemplate] && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          {BUILDING_TEMPLATES[currentTemplate].description}
        </p>
      )}
    </div>
  );
});

TemplateSelector.displayName = 'TemplateSelector';

export default TemplateSelector;
