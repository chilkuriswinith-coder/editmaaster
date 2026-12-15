import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Flame,
  Gift,
  Heart,
  Layers,
  Quote,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { BRAND, SOFTWARE_TRACKS } from '@2bhk/shared';
import {
  COURSES,
  CREATIVE_CHALLENGES,
  GIVEAWAY_DROPS,
  INSTRUCTORS,
  LATEST_ASSIGNMENTS,
  SAMPLE_DATA_NOTICE,
  STUDENT_SHOWCASE,
  TESTIMONIALS,
  type SkillLevel,
} from '../../data/catalog';
import {
  Container,
  EditorialGrid,
  HairlineRule,
  TimecodeBadge,
} from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { ActionButton } from '../../components/buttons/ActionButton';
import {
  GlassPlate,
  SoftwareTrackTile,
} from '../../components/cards/SurfacePlate';
import { CourseCard } from '../../components/courses/CourseCard';
import { MembershipTiersSection } from '../../components/home/MembershipTiersSection';
import { NewsletterSection } from '../../components/home/NewsletterSection';
import { ThemePreviewDock } from '../../components/themes/ThemePreviewDock';
import { StickyStorySection } from '../../components/editorial/StickyStorySection';
import {
  CountUpMetric,
  MagneticWrapper,
  SplitTextReveal,
} from '../../animations/MotionPrimitives';
import { HorizontalReelStrip } from '../../animations/HorizontalReelStrip';
import { detectGraphicsCapability } from '../../scenes/webglSupport';
import { HeroTimelineRig } from '../../scenes/hero/HeroTimelineRig';
import { SoftwareOrbitalSculpture } from '../../scenes/courses/SoftwareOrbitalSculpture';
import { useTheme } from '../../app/providers/ThemeProvider';

export function HomePage() {
  const { theme, prefersReducedMotion, homepageSections } = useTheme();
  const [courseFilter, setCourseFilter] = useState<'All' | SkillLevel>('All');
  const isSectionEnabled = (key: string) =>
    homepageSections.find((s) => s.key === key)?.enabled ?? true;

  const graphics = useMemo(
    () => detectGraphicsCapability(prefersReducedMotion),
    [prefersReducedMotion]
  );

  const visibleCourses = useMemo(() => {
    const base =
      courseFilter === 'All'
        ? COURSES.filter((c) => c.trending || c.featured)
        : COURSES.filter((c) => c.level === courseFilter);
    return base.slice(0, 4);
  }, [courseFilter]);

  return (
    <main className="pb-16 pt-8 sm:pt-12">
      <Container className="space-y-24">
        {/* 01 // ASYMMETRICAL 3D HERO STAGE */}
        <section aria-label="THE 2BHK VERSE 3D Hero" className="relative">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <TimecodeBadge label={`${BRAND.name} // ${BRAND.campaignTitle}`} pulse />
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-inkSubtle">
              <span>{BRAND.tagline}</span>
              <span className="text-accent">[{theme.code}]</span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="relative flex gap-5 lg:col-span-7">
              <div
                aria-hidden="true"
                className="writing-vertical hidden rotate-180 select-none items-center justify-between border-l py-2 pl-2 font-mono text-[10px] uppercase tracking-[0.35em] text-inkSubtle sm:flex"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span>{BRAND.name}</span>
                <span className="text-accent">{BRAND.tagline}</span>
              </div>

              <div className="space-y-6">
                <TechnicalLabel>
                  3D CREATIVE EDUCATION UNIVERSE · COHORT 2026
                </TechnicalLabel>

                <div className="space-y-1">
                  <p className="font-editorial text-[clamp(2.5rem,5.2vw,5rem)] font-normal italic leading-[0.98] text-inkMuted">
                    <SplitTextReveal text="New Year." immediate />
                  </p>
                  <h1
                    aria-label="New Skill."
                    className="font-display text-[clamp(3rem,6.6vw,6.2rem)] font-extrabold uppercase leading-[0.9] text-ink"
                    style={{ letterSpacing: 'var(--tracking-display)' }}
                  >
                    <SplitTextReveal text="New" immediate delay={0} />{' '}
                    <span className="text-accent">
                      <SplitTextReveal text="Skill." mode="chars" immediate delay={0.05} />
                    </span>
                  </h1>
                </div>

                <p className="max-w-2xl text-base text-inkMuted sm:text-lg">
                  Learn professional video editing, motion graphics, color grading, sound design,
                  and 3D pipelines inside an interactive creative ecosystem—complete with raw footage
                  briefs, monthly battles, giveaways, and AI study co-pilots.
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
                    to="/challenges"
                    variant="outline"
                    size="lg"
                    icon={<Trophy className="h-4 w-4 text-accent" aria-hidden="true" />}
                  >
                    Join Edit Battle
                  </ActionButton>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HeroTimelineRig />
            </div>
          </div>

          {/* Studio Metrics Ribbon */}
          <GlassPlate
            variant="hairline"
            className="mt-10 grid grid-cols-2 divide-y sm:grid-cols-4 sm:divide-y-0"
          >
            <CountUpMetric target={8} label="Software Tracks" code="PRO TOOLS" />
            <CountUpMetric target={24} suffix="K+" label="Active Editors" code="COMMUNITY" />
            <CountUpMetric target={120} suffix="+" label="Studio Lessons" code="4K STREAM" />
            <CountUpMetric target={4} label="Dynamic Themes" code={graphics.tier.toUpperCase()} />
          </GlassPlate>
        </section>

        {/* 02 // 4-CARD MOTION REEL SHOWCASE STRIP */}
        <HorizontalReelStrip />

        {/* 03 // TRENDING COURSES (ASYMMETRIC MAGAZINE + FILTER) */}
        <section aria-labelledby="trending-courses-heading" className="space-y-8">
          <HairlineRule label="03 // TRENDING COHORTS & TRACKS" code="SAMPLE CATALOG" />
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-inkSubtle">
            {SAMPLE_DATA_NOTICE}
          </p>

          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <TechnicalLabel>CURATED MASTERCLASSES</TechnicalLabel>
              <h2
                id="trending-courses-heading"
                className="mt-2 font-display text-3xl font-extrabold uppercase text-ink sm:text-4xl"
              >
                Trending Creative Courses.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setCourseFilter(lvl)}
                  aria-pressed={courseFilter === lvl}
                  className={`rounded-full px-4 py-1.5 font-mono text-xs transition-colors ${
                    courseFilter === lvl
                      ? 'bg-accent font-bold text-accentFg'
                      : 'text-inkMuted hover:bg-hoverSurface hover:text-ink'
                  }`}
                  style={{ border: '1px solid var(--border-subtle)' }}
                >
                  {lvl}
                </button>
              ))}
              <ActionButton to="/explore" variant="outline" size="sm" showArrow>
                View All Courses
              </ActionButton>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {visibleCourses[0] && (
              <div className="lg:col-span-12">
                <CourseCard course={visibleCourses[0]} featured />
              </div>
            )}
            {visibleCourses.slice(1).map((course) => (
              <div key={course.slug} className="lg:col-span-4">
                <CourseCard course={course} />
              </div>
            ))}
          </div>
        </section>

        {/* 04 // 3D SOFTWARE CONSTELLATION & 8 ECOSYSTEMS */}
        <section aria-labelledby="software-heading" className="space-y-8">
          <HairlineRule label="04 // CREATIVE SOFTWARE ECOSYSTEMS" code="3D ORBITAL RIG" />

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <TechnicalLabel>EIGHT INDUSTRY PLATFORMS</TechnicalLabel>
              <h2
                id="software-heading"
                className="mt-2 font-display text-3xl font-extrabold uppercase text-ink sm:text-4xl"
              >
                Pick Your Craft Weapon.
              </h2>
            </div>
            <ActionButton to="/software" variant="outline" size="sm" showArrow>
              Explore All 8 Software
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

        {/* 05 // STICKY STORYTELLING + SCROLL-CONTROLLED 3D FRUSTUM */}
        {isSectionEnabled('sticky_pipeline') && <StickyStorySection />}

        {/* 06 // POPULAR INSTRUCTORS (HORIZONTAL EDITORIAL STRIP) */}
        <section aria-labelledby="instructors-heading" className="space-y-8">
          <HairlineRule label="06 // STUDIO MENTORS" code="WORKING DIRECTORS" />

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <TechnicalLabel>LEARN FROM PRACTITIONERS</TechnicalLabel>
              <h2
                id="instructors-heading"
                className="mt-2 font-display text-3xl font-extrabold uppercase text-ink sm:text-4xl"
              >
                Popular Instructors.
              </h2>
            </div>
            <ActionButton to="/instructors" variant="outline" size="sm" showArrow>
              Meet All Mentors
            </ActionButton>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {INSTRUCTORS.map((inst) => (
              <Link
                key={inst.slug}
                to={`/instructors/${inst.slug}`}
                className="glass-panel group flex flex-col justify-between rounded-card p-6 transition-all hover:-translate-y-1 hover:border-accent"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="flex h-12 w-12 items-center justify-center rounded-2xl font-display text-base font-extrabold"
                      style={{
                        backgroundColor: `${inst.accentHex}22`,
                        color: inst.accentHex,
                        border: `1px solid ${inst.accentHex}55`,
                      }}
                    >
                      {inst.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-inkSubtle">
                      {inst.studioTag}
                    </span>
                  </div>

                  <h3 className="mt-4 font-heading text-lg font-bold text-ink group-hover:text-accent">
                    {inst.name}
                  </h3>
                  <p className="text-xs font-medium text-accent">{inst.role}</p>
                  <p className="mt-3 text-sm text-inkMuted line-clamp-3">{inst.bio}</p>
                </div>

                <div
                  className="mt-5 flex items-center justify-between pt-4 font-mono text-[11px] text-inkSubtle"
                  style={{ borderTop: '1px solid var(--border-subtle)' }}
                >
                  <span>{inst.studentsCount.toLocaleString()} Students</span>
                  <span className="text-ink">★ {inst.rating}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 07 // DUAL-PLANE SPLIT: ASSIGNMENTS & CHALLENGES + GIVEAWAY VAULT */}
        <section aria-labelledby="arena-heading" className="space-y-8">
          <HairlineRule label="07 // ASSIGNMENTS, CHALLENGES & GIVEAWAYS" code="ACTIVE DROPS" />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Plane: Practical Assignments */}
            <GlassPlate className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between">
                  <TechnicalLabel>PRACTICAL PRODUCTION BRIEFS</TechnicalLabel>
                  <ActionButton to="/assignments" variant="outline" size="sm" showArrow>
                    All Briefs
                  </ActionButton>
                </div>
                <h2
                  id="arena-heading"
                  className="mt-2 font-display text-2xl font-extrabold uppercase text-ink sm:text-3xl"
                >
                  Latest Assignments.
                </h2>

                <div className="mt-6 space-y-4">
                  {LATEST_ASSIGNMENTS.map((assign) => (
                    <Link
                      key={assign.id}
                      to="/assignments"
                      className="block rounded-xl p-4 transition-colors hover:bg-hoverSurface"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
                        <span className="text-accent">{assign.software}</span>
                        <span className="text-inkSubtle">
                          {assign.assetSize} · {assign.deadlineLabel}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-heading text-base font-bold text-ink">
                        {assign.title}
                      </h3>
                      <p className="mt-1 text-xs text-inkMuted">{assign.brief}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </GlassPlate>

            {/* Right Plane: Challenges + Giveaway Vault */}
            <div className="space-y-6 lg:col-span-6">
              <GlassPlate variant="chamfer" highlight className="p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    MONTHLY EDITING BATTLES
                  </span>
                  <ActionButton to="/challenges" variant="glass" size="sm" showArrow>
                    Enter Arena
                  </ActionButton>
                </div>

                <div className="mt-5 space-y-4">
                  {CREATIVE_CHALLENGES.map((chal) => (
                    <div
                      key={chal.id}
                      className="rounded-xl p-4"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] text-accent">
                        <span>{chal.category}</span>
                        <span>{chal.endsIn}</span>
                      </div>
                      <h3 className="mt-1 font-heading text-base font-bold text-ink">
                        {chal.title}
                      </h3>
                      <p className="mt-1 text-xs text-inkMuted">
                        Prize: <strong className="text-ink">{chal.prizePool}</strong> ·{' '}
                        {chal.submissionsCount} Entries
                      </p>
                    </div>
                  ))}
                </div>
              </GlassPlate>

              <GlassPlate className="p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                    <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                    CREATOR GIVEAWAY DROPS
                  </span>
                  <ActionButton to="/giveaways" variant="outline" size="sm" showArrow>
                    View Giveaways
                  </ActionButton>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {GIVEAWAY_DROPS.slice(0, 2).map((drop) => (
                    <Link
                      key={drop.id}
                      to="/giveaways"
                      className="rounded-xl p-4 transition-colors hover:bg-hoverSurface"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <span className="font-mono text-[10px] uppercase text-accent">
                        {drop.category} · {drop.status}
                      </span>
                      <h3 className="mt-1 font-heading text-sm font-bold text-ink">
                        {drop.title}
                      </h3>
                      <p className="mt-2 font-mono text-[10px] text-inkSubtle">
                        {drop.entriesCount.toLocaleString()} Entries · {drop.endsAtLabel}
                      </p>
                    </Link>
                  ))}
                </div>
              </GlassPlate>
            </div>
          </div>
        </section>

        {/* 08 // STUDENT WORK SHOWCASE + TESTIMONIALS */}
        <section aria-labelledby="showcase-heading" className="space-y-8">
          <HairlineRule label="08 // STUDENT WORK & RESULTS" code="VERIFIED CREATORS" />

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <TechnicalLabel>MADE BY LEARNERS</TechnicalLabel>
              <h2
                id="showcase-heading"
                className="mt-2 font-display text-3xl font-extrabold uppercase text-ink sm:text-4xl"
              >
                Student Work Showcase.
              </h2>
            </div>
            <ActionButton to="/community" variant="outline" size="sm" showArrow>
              Explore Showcase Gallery
            </ActionButton>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {STUDENT_SHOWCASE.map((item) => (
              <Link
                key={item.id}
                to="/community"
                className="glass-panel group flex flex-col justify-between rounded-card p-5 transition-transform hover:-translate-y-1"
              >
                <div>
                  <div
                    className="flex h-36 items-end justify-between rounded-xl p-3.5"
                    style={{
                      background: `radial-gradient(circle at top right, ${item.accentHex}33, var(--bg-canvas))`,
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <span
                      className="rounded-md px-2 py-0.5 font-mono text-[10px] font-bold"
                      style={{ backgroundColor: item.accentHex, color: '#050508' }}
                    >
                      {item.software}
                    </span>
                    <span className="font-mono text-[10px] text-ink">{item.duration}</span>
                  </div>

                  <h3 className="mt-4 font-heading text-base font-bold text-ink group-hover:text-accent">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-inkMuted">
                    {item.creator} <span className="text-inkSubtle">{item.handle}</span>
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between font-mono text-xs text-inkSubtle">
                  <span className="inline-flex items-center gap-1 text-ink">
                    <Heart className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    {item.likes}
                  </span>
                  <span className="inline-flex items-center gap-1 text-accent">
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    FEATURED
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Editorial Testimonials */}
          <div className="grid grid-cols-1 gap-5 pt-4 lg:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <GlassPlate key={t.author} variant="hairline" className="flex flex-col justify-between p-6">
                <div>
                  <Quote className="h-5 w-5 text-accent" aria-hidden="true" />
                  <p className="mt-3 font-editorial text-xl italic leading-relaxed text-ink">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-5 font-mono text-xs">
                  <span className="block font-bold text-ink">{t.author}</span>
                  <span className="text-inkSubtle">{t.role}</span>
                </div>
              </GlassPlate>
            ))}
          </div>
        </section>

        {/* 09 // MEMBERSHIP TIERS */}
        {isSectionEnabled('membership_tiers') && <MembershipTiersSection />}

        {/* 10 // NEWSLETTER DISPATCH */}
        <NewsletterSection />

        {/* 11 // LIVE THEME TOKEN ENGINE PREVIEW */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-inkSubtle">
            <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>INTERACTIVE THEME PREVIEW // SITE DEFAULTS CONTROLLED VIA OWNER STUDIO</span>
          </div>
          <ThemePreviewDock />
        </div>
      </Container>
    </main>
  );
}
