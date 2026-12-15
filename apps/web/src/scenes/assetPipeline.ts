import type { ThemeDefinition } from '@2bhk/design-tokens';
import type { GraphicsTier } from './webglSupport';

export interface SceneAssetBudget {
  dracoDecoderPath: string;
  maxTextureDimension: number;
  anisotropy: number;
  enablePostBloom: boolean;
  envMapResolution: number;
}

export const ASSET_BUDGETS: Record<GraphicsTier, SceneAssetBudget> = {
  high: {
    dracoDecoderPath: '/draco/',
    maxTextureDimension: 2048,
    anisotropy: 8,
    enablePostBloom: true,
    envMapResolution: 256,
  },
  balanced: {
    dracoDecoderPath: '/draco/',
    maxTextureDimension: 1024,
    anisotropy: 2,
    enablePostBloom: false,
    envMapResolution: 128,
  },
  fallback: {
    dracoDecoderPath: '/draco/',
    maxTextureDimension: 512,
    anisotropy: 1,
    enablePostBloom: false,
    envMapResolution: 64,
  },
};

export interface ThreeMaterialTokens {
  primaryColor: string;
  secondaryColor: string;
  rimLightColor: string;
  ambientColor: string;
  fogColor: string;
  fogDensity: number;
  metalness: number;
  roughness: number;
  emissiveIntensity: number;
}

/**
 * Translates any active THE 2BHK VERSE theme into Three.js material and lighting parameters.
 */
export function buildThreeMaterialPreset(theme: ThemeDefinition): ThreeMaterialTokens {
  return {
    primaryColor: theme.palette.primary,
    secondaryColor: theme.palette.secondary,
    rimLightColor: theme.material3d.rimLightHex,
    ambientColor: theme.material3d.ambientHex,
    fogColor: theme.material3d.fogHex,
    fogDensity: theme.material3d.fogDensity,
    metalness: theme.material3d.metalness,
    roughness: theme.material3d.roughness,
    emissiveIntensity: theme.material3d.emissiveIntensity,
  };
}
