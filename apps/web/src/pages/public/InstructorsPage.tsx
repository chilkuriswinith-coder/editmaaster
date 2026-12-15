import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Award, Users } from 'lucide-react';
import { COURSES, INSTRUCTORS, SAMPLE_DATA_NOTICE } from '../../data/catalog';
import { Container, HairlineRule, TimecodeBadge } from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { CourseCard } from '../../components/courses/CourseCard';
import { ActionButton } from '../../components/buttons/ActionButton';

export function InstructorsPage() {
  const { slug } = useParams();
  const focused = slug ? INSTRUCTORS.find((i) => i.slug === slug) : undefined;

  if (focused) {
    const courses = COURSES.filter((c) => c.instructorSlug === focused.slug);
    return (
      <main className="py-12">
        <Container className="space-y-10">
          <ActionButton
            to="/instructors"
            variant="outline"
            size="sm"
            icon={<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            All Instructors
          </ActionButton>

          <GlassPlate variant="chamfer" highlight className="p-8 sm:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-3">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                  {focused.studioTag}
                </span>
                <h1 className="font-display text-4xl font-extrabold uppercase text-ink sm:text-5xl">
                  {focused.name}
                </h1>
                <p className="font-heading text-lg font-medium text-accent">{focused.role}</p>
                <p className="max-w-2xl text-sm text-inkMuted sm:text-base">{focused.bio}</p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {focused.specialties.map((s) => (
                    <span
                      key={s}
                      className="rounded-full px-3 py-1 font-mono text-xs text-ink"
                      style={{ border: '1px solid var(--border-subtle)' }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2 font-mono text-xs text-inkMuted">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>{focused.studentsCount.toLocaleString()} Learners Mentored</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>★ {focused.rating} Average Instructor Rating</span>
                </div>
              </div>
            </div>
          </GlassPlate>

          <HairlineRule label={`COURSES BY ${focused.name.toUpperCase()}`} code={`${courses.length} TRACKS`} />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {courses.map((course) => (
              <CourseCard key={course.slug} course={course} />
            ))}
          </div>
        </Container>
      </main>
    );
  }

  return (
    <main className="py-12">
      <Container className="space-y-10">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <TimecodeBadge label="FACULTY // INSTRUCTORS" />
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-inkSubtle">
              {SAMPLE_DATA_NOTICE}
            </span>
          </div>
          <TechnicalLabel>PRACTITIONERS & STUDIO LEADS</TechnicalLabel>
          <h1 className="font-display text-4xl font-extrabold uppercase text-ink sm:text-5xl">
            Meet Your Instructors.
          </h1>
          <p className="max-w-2xl text-base text-inkMuted">
            Every instructor inside THE 2BHK VERSE actively works on commercial films, motion packages, color suites, and 3D campaigns.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {INSTRUCTORS.map((inst) => (
            <Link key={inst.slug} to={`/instructors/${inst.slug}`} className="group block">
              <GlassPlate className="flex h-full flex-col justify-between p-6 transition-colors hover:border-accent sm:p-8">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                      {inst.studioTag}
                    </span>
                    <span className="font-mono text-xs text-ink">★ {inst.rating}</span>
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-extrabold text-ink group-hover:text-accent">
                    {inst.name}
                  </h2>
                  <p className="text-sm font-medium text-accent">{inst.role}</p>
                  <p className="mt-3 text-sm text-inkMuted">{inst.bio}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {inst.specialties.map((spec) => (
                      <span
                        key={spec}
                        className="rounded-full px-3 py-1 font-mono text-[10px] text-inkMuted"
                        style={{ border: '1px solid var(--border-subtle)' }}
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  className="mt-6 flex items-center justify-between pt-4 font-mono text-xs text-inkSubtle"
                  style={{ borderTop: '1px solid var(--border-subtle)' }}
                >
                  <span>{inst.coursesCount} Courses</span>
                  <span className="text-accent">View Profile & Courses →</span>
                </div>
              </GlassPlate>
            </Link>
          ))}
        </div>
      </Container>
    </main>
  );
}
