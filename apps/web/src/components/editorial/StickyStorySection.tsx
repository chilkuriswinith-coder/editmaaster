import { Cpu, Layers, Sparkles } from 'lucide-react';
import {
  FloatItem,
  ScrollParallaxPlate,
  SplitTextReveal,
} from '../../animations/MotionPrimitives';
import { GlassPlate } from '../cards/SurfacePlate';
import { TechnicalLabel } from '../typography/EditorialTypography';
import { ActionButton } from '../buttons/ActionButton';
import { ScrollPrismStage } from '../../scenes/backgrounds/ScrollPrismStage';

const CHAPTERS = [
  {
    index: '01',
    code: 'CRAFT // STRUCTURE',
    title: 'Modular Cinema Workflows',
    description:
      'Every course breaks down into modules, frame-accurate lessons, downloadable project files, and timestamped instructor breakdowns.',
    badge: 'TIMELINE ACCURATE',
    signature: 'orbital' as const,
    icon: Layers,
  },
  {
    index: '02',
    code: 'PRACTICE // DELIVERABLES',
    title: 'Real Raw Footage Briefs',
    description:
      'Download camera-original RAW/LOG clips, follow commercial rubrics, submit cuts for mentor marks, and iterate through real revision cycles.',
    badge: 'STUDIO RUBRIC',
    signature: 'pendulum' as const,
    icon: Sparkles,
  },
  {
    index: '03',
    code: 'INTELLIGENCE // ROADMAP',
    title: 'Authorized AI Co-Pilot',
    description:
      'Ask lesson-cited questions, generate adaptive quizzes from your active modules, and map your next software mastery milestone.',
    badge: 'LESSON CITED',
    signature: 'breath' as const,
    icon: Cpu,
  },
] as const;

export function StickyStorySection() {
  return (
    <section
      aria-labelledby="sticky-story-heading"
      className="relative grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start"
    >
      {/* Left Sticky Editorial Anchor */}
      <div className="space-y-6 lg:sticky lg:top-28 lg:col-span-5">
        <TechnicalLabel>02 // CHOREOGRAPHED WORKFLOW ARCHITECTURE</TechnicalLabel>
        <h2
          id="sticky-story-heading"
          className="font-display text-3xl font-extrabold uppercase leading-[0.96] text-ink sm:text-5xl"
          style={{ letterSpacing: 'var(--tracking-display)' }}
        >
          <SplitTextReveal text="Built Like A Real" />
          <span className="mt-1 block font-editorial text-4xl font-normal italic text-accent sm:text-5xl">
            Post-Production Pipeline.
          </span>
        </h2>
        <p className="max-w-md text-sm text-inkMuted sm:text-base">
          Instead of flat video lists, THE 2BHK VERSE layers sticky editorial narrative,
          scroll-scrubbed parallax, and distinct floating telemetry states.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <ActionButton to="/courses" showArrow>
            Inspect Course Structure
          </ActionButton>
          <ActionButton to="/assignments" variant="outline">
            Preview Assignments
          </ActionButton>
        </div>

        <ScrollPrismStage />
      </div>

      {/* Right Scroll-Depth Editorial Plates */}
      <div className="space-y-6 lg:col-span-7">
        {CHAPTERS.map((chapter, idx) => {
          const Icon = chapter.icon;
          return (
            <ScrollParallaxPlate key={chapter.index} depth={idx % 2 === 0 ? 8 : 14}>
              <GlassPlate
                variant={idx === 1 ? 'chamfer' : 'rounded'}
                highlight={idx === 0}
                className="p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
                    {chapter.code}
                  </span>
                  <FloatItem signature={chapter.signature} delay={idx * 0.25}>
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-strong)',
                      }}
                    >
                      <Icon className="h-3 w-3 text-accent" aria-hidden="true" />
                      {chapter.badge}
                    </span>
                  </FloatItem>
                </div>

                <div className="mt-6 flex items-baseline gap-4">
                  <span
                    className="font-display text-4xl font-extrabold text-accent sm:text-5xl"
                    style={{ letterSpacing: 'var(--tracking-display)' }}
                  >
                    {chapter.index}
                  </span>
                  <div>
                    <h3 className="font-heading text-xl font-bold text-ink sm:text-2xl">
                      {chapter.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-inkMuted">
                      {chapter.description}
                    </p>
                  </div>
                </div>
              </GlassPlate>
            </ScrollParallaxPlate>
          );
        })}
      </div>
    </section>
  );
}
