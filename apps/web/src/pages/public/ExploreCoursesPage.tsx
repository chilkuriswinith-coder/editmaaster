import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { SOFTWARE_TRACKS } from '@2bhk/shared';
import { COURSES, SAMPLE_DATA_NOTICE, type SkillLevel } from '../../data/catalog';
import { Container, HairlineRule, TimecodeBadge } from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { CourseCard } from '../../components/courses/CourseCard';
import { ActionButton } from '../../components/buttons/ActionButton';

type SortOption = 'trending' | 'rating' | 'enrollments' | 'price_asc';

export function ExploreCoursesPage() {
  const [query, setQuery] = useState('');
  const [softwareSlug, setSoftwareSlug] = useState<string>('all');
  const [level, setLevel] = useState<'All' | SkillLevel>('All');
  const [sortBy, setSortBy] = useState<SortOption>('trending');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = COURSES.filter((course) => {
      if (softwareSlug !== 'all' && course.softwareSlug !== softwareSlug) return false;
      if (level !== 'All' && course.level !== level) return false;
      if (
        q &&
        !course.title.toLowerCase().includes(q) &&
        !course.subtitle.toLowerCase().includes(q) &&
        !course.softwareName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'enrollments') return b.enrollmentsCount - a.enrollmentsCount;
      if (sortBy === 'price_asc') return a.priceInr - b.priceInr;
      return Number(Boolean(b.trending)) - Number(Boolean(a.trending));
    });
  }, [level, query, softwareSlug, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setSoftwareSlug('all');
    setLevel('All');
    setSortBy('trending');
  };

  return (
    <main className="py-12">
      <Container className="space-y-10">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <TimecodeBadge label="CATALOG // EXPLORE COURSES" />
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-inkSubtle">
              {SAMPLE_DATA_NOTICE}
            </span>
          </div>

          <TechnicalLabel>STRUCTURED CREATIVE CURRICULUM</TechnicalLabel>
          <h1 className="font-display text-4xl font-extrabold uppercase text-ink sm:text-5xl">
            Explore Courses.
          </h1>
          <p className="max-w-2xl text-base text-inkMuted">
            Filter by creative software, skill level, or topic across all eight post-production and design ecosystems.
          </p>
        </div>

        {/* Search & Filter Control Panel */}
        <div className="glass-panel space-y-5 rounded-card p-5 sm:p-6">
          <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
            <div className="relative lg:col-span-6">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-accent"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search courses"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Premiere, After Effects, color grading, Blender..."
                className="w-full rounded-full py-3 pl-11 pr-4 text-sm text-ink placeholder:text-inkSubtle focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:col-span-4">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  aria-pressed={level === lvl}
                  className={`rounded-full px-3.5 py-2 font-mono text-xs transition-colors ${
                    level === lvl
                      ? 'bg-accent font-bold text-accentFg'
                      : 'text-inkMuted hover:bg-hoverSurface hover:text-ink'
                  }`}
                  style={{ border: '1px solid var(--border-subtle)' }}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 lg:col-span-2">
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <select
                aria-label="Sort courses"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full rounded-full px-3 py-2 font-mono text-xs text-ink focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <option value="trending">Sort: Trending</option>
                <option value="rating">Sort: Highest Rated</option>
                <option value="enrollments">Sort: Most Enrolled</option>
                <option value="price_asc">Sort: Price Low-High</option>
              </select>
            </div>
          </div>

          {/* Software Filter Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSoftwareSlug('all')}
              aria-pressed={softwareSlug === 'all'}
              className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
                softwareSlug === 'all'
                  ? 'bg-accent font-bold text-accentFg'
                  : 'text-inkMuted hover:bg-hoverSurface'
              }`}
              style={{ border: '1px solid var(--border-subtle)' }}
            >
              All Software
            </button>
            {SOFTWARE_TRACKS.map((sw) => (
              <button
                key={sw.slug}
                type="button"
                onClick={() => setSoftwareSlug(sw.slug)}
                aria-pressed={softwareSlug === sw.slug}
                className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
                  softwareSlug === sw.slug
                    ? 'bg-accent font-bold text-accentFg'
                    : 'text-inkMuted hover:bg-hoverSurface'
                }`}
                style={{ border: '1px solid var(--border-subtle)' }}
              >
                {sw.shortCode} · {sw.name.replace('Adobe ', '')}
              </button>
            ))}
          </div>
        </div>

        <HairlineRule
          label={`SHOWING ${filtered.length} COURSE${filtered.length === 1 ? '' : 'S'}`}
          code={level.toUpperCase()}
        />

        {filtered.length === 0 ? (
          <div className="glass-panel rounded-card p-12 text-center">
            <p className="font-heading text-xl font-bold text-ink">
              No courses match your active filter combination.
            </p>
            <p className="mt-2 text-sm text-inkMuted">
              Reset filters to inspect all beginner, intermediate, and advanced studio cohorts.
            </p>
            <div className="mt-6">
              <ActionButton
                onClick={resetFilters}
                variant="primary"
                icon={<X className="h-4 w-4" aria-hidden="true" />}
              >
                Clear All Filters
              </ActionButton>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((course) => (
              <CourseCard key={course.slug} course={course} />
            ))}
          </div>
        )}
      </Container>
    </main>
  );
}
