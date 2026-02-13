'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { createHistoryManager } from './HistoryManager';

/**
 * useHistory - React hook for undo/redo functionality
 * 
 * @param {Object} initialState - Initial state
 * @param {number} maxHistorySize - Maximum history size
 * @returns {Object} History controls
 */
export function useHistory(initialState, maxHistorySize = 50) {
  const [state, setState] = useState(initialState);
  const historyManagerRef = useRef(createHistoryManager(maxHistorySize));
  const isRestoringRef = useRef(false);

  // Initialize with initial state
  useEffect(() => {
    if (!isRestoringRef.current) {
      historyManagerRef.current.addState(initialState);
    }
  }, []); // Only on mount

  /**
   * Update state and add to history
   */
  const updateState = useCallback((newState) => {
    setState((prevState) => {
      const updatedState = typeof newState === 'function' ? newState(prevState) : newState;
      
      if (!isRestoringRef.current) {
        historyManagerRef.current.addState(updatedState);
      }
      
      return updatedState;
    });
  }, []);

  /**
   * Undo to previous state
   */
  const undo = useCallback(() => {
    const previousState = historyManagerRef.current.undo();
    if (previousState) {
      isRestoringRef.current = true;
      setState(previousState);
      setTimeout(() => {
        isRestoringRef.current = false;
      }, 0);
      return true;
    }
    return false;
  }, []);

  /**
   * Redo to next state
   */
  const redo = useCallback(() => {
    const nextState = historyManagerRef.current.redo();
    if (nextState) {
      isRestoringRef.current = true;
      setState(nextState);
      setTimeout(() => {
        isRestoringRef.current = false;
      }, 0);
      return true;
    }
    return false;
  }, []);

  /**
   * Check if undo is possible
   */
  const canUndo = useCallback(() => {
    return historyManagerRef.current.canUndo();
  }, []);

  /**
   * Check if redo is possible
   */
  const canRedo = useCallback(() => {
    return historyManagerRef.current.canRedo();
  }, []);

  /**
   * Clear history
   */
  const clearHistory = useCallback(() => {
    historyManagerRef.current.clear();
    historyManagerRef.current.addState(state);
  }, [state]);

  return {
    state,
    updateState,
    undo,
    redo,
    canUndo,
    canRedo,
    clearHistory,
  };
}
