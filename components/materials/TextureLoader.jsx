'use client';

import { useState, useEffect } from 'react';
import { useLoader } from '@react-three/fiber';
import { TextureLoader as ThreeTextureLoader } from 'three';

/**
 * Hook for loading textures
 * Supports loading texture maps for materials
 * 
 * @param {string} url - Texture URL
 * @returns {THREE.Texture|null} Loaded texture or null
 */
export function useTextureLoader(url) {
  const [texture, setTexture] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) {
      setTexture(null);
      return;
    }

    const loader = new ThreeTextureLoader();
    loader.load(
      url,
      (loadedTexture) => {
        setTexture(loadedTexture);
        setError(null);
      },
      undefined,
      (err) => {
        console.error('Texture loading error:', err);
        setError(err);
        setTexture(null);
      }
    );

    return () => {
      if (texture) {
        texture.dispose();
      }
    };
  }, [url]);

  return { texture, error };
}

/**
 * TextureLoader component for future use
 * Can be used to load and apply texture maps
 */
export default function TextureLoader({ url, onLoad }) {
  const { texture, error } = useTextureLoader(url);

  useEffect(() => {
    if (texture && onLoad) {
      onLoad(texture);
    }
  }, [texture, onLoad]);

  if (error) {
    return null;
  }

  return null;
}
