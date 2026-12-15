import { useMemo, useState } from 'react';
import {
  Compass,
  Cpu,
  Film,
  Layers,
  Play,
  Sparkles,
  Terminal,
  Wand2,
} from 'lucide-react';
import { BRAND, SOFTWARE_TRACKS } from '@2bhk/shared';
import {
  AsymmetricSplit,
  Container,
  EditorialGrid,
  HairlineRule,
  TimecodeBadge,
} from '../../components/common/Container';
import {
  DisplayHeadline,
  TechnicalLabel,
} from '../../components/typography/EditorialTypography';
import { ActionButton } from '../../components/buttons/ActionButton';
import {
  GlassPlate,
  SoftwareTrackTile,
} from '../../components/cards/SurfacePlate';
import { ThemePreviewDock } from '../../components/themes/ThemePreviewDock';
import { StickyStorySection } from '../../components/editorial/StickyStorySection';
import {
  CountUpMetric,
  MagneticWrapper,
  SplitTextReveal,
} from '../../animations/MotionPrimitives';
import { HorizontalReelStrip } from '../../animations/HorizontalReelStrip';
import { detectGraphicsCapability } from '../../scenes/webglSupport';
import { ASSET_BUDGETS, buildThreeMaterialPreset } from '../../scenes/assetPipeline';
import { HeroTimelineRig } from '../../scenes/hero/HeroTimelineRig';
import { SoftwareOrbitalSculpture } from '../../scenes/courses/SoftwareOrbitalSculpture';
import { useTheme } from '../../app/providers/ThemeProvider';

export function DesignFoundationPage() {
  const { theme, prefersReducedMotion } = useTheme();
  const [simulatingAction, setSimulatingAction] = useState(false);

  const graphics = useMemo(
    () => detectGraphicsCapability(prefersReducedMotion),
    [prefersReducedMotion]
  );
  const assetBudget = ASSET_BUDGETS[graphics.tier];
  const threeMaterial = useMemo(() => buildThreeMaterialPreset(theme), [theme]);

  const handleSimulatedCheck = () => {
    setSimulatingAction(true);
    window.setTimeout(() => setSimulatingAction(false), 900);
  };

  return (
    <main className="pb-16 pt-10 sm:pt-14">
      <Container className="space-y-24">
        {/* SECTION 1 — ASYMMETRICAL 3D HERO STAGE */}
        <section aria-label="Brand & 3D Studio Hero" className="relative">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <TimecodeBadge label="PHASE 03 // 3D ENVIRONMENT · CHRONO STUDIO" pulse />
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-inkSubtle">
              <span>{BRAND.tagline}</span>
              <span className="text-accent">[{theme.code}]</span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            {/* Vertical editorial spine + Main Title */}
            <div className="relative flex gap-5 lg:col-span-7">
              <div
                aria-hidden="true"
                className="writing-vertical hidden rotate-180 select-none items-center justify-between border-l py-2 pl-2 font-mono text-[10px] uppercase tracking-[0.35em] text-inkSubtle sm:flex"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span>{BRAND.name}</span>
                <span className="text-accent">03 / SPATIAL</span>
              </div>

              <div className="space-y-6">
                <TechnicalLabel>
                  {BRAND.name} · IMMERSIVE 3D CREATIVE UNIVERSE
                </TechnicalLabel>

                <div className="space-y-1">
                  <p className="font-editorial text-[clamp(2.5rem,5.2vw,5rem)] font-normal italic leading-[0.98] text-inkMuted">
                    <SplitTextReveal text="New Year." immediate />
                  </p>
                  <h1
                    className="font-display text-[clamp(3rem,6.6vw,6.2rem)] font-extrabold uppercase leading-[0.9] text-ink"
                    style={{ letterSpacing: 'var(--tracking-display)' }}
                  >
                    <SplitTextReveal text="New" immediate delay={0.08} />{' '}
                    <span className="text-accent">
                      <SplitTextReveal text="Skill." mode="chars" immediate delay={0.16} />
                    </span>
                  </h1>
                </div>

                <p className="max-w-2xl text-base text-inkMuted sm:text-lg">
                  Interactive Three.js timeline sculptures, theme-reactive rim lighting,
                  choreographed GSAP motion, and an engineering-grade creative education
                  ecosystem.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <MagneticWrapper>
                    <ActionButton to="/explore" size="lg" showArrow>
                      Explore Courses
                    </ActionButton>
                  </MagneticWrapper>
                  <MagneticWrapper strength={0.16}>
                    <ActionButton
                      to="/software"
                      variant="glass"
                      size="lg"
                      icon={<Layers className="h-4 w-4 text-accent" aria-hidden="true" />}
                    >
                      8 Software Tracks
                    </ActionButton>
                  </MagneticWrapper>
                  <ActionButton
                    variant="outline"
                    size="lg"
                    loading={simulatingAction}
                    onClick={handleSimulatedCheck}
                    icon={<Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />}
                  >
                    {simulatingAction ? 'Validating 3D...' : 'Test Motion State'}
                  </ActionButton>
                </div>
              </div>
            </div>

            {/* Interactive Hero 3D Sculpture Rig */}
            <div className="lg:col-span-5">
              <HeroTimelineRig />
            </div>
          </div>

          {/* Pipeline & Token Telemetry Ribbon */}
          <GlassPlate className="mt-10 grid grid-cols-2 divide-y sm:grid-cols-4 sm:divide-y-0" variant="hairline">
            <CountUpMetric target={4} label="Dynamic Themes" code="LIVE" />
            <CountUpMetric target={5} label="Typefaces" code="LAYERED" />
            <CountUpMetric target={8} label="Software Tracks" code="3D ORBIT" />
            <CountUpMetric target={68} label="Platform Routes" code={graphics.tier.toUpperCase()} />
          </GlassPlate>
        </section>

        {/* REFERENCE-INSPIRED 4-CARD INTERACTIVE MOTION REEL STRIP */}
        <HorizontalReelStrip />

        {/* FOUR DYNAMIC THEME SYSTEMS */}
        <ThemePreviewDock />

        {/* STICKY EDITORIAL STORYTELLING + SCROLL-CONTROLLED 3D FRUSTUM */}
        <StickyStorySection />

        {/* TYPOGRAPHY AS A SIGNATURE DESIGN SYSTEM */}
        <section aria-labelledby="typography-heading" className="space-y-8">
          <HairlineRule label="03 // TYPOGRAPHY ARCHITECTURE" code="5 VERIFIED FAMILIES" />

          <AsymmetricSplit
            ratio="5-7"
            left={
              <div className="space-y-5">
                <TechnicalLabel>MIXED EDITORIAL + TECHNICAL STACK</TechnicalLabel>
                <h2
                  id="typography-heading"
                  className="font-display text-3xl font-extrabold uppercase leading-tight text-ink sm:text-4xl"
                >
                  Contrast That Feels Like Cinema Titles.
                </h2>
                <p className="text-sm text-inkMuted">
                  Every screen pairs oversized <code className="font-mono text-accent">Syne</code>{' '}
                  display forms, italic <code className="font-mono text-accent">Instrument Serif</code>{' '}
                  tension, geometric <code className="font-mono text-accent">Space Grotesk</code>{' '}
                  titles, legible <code className="font-mono text-accent">Plus Jakarta Sans</code>{' '}
                  body copy, and <code className="font-mono text-accent">Space Mono</code> timecodes.
                </p>

                <GlassPlate variant="hairline" className="p-5">
                  <DisplayHeadline as="h3" outline className="text-4xl sm:text-5xl">
                    CREATE. LEARN. MASTER.
                  </DisplayHeadline>
                  <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-inkSubtle">
                    Hover the outlined display text above to preview interactive stroke-to-fill state.
                  </p>
                </GlassPlate>
              </div>
            }
            right={
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  {
                    role: 'DISPLAY / EXPERIMENTAL',
                    family: 'Syne (700–800)',
                    sample: 'CUT. GRADE. SHIP.',
                    fontClass: 'font-display font-extrabold text-2xl tracking-tight',
                  },
                  {
                    role: 'EDITORIAL CONTRAST',
                    family: 'Instrument Serif Italic',
                    sample: 'Motion as visual poetry.',
                    fontClass: 'font-editorial italic text-3xl',
                  },
                  {
                    role: 'HEADINGS & MODULES',
                    family: 'Space Grotesk (600–700)',
                    sample: 'After Effects Masterclass — Part 04',
                    fontClass: 'font-heading font-bold text-xl',
                  },
                  {
                    role: 'TIMECODE & TELEMETRY',
                    family: 'Space Mono (400–700)',
                    sample: '00:14:22:08 // 60FPS · 10-BIT',
                    fontClass: 'font-mono text-sm tracking-wider text-accent',
                  },
                ].map((spec) => (
                  <GlassPlate key={spec.role} className="flex flex-col justify-between p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-inkSubtle">
                        {spec.role}
                      </span>
                      <span className="font-mono text-[10px] text-accent">{spec.family}</span>
                    </div>
                    <p className={`mt-5 text-ink ${spec.fontClass}`}>{spec.sample}</p>
                  </GlassPlate>
                ))}
              </div>
            }
          />
        </section>

        {/* 8 SOFTWARE ECOSYSTEMS + INTERACTIVE 3D ORBITAL CONSTELLATION */}
        <section aria-labelledby="software-heading" className="space-y-8">
          <HairlineRule label="04 // CREATIVE SOFTWARE TRACKS" code="3D ORBITAL CONSTELLATION" />

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <TechnicalLabel>INDUSTRY TOOLKIT</TechnicalLabel>
              <h2
                id="software-heading"
                className="mt-2 font-display text-3xl font-extrabold uppercase text-ink sm:text-4xl"
              >
                Eight Creative Ecosystems.
              </h2>
            </div>
            <ActionButton to="/software" variant="outline" size="sm" showArrow>
              View Software Matrix
            </ActionButton>
          </div>

          <SoftwareOrbitalSculpture />

          <EditorialGrid>
            {SOFTWARE_TRACKS.map((track, idx) => (
              <SoftwareTrackTile
                key={track.slug}
                track={track}
                index={idx}
                featured={idx === 0 || idx === 1}
              />
            ))}
          </EditorialGrid>
        </section>

        {/* BUTTONS & 3D ASSET PIPELINE READINESS */}
        <section aria-labelledby="primitives-heading" className="space-y-8">
          <HairlineRule label="05 // INTERACTIVE PRIMITIVES & 3D BUDGET" code="LAZY CHUNK SPLIT" />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <GlassPlate className="p-6 lg:col-span-7">
              <h2
                id="primitives-heading"
                className="font-heading text-xl font-bold text-ink"
              >
                Magnetic CTAs, Button Shapes & Interaction States
              </h2>
              <p className="mt-1 text-sm text-inkMuted">
                Distinct pill, chamfered, and editorial geometries wrapped with desktop magnetic cursor attraction and real routes.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <MagneticWrapper>
                  <ActionButton to="/courses" variant="primary" shape="pill" showArrow>
                    Primary Magnetic Pill
                  </ActionButton>
                </MagneticWrapper>
                <ActionButton to="/challenges" variant="secondary" shape="chamfer" showArrow>
                  Secondary Chamfer
                </ActionButton>
                <ActionButton
                  to="/giveaways"
                  variant="glass"
                  shape="editorial"
                  icon={<Wand2 className="h-4 w-4 text-accent" aria-hidden="true" />}
                >
                  Glass Editorial
                </ActionButton>
                <ActionButton to="/community" variant="outline" shape="pill">
                  Outline Route
                </ActionButton>
                <ActionButton variant="danger" shape="editorial" onClick={handleSimulatedCheck}>
                  Destructive Guard
                </ActionButton>
                <ActionButton disabled>Disabled State</ActionButton>
              </div>
            </GlassPlate>

            <GlassPlate variant="chamfer" className="flex flex-col justify-between p-6 lg:col-span-5">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                  WEBGL & 3D PIPELINE STATUS
                </span>
                <h3 className="mt-2 font-heading text-xl font-bold text-ink">
                  Hardware-Calibrated Rendering
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-inkMuted">
                  <li className="flex items-center gap-2.5">
                    <Cpu className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>
                      Tier: <strong className="text-ink">{graphics.tier}</strong> ({graphics.reason})
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Film className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>
                      Texture Cap: <strong className="text-ink">{assetBudget.maxTextureDimension}px</strong> · Anisotropy {assetBudget.anisotropy}x
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Terminal className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>
                      3D Material: M={threeMaterial.metalness} / R={threeMaterial.roughness} / Rim={threeMaterial.rimLightColor}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <ActionButton
                  to="/student"
                  variant="glass"
                  size="sm"
                  icon={<Play className="h-3.5 w-3.5 text-accent" aria-hidden="true" />}
                >
                  Preview Student Portal
                </ActionButton>
                <ActionButton
                  to="/explore"
                  variant="outline"
                  size="sm"
                  icon={<Compass className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Browse Route Map
                </ActionButton>
              </div>
            </GlassPlate>
          </div>
        </section>
      </Container>
    </main>
  );
}
