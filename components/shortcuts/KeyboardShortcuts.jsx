'use client';

import { useEffect, useCallback } from 'react';

/**
 * Keyboard shortcuts configuration
 */
export const SHORTCUTS = {
  UNDO: { key: 'z', ctrl: true, shift: false },
  REDO: { key: 'z', ctrl: true, shift: true },
  RESET: { key: 'r', ctrl: true, shift: false },
  EXPORT: { key: 'e', ctrl: true, shift: false },
  SCREENSHOT: { key: 's', ctrl: true, shift: false },
  TOGGLE_LABELS: { key: 'l', ctrl: false, shift: false },
  TOGGLE_PRICE: { key: 'p', ctrl: false, shift: false },
  TOGGLE_GRID: { key: 'g', ctrl: false, shift: false },
  FRONT_VIEW: { key: '1', ctrl: false, shift: false },
  SIDE_VIEW: { key: '2', ctrl: false, shift: false },
  TOP_VIEW: { key: '3', ctrl: false, shift: false },
};

/**
 * useKeyboardShortcuts - Hook for handling keyboard shortcuts
 * 
 * @param {Object} handlers - Object mapping shortcut names to handler functions
 * @param {boolean} enabled - Enable/disable shortcuts
 */
export function useKeyboardShortcuts(handlers = {}, enabled = true) {
  const handleKeyDown = useCallback((event) => {
    if (!enabled) return;

    // Check each shortcut
    Object.entries(SHORTCUTS).forEach(([name, shortcut]) => {
      const handler = handlers[name];
      if (!handler) return;

      const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();
      const ctrlMatch = shortcut.ctrl ? (event.ctrlKey || event.metaKey) : !(event.ctrlKey || event.metaKey);
      const shiftMatch = shortcut.shift === event.shiftKey;

      // Special case: don't prevent default for single key shortcuts if typing in input
      const isInput = event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA';
      if (isInput && !shortcut.ctrl) return;

      if (keyMatch && ctrlMatch && shiftMatch) {
        event.preventDefault();
        handler(event);
      }
    });
  }, [handlers, enabled]);

  useEffect(() => {
    if (enabled) {
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [handleKeyDown, enabled]);
}

/**
 * ShortcutHelp - Component to display keyboard shortcuts
 */
export function ShortcutHelp({ show = false, onClose }) {
  if (!show) return null;

  const shortcutsList = [
    { name: 'Undo', shortcut: 'Ctrl+Z' },
    { name: 'Redo', shortcut: 'Ctrl+Shift+Z' },
    { name: 'Reset', shortcut: 'Ctrl+R' },
    { name: 'Export Config', shortcut: 'Ctrl+E' },
    { name: 'Screenshot', shortcut: 'Ctrl+S' },
    { name: 'Toggle Labels', shortcut: 'L' },
    { name: 'Toggle Price', shortcut: 'P' },
    { name: 'Toggle Grid', shortcut: 'G' },
    { name: 'Front View', shortcut: '1' },
    { name: 'Side View', shortcut: '2' },
    { name: 'Top View', shortcut: '3' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div 
        className="bg-white dark:bg-zinc-900 rounded-lg shadow-xl p-6 max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            Keyboard Shortcuts
          </h2>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
          >
            ×
          </button>
        </div>
        <div className="space-y-2">
          {shortcutsList.map((item) => (
            <div key={item.name} className="flex justify-between items-center py-2 border-b border-zinc-200 dark:border-zinc-700">
              <span className="text-zinc-700 dark:text-zinc-300">{item.name}</span>
              <kbd className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded text-sm font-mono text-zinc-900 dark:text-zinc-100">
                {item.shortcut}
              </kbd>
            </div>
          ))}
        </div>
        <button
          onClick={onClose}
          className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}
