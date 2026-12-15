import type { Transition, Variants } from 'framer-motion';

export const MOTION_CURVES = {
  snappy: [0.16, 1, 0.3, 1] as const,
  editorial: [0.22, 1, 0.36, 1] as const,
  cinemaLinear: [0.25, 0.1, 0.25, 1] as const,
};

export const MOTION_DURATIONS = {
  micro: 0.18,
  fast: 0.32,
  base: 0.56,
  editorial: 0.82,
} as const;

export const GSAP_EASES = {
  snappy: 'power3.out',
  editorial: 'expo.out',
  scrub: 'none',
} as const;

export type FloatSignature = 'orbital' | 'pendulum' | 'breath' | 'drift';

export interface FloatMotionConfig {
  animate: {
    y: number[];
    x: number[];
    rotate: number[];
    scale?: number[];
  };
  transition: Transition;
}

/**
 * Distinct floating motion patterns so floating objects, thumbnails,
 * badges, and decorative elements never drift in identical lockstep.
 */
export const FLOAT_SIGNATURES: Record<FloatSignature, FloatMotionConfig> = {
  orbital: {
    animate: {
      y: [0, -10, -4, 6, 0],
      x: [0, 6, 10, 3, 0],
      rotate: [0, 1.5, 0, -1.5, 0],
    },
    transition: {
      duration: 7.5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
  pendulum: {
    animate: {
      y: [0, -6, 0, -6, 0],
      x: [-5, 0, 5, 0, -5],
      rotate: [-2.2, 0, 2.2, 0, -2.2],
    },
    transition: {
      duration: 6.2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
  breath: {
    animate: {
      y: [0, -8, 0],
      x: [0, 0, 0],
      rotate: [0, 0, 0],
      scale: [1, 1.022, 1],
    },
    transition: {
      duration: 4.8,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
  drift: {
    animate: {
      y: [4, -9, 2, -5, 4],
      x: [0, -6, 4, -2, 0],
      rotate: [0.6, -0.8, 0.4, -0.4, 0.6],
    },
    transition: {
      duration: 9.2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

export const PAGE_TRANSITION_VARIANTS: Variants = {
  initial: {
    opacity: 0,
    y: 14,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.base,
      ease: [...MOTION_CURVES.snappy],
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: {
      duration: MOTION_DURATIONS.fast,
      ease: [...MOTION_CURVES.editorial],
    },
  },
};
