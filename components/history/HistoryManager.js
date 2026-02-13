/**
 * HistoryManager - Undo/Redo system for building configuration
 */

/**
 * Create a history manager instance
 */
export function createHistoryManager(maxHistorySize = 50) {
  let history = [];
  let currentIndex = -1;
  let maxSize = maxHistorySize;

  /**
   * Add a new state to history
   */
  function addState(state) {
    // Remove any states after current index (when undoing then making new changes)
    history = history.slice(0, currentIndex + 1);
    
    // Add new state
    history.push(JSON.parse(JSON.stringify(state))); // Deep clone
    currentIndex++;
    
    // Limit history size
    if (history.length > maxSize) {
      history.shift();
      currentIndex--;
    }
  }

  /**
   * Get current state
   */
  function getCurrentState() {
    if (currentIndex < 0 || currentIndex >= history.length) {
      return null;
    }
    return JSON.parse(JSON.stringify(history[currentIndex])); // Deep clone
  }

  /**
   * Undo - go back one state
   */
  function undo() {
    if (canUndo()) {
      currentIndex--;
      return getCurrentState();
    }
    return null;
  }

  /**
   * Redo - go forward one state
   */
  function redo() {
    if (canRedo()) {
      currentIndex++;
      return getCurrentState();
    }
    return null;
  }

  /**
   * Check if undo is possible
   */
  function canUndo() {
    return currentIndex > 0;
  }

  /**
   * Check if redo is possible
   */
  function canRedo() {
    return currentIndex < history.length - 1;
  }

  /**
   * Clear history
   */
  function clear() {
    history = [];
    currentIndex = -1;
  }

  /**
   * Get history info
   */
  function getInfo() {
    return {
      canUndo: canUndo(),
      canRedo: canRedo(),
      currentIndex,
      historyLength: history.length,
    };
  }

  return {
    addState,
    getCurrentState,
    undo,
    redo,
    canUndo,
    canRedo,
    clear,
    getInfo,
  };
}
