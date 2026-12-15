import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Compass } from 'lucide-react';
import {
  COURSES,
  SAMPLE_DATA_NOTICE,
  SOFTWARE_EXTENDED,
  type SkillLevel,
} from '../../data/catalog';
import { Container, HairlineRule, TimecodeBadge } from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { CourseCard } from '../../components/courses/CourseCard';
import { ActionButton } from '../../components/buttons/ActionButton';

export function SoftwareDetailPage() {
  const { slug } = useParams();
  const [selectedLevel, setSelectedLevel] = useState<'All' | SkillLevel>('All');
  const [search, setSearch] = useState('');

  const software = SOFTWARE_EXTENDED.find((item) => item.slug === slug);
  if (!software) {
    return <Navigate to="/software" replace />;
  }

  const directCourses = useMemo(
    () => COURSES.filter((c) => c.softwareSlug === software.slug),
    [software.slug]
  );

  const relatedSoftware = useMemo(
    () => SOFTWARE_EXTENDED.filter((s) => software.relatedSlugs.includes(s.slug)),
    [software.relatedSlugs]
  );

  const relatedCourses = useMemo(
    () =>
      COURSES.filter(
        (c) =>
          c.softwareSlug !== software.slug &&
          software.relatedSlugs.includes(c.softwareSlug)
      ).slice(0, 3),
    [software.relatedSlugs, software.slug]
  );

  const visibleCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return directCourses.filter((c) => {
      if (selectedLevel !== 'All' && c.level !== selectedLevel) return false;
      if (q && !c.title.toLowerCase().includes(q) && !c.subtitle.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [directCourses, search, selectedLevel]);

  return (
    <main className="py-12">
      <Container className="space-y-14">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ActionButton
            to="/software"
            variant="outline"
            size="sm"
            icon={<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            All Software Categories
          </ActionButton>
          <TimecodeBadge label={`TRACK // ${software.shortCode} · ${software.discipline}`} />
        </div>

        {/* Software Intro & Visual Emblem Plate */}
        <GlassPlate variant="chamfer" highlight className="p-7 sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <TechnicalLabel>{software.discipline}</TechnicalLabel>
              <h1 className="font-display text-4xl font-extrabold uppercase text-ink sm:text-5xl">
                {software.name}
              </h1>
              <p className="text-base text-inkMuted">{software.intro}</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-inkSubtle">
                {SAMPLE_DATA_NOTICE}
              </p>
            </div>

            {/* Recommended Learning Path */}
            <div
              className="space-y-3 rounded-xl p-5 lg:col-span-5"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Recommended Learning Path</span>
              </div>
              {software.learningPath.map((step) => (
                <div key={step.level} className="flex items-start gap-2.5 text-sm">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: software.accentHex }}
                    aria-hidden="true"
                  />
                  <div>
                    <span className="font-mono text-xs font-bold text-ink">{step.level}: </span>
                    <span className="text-inkMuted">{step.milestone}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </GlassPlate>

        {/* Level Filter & Search */}
        <section aria-labelledby="sw-courses-heading" className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <h2
              id="sw-courses-heading"
              className="font-display text-2xl font-extrabold uppercase text-ink sm:text-3xl"
            >
              {software.name} Courses
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter courses..."
                aria-label={`Search ${software.name} courses`}
                className="rounded-full px-4 py-1.5 text-xs text-ink placeholder:text-inkSubtle focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedLevel(lvl)}
                  aria-pressed={selectedLevel === lvl}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
                    selectedLevel === lvl
                      ? 'bg-accent font-bold text-accentFg'
                      : 'text-inkMuted hover:bg-hoverSurface'
                  }`}
                  style={{ border: '1px solid var(--border-subtle)' }}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {visibleCourses.length === 0 ? (
            <GlassPlate className="p-8 text-center">
              <p className="font-heading text-base font-bold text-ink">
                No {selectedLevel !== 'All' ? selectedLevel : ''} courses match your search inside {software.name} yet.
              </p>
              <div className="mt-4">
                <ActionButton
                  size="sm"
                  onClick={() => {
                    setSelectedLevel('All');
                    setSearch('');
                  }}
                >
                  Show All {software.name} Courses
                </ActionButton>
              </div>
            </GlassPlate>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {visibleCourses.map((course) => (
                <CourseCard key={course.slug} course={course} />
              ))}
            </div>
          )}
        </section>

        {/* Related Courses & Companion Tools */}
        <section className="space-y-6">
          <HairlineRule label="COMPANION WORKFLOW COURSES" code="CROSS-TOOL MASTERY" />
          <div className="flex flex-wrap gap-2">
            {relatedSoftware.map((rel) => (
              <Link
                key={rel.slug}
                to={`/software/${rel.slug}`}
                className="rounded-full px-4 py-1.5 font-mono text-xs text-inkMuted transition-colors hover:border-accent hover:text-ink"
                style={{ border: '1px solid var(--border-subtle)' }}
              >
                {rel.shortCode} · {rel.name}
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {relatedCourses.map((course) => (
              <CourseCard key={course.slug} course={course} />
            ))}
          </div>
        </section>
      </Container>
    </main>
  );
}
