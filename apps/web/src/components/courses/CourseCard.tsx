import { Link } from 'react-router-dom';
import { ArrowUpRight, Star, Users } from 'lucide-react';
import { INSTRUCTORS, type CourseItem } from '../../data/catalog';
import { SOFTWARE_TRACKS } from '@2bhk/shared';
import { TiltPlate } from '../../animations/MotionPrimitives';
import { CourseVisualThumbnail } from './CourseVisualThumbnail';

interface CourseCardProps {
  course: CourseItem;
  featured?: boolean;
}

export function CourseCard({ course, featured = false }: CourseCardProps) {
  const instructor = INSTRUCTORS.find((i) => i.slug === course.instructorSlug);
  const software = SOFTWARE_TRACKS.find((s) => s.slug === course.softwareSlug);

  return (
    <TiltPlate className="h-full rounded-card">
      <Link
        to={`/courses/${course.slug}`}
        className={`glass-panel group flex h-full flex-col justify-between overflow-hidden p-5 transition-colors hover:border-accent ${
          featured ? 'chamfer-card md:flex-row md:gap-6 md:p-6' : 'rounded-card'
        }`}
      >
        <div className={featured ? 'md:w-1/2' : 'w-full'}>
          <CourseVisualThumbnail
            pattern={course.coverPattern}
            accentHex={course.accentHex}
            softwareCode={software?.shortCode ?? '2B'}
            duration={course.duration}
            className={featured ? 'h-56 md:h-full' : 'h-44'}
          />
        </div>

        <div className={`flex flex-1 flex-col justify-between ${featured ? 'mt-4 md:mt-0' : 'mt-4'}`}>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                {course.softwareName}
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-inkMuted"
                style={{ border: '1px solid var(--border-subtle)' }}
              >
                {course.level}
              </span>
            </div>

            <h3
              className={`mt-2.5 font-heading font-bold leading-snug text-ink group-hover:text-accent ${
                featured ? 'text-xl sm:text-2xl' : 'text-lg'
              }`}
            >
              {course.title}
            </h3>

            <p className="mt-2 line-clamp-2 text-sm text-inkMuted">{course.subtitle}</p>
          </div>

          <div
            className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4"
            style={{ borderTop: '1px solid var(--border-subtle)' }}
          >
            <div className="space-y-0.5">
              <span className="block text-xs font-medium text-ink">
                {instructor?.name ?? 'Studio Lead'}
              </span>
              <div className="flex items-center gap-3 font-mono text-[11px] text-inkSubtle">
                <span className="inline-flex items-center gap-1 text-ink">
                  <Star className="h-3 w-3 fill-accent text-accent" aria-hidden="true" />
                  {course.rating.toFixed(1)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3 w-3" aria-hidden="true" />
                  {course.enrollmentsCount.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-right">
                <span className="block font-mono text-[10px] text-inkSubtle line-through">
                  ₹{course.anchorPriceInr.toLocaleString()}
                </span>
                <span className="font-display text-base font-extrabold text-ink">
                  ₹{course.priceInr.toLocaleString()}
                </span>
              </div>
              <ArrowUpRight
                className="h-4 w-4 text-inkSubtle transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </Link>
    </TiltPlate>
  );
}
