export type GraphicsTier = 'high' | 'balanced' | 'fallback';

export interface GraphicsCapabilityReport {
  webglSupported: boolean;
  tier: GraphicsTier;
  dpr: [number, number];
  maxParticles: number;
  reason: string;
}

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

/**
 * Probes WebGL availability safely and releases the temporary test context immediately
 * so we never exhaust the browser's WebGL context limit.
 */
export function detectGraphicsCapability(
  prefersReducedMotion: boolean
): GraphicsCapabilityReport {
  if (prefersReducedMotion) {
    return {
      webglSupported: false,
      tier: 'fallback',
      dpr: [1, 1],
      maxParticles: 0,
      reason: 'prefers-reduced-motion enabled',
    };
  }

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      webglSupported: false,
      tier: 'fallback',
      dpr: [1, 1],
      maxParticles: 0,
      reason: 'non-browser environment',
    };
  }

  try {
    const testCanvas = document.createElement('canvas');
    const gl =
      testCanvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      testCanvas.getContext('webgl');

    if (!gl) {
      return {
        webglSupported: false,
        tier: 'fallback',
        dpr: [1, 1],
        maxParticles: 0,
        reason: 'WebGL unavailable on device',
      };
    }

    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();

    const nav = navigator as NavigatorWithMemory;
    const cores = nav.hardwareConcurrency ?? 4;
    const memoryGb = nav.deviceMemory ?? 4;
    const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;

    if (isCoarsePointer || cores <= 4 || memoryGb <= 4) {
      return {
        webglSupported: true,
        tier: 'balanced',
        dpr: [1, 1.35],
        maxParticles: 160,
        reason: 'Mobile or balanced GPU budget',
      };
    }

    return {
      webglSupported: true,
      tier: 'high',
      dpr: [1, 1.75],
      maxParticles: 420,
      reason: 'Desktop WebGL2 high-fidelity pipeline',
    };
  } catch {
    return {
      webglSupported: false,
      tier: 'fallback',
      dpr: [1, 1],
      maxParticles: 0,
      reason: 'WebGL probe failed safely',
    };
  }
}
