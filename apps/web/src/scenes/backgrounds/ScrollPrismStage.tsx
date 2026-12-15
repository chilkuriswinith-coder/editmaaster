import { lazy, useMemo } from 'react';
import { useTheme } from '../../app/providers/ThemeProvider';
import { buildThreeMaterialPreset } from '../assetPipeline';
import { Lazy3DStage } from '../Lazy3DStage';
import { ScrollPrismFallback } from '../FallbackVisuals';

const LazyScrollCanvas = lazy(() => import('./ScrollPrismCanvas'));

export function ScrollPrismStage() {
  const { theme } = useTheme();
  const materialTokens = useMemo(() => buildThreeMaterialPreset(theme), [theme]);

  return (
    <Lazy3DStage
      title="Scroll-Controlled Cinema Frustum & Lattice Stage"
      heightClass="h-[220px]"
      fallback={<ScrollPrismFallback />}
    >
      {({ inView, capability }) => (
        <LazyScrollCanvas
          materialTokens={materialTokens}
          capability={capability}
          inView={inView}
        />
      )}
    </Lazy3DStage>
  );
}
