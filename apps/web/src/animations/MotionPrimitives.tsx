import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
} from 'framer-motion';
import {
  FLOAT_SIGNATURES,
  GSAP_EASES,
  MOTION_CURVES,
  MOTION_DURATIONS,
  PAGE_TRANSITION_VARIANTS,
  type FloatSignature,
} from './motionPresets';
import { useTheme } from '../app/providers/ThemeProvider';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface SplitTextRevealProps {
  text: string;
  mode?: 'words' | 'chars';
  className?: string;
  delay?: number;
  immediate?: boolean;
}

/**
 * GSAP masked split-text reveal. Uses gsap.context() + reduced-motion guard
 * and avoids animating properties controlled by Framer Motion.
 */
export function SplitTextReveal({
  text,
  mode = 'words',
  className = '',
  delay = 0,
  immediate = false,
}: SplitTextRevealProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const { prefersReducedMotion } = useTheme();

  const segments =
    mode === 'chars'
      ? text.split('')
      : text.split(' ').map((word, idx, arr) => (idx < arr.length - 1 ? `${word}\u00A0` : word));

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const targets = el.querySelectorAll('[data-split-unit]');
      if (!targets.length) return;

      gsap.fromTo(
        targets,
        { yPercent: 115, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: MOTION_DURATIONS.editorial,
          stagger: mode === 'chars' ? 0.022 : 0.065,
          delay,
          ease: GSAP_EASES.editorial,
          clearProps: 'transform',
          ...(immediate
            ? {}
            : {
                scrollTrigger: {
                  trigger: el,
                  start: 'top 88%',
                  once: true,
                },
              }),
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [delay, immediate, mode, prefersReducedMotion, text]);

  return (
    <span ref={containerRef} className={`inline-block ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {segments.map((segment, index) => (
          <span key={`${segment}-${index}`} className="inline-block overflow-hidden align-top">
            <span data-split-unit="" className="inline-block will-change-transform">
              {segment === ' ' ? '\u00A0' : segment}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}

interface ScrollParallaxPlateProps {
  children: ReactNode;
  depth?: number;
  className?: string;
}

export function ScrollParallaxPlate({
  children,
  depth = 14,
  className = '',
}: ScrollParallaxPlateProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { prefersReducedMotion } = useTheme();

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      gsap.fromTo(
        el,
        { yPercent: -depth * 0.45 },
        {
          yPercent: depth * 0.55,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );
    });

    return () => mm.revert();
  }, [depth, prefersReducedMotion]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

interface CountUpMetricProps {
  target: number;
  suffix?: string;
  prefix?: string;
  label: string;
  code?: string;
}

export function CountUpMetric({
  target,
  suffix = '',
  prefix = '',
  label,
  code,
}: CountUpMetricProps) {
  const elRef = useRef<HTMLDivElement>(null);
  const { prefersReducedMotion } = useTheme();
  const [displayValue, setDisplayValue] = useState(
    prefersReducedMotion ? target : 0
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayValue(target);
      return;
    }

    const el = elRef.current;
    if (!el) return;

    const counter = { val: 0 };
    const ctx = gsap.context(() => {
      gsap.to(counter, {
        val: target,
        duration: 1.25,
        ease: GSAP_EASES.snappy,
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
        onUpdate: () => setDisplayValue(Math.round(counter.val)),
      });
    }, elRef);

    return () => ctx.revert();
  }, [prefersReducedMotion, target]);

  return (
    <div
      ref={elRef}
      className="flex flex-col justify-between gap-2 p-5"
      style={{ borderLeft: '1px solid var(--border-subtle)' }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-inkSubtle">
          {label}
        </span>
        {code && <span className="font-mono text-[10px] text-accent">{code}</span>}
      </div>
      <div
        className="font-display text-3xl font-extrabold text-ink sm:text-4xl"
        style={{ letterSpacing: 'var(--tracking-display)' }}
      >
        {prefix}
        {String(displayValue).padStart(target < 10 ? 2 : 1, '0')}
        {suffix}
      </div>
    </div>
  );
}

interface FloatItemProps {
  children: ReactNode;
  signature: FloatSignature;
  delay?: number;
  className?: string;
}

export function FloatItem({
  children,
  signature,
  delay = 0,
  className = '',
}: FloatItemProps) {
  const { prefersReducedMotion } = useTheme();
  const config = FLOAT_SIGNATURES[signature];

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      animate={config.animate}
      transition={{ ...config.transition, delay }}
    >
      {children}
    </motion.div>
  );
}

interface MagneticWrapperProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

export function MagneticWrapper({
  children,
  strength = 0.24,
  className = '',
}: MagneticWrapperProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { prefersReducedMotion } = useTheme();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.4 });

  const canMagnetize =
    !prefersReducedMotion &&
    typeof window !== 'undefined' &&
    window.matchMedia?.('(pointer: fine)').matches;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canMagnetize || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    x.set(relX * strength);
    y.set(relY * strength);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface TiltPlateProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

export function TiltPlate({
  children,
  className = '',
  maxTilt = 6,
}: TiltPlateProps) {
  const { prefersReducedMotion } = useTheme();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, glowX: 50, glowY: 50 });

  const canTilt =
    !prefersReducedMotion &&
    typeof window !== 'undefined' &&
    window.matchMedia?.('(pointer: fine)').matches;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      glowX: px * 100,
      glowY: py * 100,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, glowX: 50, glowY: 50 });
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative transition-transform duration-200 ease-out will-change-transform ${className}`}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] opacity-0 transition-opacity duration-300 hover:opacity-100"
        style={{
          background: `radial-gradient(320px circle at ${tilt.glowX}% ${tilt.glowY}%, var(--glow-primary), transparent 65%)`,
          mixBlendMode: 'screen',
          opacity: tilt.rx !== 0 || tilt.ry !== 0 ? 0.25 : 0,
        }}
      />
      {children}
    </div>
  );
}

export function PageTransition({ children }: { children: ReactNode }) {
  const { prefersReducedMotion } = useTheme();

  if (prefersReducedMotion) {
    return <div>{children}</div>;
  }

  return (
    <motion.div
      variants={PAGE_TRANSITION_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ ease: [...MOTION_CURVES.snappy] }}
    >
      {children}
    </motion.div>
  );
}

export function MotionScrollBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-accent"
      style={{ scaleX }}
    />
  );
}
