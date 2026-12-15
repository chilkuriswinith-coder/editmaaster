import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { Eye, Sparkles } from 'lucide-react';
import { useTheme } from '../app/providers/ThemeProvider';
import { detectGraphicsCapability, type GraphicsCapabilityReport } from './webglSupport';

interface BoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
}

export class SceneErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Gracefully switches to 2D fallback without crashing page UI
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface Lazy3DStageProps {
  title: string;
  heightClass?: string;
  fallback: ReactNode;
  children: (ctx: { inView: boolean; capability: GraphicsCapabilityReport }) => ReactNode;
}

/**
 * Lazy-mounts WebGL scenes only when scrolled near the viewport, monitors visibility
 * to pause offscreen render loops, and drops cleanly to 2D visuals if WebGL or
 * reduced-motion prevents 3D execution.
 */
export function Lazy3DStage({
  title,
  heightClass = 'h-[360px] sm:h-[430px]',
  fallback,
  children,
}: Lazy3DStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { prefersReducedMotion } = useTheme();
  const [hasEntered, setHasEntered] = useState(false);
  const [inView, setInView] = useState(true);
  const [force2D, setForce2D] = useState(false);

  const capability = useMemo(
    () => detectGraphicsCapability(prefersReducedMotion),
    [prefersReducedMotion]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          setHasEntered(true);
        }
      },
      { rootMargin: '160px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const shouldRender3D = capability.webglSupported && !force2D;

  return (
    <div
      ref={containerRef}
      aria-label={title}
      className={`glass-panel-strong relative w-full overflow-hidden rounded-card ${heightClass}`}
    >
      {/* Top-right performance / 2D toggle control */}
      <div className="absolute right-3 top-3 z-20 flex items-center gap-2">
        <span
          className="rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-inkMuted"
          style={{
            backgroundColor: 'var(--bg-glass)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {shouldRender3D ? `WEBGL // ${capability.tier.toUpperCase()}` : '2D FALLBACK'}
        </span>

        {capability.webglSupported && (
          <button
            type="button"
            onClick={() => setForce2D((prev) => !prev)}
            aria-pressed={force2D}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink transition-colors hover:bg-hoverSurface"
            style={{
              backgroundColor: 'var(--bg-glass)',
              border: '1px solid var(--border-strong)',
            }}
          >
            {force2D ? (
              <>
                <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
                <span>Enable 3D</span>
              </>
            ) : (
              <>
                <Eye className="h-3 w-3 text-accent" aria-hidden="true" />
                <span>2D Mode</span>
              </>
            )}
          </button>
        )}
      </div>

      <div className="absolute inset-0 h-full w-full">
        {!shouldRender3D ? (
          fallback
        ) : (
          <SceneErrorBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              {hasEntered ? children({ inView, capability }) : fallback}
            </Suspense>
          </SceneErrorBoundary>
        )}
      </div>
    </div>
  );
}
