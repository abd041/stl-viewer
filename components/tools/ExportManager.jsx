'use client';

import { useThree } from '@react-three/fiber';
import { useRef, useCallback } from 'react';
import * as THREE from 'three';

/**
 * ExportManager - Handles exporting building configurations and 3D models
 */

/**
 * Capture screenshot of the scene
 * Standalone function that can be called from outside Canvas
 */
export function captureCanvasScreenshot(canvasElement, filename = 'building-screenshot', format = 'png', quality = 1.0) {
  return new Promise((resolve) => {
    canvasElement.toBlob(
      (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}.${format}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        resolve({ blob, url });
      },
      `image/${format}`,
      quality
    );
  });
}

/**
 * Hook for screenshot capture (requires Canvas context)
 * For use inside Canvas components
 */
export function useScreenshotCapture() {
  const { gl, scene, camera } = useThree();

  const downloadScreenshot = useCallback(async (filename = 'building-screenshot', format = 'png') => {
    gl.render(scene, camera);
    await captureCanvasScreenshot(gl.domElement, filename, format);
  }, [gl, scene, camera]);

  return { downloadScreenshot };
}

/**
 * Export 3D model to GLTF format
 * Note: GLTFExporter requires dynamic import or drei's useGLTF
 * For now, we'll export configuration JSON
 */
export function useModelExport() {
  const exportGLTF = useCallback(async (filename = 'building-model', sceneData) => {
    // Export configuration as JSON for now
    // Full GLTF export can be added later with drei's useGLTF or dynamic import
    const config = {
      format: 'gltf',
      version: '2.0',
      scene: sceneData,
    };
    
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    return config;
  }, []);

  const exportGLB = useCallback(async (filename = 'building-model', sceneData) => {
    // GLB export requires binary format - simplified for now
    return exportGLTF(filename, sceneData);
  }, [exportGLTF]);

  return { exportGLTF, exportGLB };
}

/**
 * Export building configuration as JSON
 */
export function exportConfiguration(config, filename = 'building-config') {
  const json = JSON.stringify(config, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
