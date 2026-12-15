import { useState, type FormEvent } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  FileCode2,
  Globe,
  PlayCircle,
  Radio,
  Star,
} from 'lucide-react';
import {
  COURSES,
  INSTRUCTORS,
  SAMPLE_DATA_NOTICE,
  type CourseReviewStub,
} from '../../data/catalog';
import { Container, HairlineRule, TimecodeBadge } from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { CourseVisualThumbnail } from '../../components/courses/CourseVisualThumbnail';
import { ActionButton } from '../../components/buttons/ActionButton';
import { SOFTWARE_TRACKS } from '@2bhk/shared';

export function CourseDetailsPage() {
  const { slug } = useParams();
  const course = COURSES.find((c) => c.slug === slug);

  const [openModuleId, setOpenModuleId] = useState<string | null>(
    course?.curriculum[0]?.id ?? null
  );
  const [reviews, setReviews] = useState<CourseReviewStub[]>(course?.reviews ?? []);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewBody, setReviewBody] = useState('');
  const [reviewNotice, setReviewNotice] = useState('');

  if (!course) {
    return <Navigate to="/explore" replace />;
  }

  const instructor = INSTRUCTORS.find((i) => i.slug === course.instructorSlug);
  const software = SOFTWARE_TRACKS.find((s) => s.slug === course.softwareSlug);

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = reviewBody.trim();
    if (trimmed.length < 8) {
      setReviewNotice('Please write at least 8 characters for your review.');
      return;
    }
    const created: CourseReviewStub = {
      id: `local-${Date.now()}`,
      author: 'Guest Creator (Preview)',
      handle: '@preview.member',
      rating: reviewRating,
      date: '2026-12-13',
      body: trimmed,
    };
    setReviews((prev) => [created, ...prev]);
    setReviewBody('');
    setReviewNotice('Preview review added locally (persisted via backend in Phase 9).');
  };

  return (
    <main className="py-12">
      <Container className="space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ActionButton
            to="/explore"
            variant="outline"
            size="sm"
            icon={<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Back to Explore
          </ActionButton>
          <TimecodeBadge label={`${course.softwareName} // ${course.level}`} />
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* LEFT MAIN EDITORIAL COLUMN */}
          <div className="space-y-10 lg:col-span-8">
            <div className="space-y-4">
              <TechnicalLabel>{course.softwareName} · COHORT COURSE</TechnicalLabel>
              <h1 className="font-display text-3xl font-extrabold uppercase leading-tight text-ink sm:text-5xl">
                {course.title}
              </h1>
              <p className="text-base text-inkMuted sm:text-lg">{course.subtitle}</p>

              <div className="flex flex-wrap items-center gap-4 pt-2 font-mono text-xs text-inkMuted">
                <span>
                  Created by{' '}
                  <Link
                    to={`/instructors/${instructor?.slug ?? ''}`}
                    className="font-bold text-accent hover:underline"
                  >
                    {instructor?.name ?? 'Studio Lead'}
                  </Link>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  {course.language}
                </span>
                <span>★ {course.rating.toFixed(1)} ({course.reviewsCount} reviews)</span>
                <span>{course.enrollmentsCount.toLocaleString()} Enrolled</span>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-inkSubtle">
                {SAMPLE_DATA_NOTICE}
              </p>
            </div>

            {/* About & Deliverables Pills (Reference-inspired) */}
            <GlassPlate className="space-y-5 p-6 sm:p-8">
              <h2 className="font-heading text-xl font-bold text-ink">
                What you&apos;ll master in this cohort
              </h2>
              <div className="flex flex-wrap gap-2.5">
                {course.deliverables.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs text-ink"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    {item}
                  </span>
                ))}
              </div>
            </GlassPlate>

            {/* Curriculum Accordion */}
            <section aria-labelledby="curriculum-heading" className="space-y-4">
              <HairlineRule label="COURSE SYLLABUS" code={`${course.modulesCount} MODULES · ${course.lessonsCount} LESSONS`} />
              <h2 id="curriculum-heading" className="font-heading text-2xl font-bold text-ink">
                Structured Curriculum
              </h2>

              {course.curriculum.length === 0 ? (
                <GlassPlate className="p-6 text-sm text-inkMuted">
                  Full module breakdown ({course.modulesCount} modules / {course.lessonsCount} lessons) unlocks inside the LMS Course Player in Phase 5.
                </GlassPlate>
              ) : (
                <div className="space-y-3">
                  {course.curriculum.map((mod) => {
                    const isOpen = openModuleId === mod.id;
                    return (
                      <GlassPlate key={mod.id} className="overflow-hidden">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenModuleId(isOpen ? null : mod.id)}
                          className="flex w-full items-center justify-between gap-4 p-5 text-left hover:bg-hoverSurface"
                        >
                          <div>
                            <h3 className="font-heading text-base font-bold text-ink">
                              {mod.title}
                            </h3>
                            <span className="font-mono text-[11px] text-inkSubtle">
                              {mod.lessons.length} Lessons · {mod.duration}
                            </span>
                          </div>
                          <ChevronDown
                            className={`h-4 w-4 text-accent transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>

                        {isOpen && (
                          <div
                            className="space-y-2 px-5 pb-5 pt-2"
                            style={{ borderTop: '1px solid var(--border-subtle)' }}
                          >
                            {mod.lessons.map((lesson) => (
                              <div
                                key={lesson.id}
                                className="flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm"
                                style={{ backgroundColor: 'var(--bg-canvas)' }}
                              >
                                <div className="flex items-center gap-3">
                                  {lesson.type === 'assignment' ? (
                                    <FileCode2 className="h-4 w-4 text-accent" aria-hidden="true" />
                                  ) : lesson.type === 'live' ? (
                                    <Radio className="h-4 w-4 text-accent" aria-hidden="true" />
                                  ) : (
                                    <PlayCircle className="h-4 w-4 text-accent" aria-hidden="true" />
                                  )}
                                  <span className="text-ink">{lesson.title}</span>
                                  {lesson.freePreview && (
                                    <span className="rounded-full bg-accent px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-accentFg">
                                      Preview
                                    </span>
                                  )}
                                </div>
                                <span className="font-mono text-xs text-inkSubtle">
                                  {lesson.duration}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </GlassPlate>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Reviews Histogram & Interactive Composer (Reference-inspired) */}
            <section aria-labelledby="reviews-heading" className="space-y-6">
              <HairlineRule label="STUDENT REVIEWS" code={`${reviews.length} FEATURED`} />

              <GlassPlate className="space-y-6 p-6 sm:p-8">
                <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
                  <div className="text-center sm:col-span-4">
                    <span className="font-display text-5xl font-extrabold text-ink">
                      {course.rating.toFixed(1)}
                    </span>
                    <div className="mt-2 flex justify-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-4 w-4 fill-accent text-accent"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="mt-2 font-mono text-[11px] text-inkSubtle">
                      {course.reviewsCount} Verified Ratings
                    </p>
                  </div>

                  <div className="space-y-2 sm:col-span-8">
                    {[
                      { star: 5, pct: 86 },
                      { star: 4, pct: 11 },
                      { star: 3, pct: 2 },
                      { star: 2, pct: 1 },
                      { star: 1, pct: 0 },
                    ].map((row) => (
                      <div key={row.star} className="flex items-center gap-3 text-xs font-mono">
                        <span className="w-8 text-inkMuted">{row.star}★</span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-canvas">
                          <div
                            className="h-full rounded-full bg-accent"
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                        <span className="w-9 text-right text-inkSubtle">{row.pct}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Review Composer */}
                <form
                  onSubmit={handleReviewSubmit}
                  className="space-y-3 pt-4"
                  style={{ borderTop: '1px solid var(--border-subtle)' }}
                >
                  <div className="flex items-center justify-between">
                    <label htmlFor="course-review-input" className="font-heading text-sm font-bold text-ink">
                      Add a Course Review
                    </label>
                    <div className="flex items-center gap-1" role="group" aria-label="Select rating">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          aria-label={`Rate ${star} stars`}
                          className="p-0.5"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              star <= reviewRating
                                ? 'fill-accent text-accent'
                                : 'text-inkSubtle'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                      id="course-review-input"
                      type="text"
                      value={reviewBody}
                      onChange={(e) => setReviewBody(e.target.value)}
                      placeholder="Share your experience with the lessons and project briefs..."
                      className="flex-1 rounded-full px-4 py-2.5 text-sm text-ink placeholder:text-inkSubtle focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                    <ActionButton type="submit" size="sm">
                      Post Review
                    </ActionButton>
                  </div>
                  {reviewNotice && (
                    <p role="status" className="font-mono text-xs text-accent">
                      {reviewNotice}
                    </p>
                  )}
                </form>

                {/* Review List */}
                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl p-4"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span className="font-bold text-ink">
                          {rev.author}{' '}
                          <span className="font-normal text-inkSubtle">{rev.handle}</span>
                        </span>
                        <span className="text-accent">{'★'.repeat(rev.rating)}</span>
                      </div>
                      <p className="mt-2 text-sm text-inkMuted">{rev.body}</p>
                    </div>
                  ))}
                </div>
              </GlassPlate>
            </section>
          </div>

          {/* RIGHT STICKY ENROLLMENT PLATE */}
          <aside className="lg:sticky lg:top-28 lg:col-span-4">
            <GlassPlate variant="chamfer" highlight className="space-y-5 p-6">
              <CourseVisualThumbnail
                pattern={course.coverPattern}
                accentHex={course.accentHex}
                softwareCode={software?.shortCode ?? '2B'}
                duration={course.duration}
                className="h-48"
              />

              <div>
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-3xl font-extrabold text-ink">
                    ₹{course.priceInr.toLocaleString()}
                  </span>
                  <span className="font-mono text-sm text-inkSubtle line-through">
                    ₹{course.anchorPriceInr.toLocaleString()}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-accent">
                  Includes raw footage packs, updates & AI Study Co-Pilot
                </p>
              </div>

              <div className="space-y-2.5">
                <ActionButton to={`/learn/${course.slug}`} size="lg" className="w-full" showArrow>
                  Open Course Player
                </ActionButton>
                <ActionButton to="/login" variant="outline" size="md" className="w-full">
                  Sign In to Enroll
                </ActionButton>
              </div>

              <dl
                className="space-y-2 pt-4 font-mono text-xs"
                style={{ borderTop: '1px solid var(--border-subtle)' }}
              >
                <div className="flex justify-between">
                  <dt className="text-inkSubtle">Duration</dt>
                  <dd className="text-ink">{course.duration}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-inkSubtle">Structure</dt>
                  <dd className="text-ink">
                    {course.modulesCount} Modules · {course.lessonsCount} Lessons
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-inkSubtle">Skill Level</dt>
                  <dd className="text-ink">{course.level}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-inkSubtle">Instructor</dt>
                  <dd className="text-ink">{instructor?.name}</dd>
                </div>
              </dl>
            </GlassPlate>
          </aside>
        </div>
      </Container>
    </main>
  );
}
