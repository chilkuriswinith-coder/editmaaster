import { lazy, useMemo, useState } from 'react';
import { Box, Gauge } from 'lucide-react';
import { useTheme } from '../../app/providers/ThemeProvider';
import { buildThreeMaterialPreset } from '../assetPipeline';
import { Lazy3DStage } from '../Lazy3DStage';
import { HeroFallbackVisual } from '../FallbackVisuals';

const LazyHeroCanvas = lazy(() => import('./HeroTimelineCanvas'));

export function HeroTimelineRig() {
  const { theme } = useTheme();
  const [wireframe, setWireframe] = useState(false);
  const [hyperSpin, setHyperSpin] = useState(false);

  const materialTokens = useMemo(() => buildThreeMaterialPreset(theme), [theme]);

  return (
    <div className="relative">
      <Lazy3DStage
        title="Interactive 3D Timeline Prism & Aperture Rig"
        heightClass="h-[340px] sm:h-[410px]"
        fallback={<HeroFallbackVisual />}
      >
        {({ inView, capability }) => (
          <LazyHeroCanvas
            materialTokens={materialTokens}
            capability={capability}
            inView={inView}
            wireframe={wireframe}
            hyperSpin={hyperSpin}
          />
        )}
      </Lazy3DStage>

      {/* Interactive 3D Controls HUD */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-inkSubtle">
          MOVE POINTER TO ORBIT // NLE TIMELINE CORE
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setWireframe((w) => !w)}
            aria-pressed={wireframe}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
              wireframe
                ? 'bg-accent text-accentFg font-bold'
                : 'text-inkMuted hover:bg-hoverSurface hover:text-ink'
            }`}
            style={{
              border: '1px solid var(--border-subtle)',
            }}
          >
            <Box className="h-3 w-3" aria-hidden="true" />
            <span>{wireframe ? 'Wireframe ON' : 'Wireframe'}</span>
          </button>

          <button
            type="button"
            onClick={() => setHyperSpin((s) => !s)}
            aria-pressed={hyperSpin}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
              hyperSpin
                ? 'bg-accent text-accentFg font-bold'
                : 'text-inkMuted hover:bg-hoverSurface hover:text-ink'
            }`}
            style={{
              border: '1px solid var(--border-subtle)',
            }}
          >
            <Gauge className="h-3 w-3" aria-hidden="true" />
            <span>{hyperSpin ? '2.2x Scrub' : 'Boost Spin'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
