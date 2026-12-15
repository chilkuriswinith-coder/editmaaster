import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { BRAND } from '@2bhk/shared';
import { getLmsCurriculum, type LmsLesson } from '../../data/lmsCatalog';
import { useLmsProgress } from '../../hooks/useLmsProgress';
import { CustomVideoPlayer } from '../../components/lms/CustomVideoPlayer';
import { CurriculumSidebar } from '../../components/lms/CurriculumSidebar';
import { LessonWorkspaceTabs } from '../../components/lms/LessonWorkspaceTabs';
import { DiscussionDrawer } from '../../components/lms/DiscussionDrawer';
import { ActionButton } from '../../components/buttons/ActionButton';

export function VideoLearningPage() {
  const { slug } = useParams();
  const curriculum = useMemo(() => (slug ? getLmsCurriculum(slug) : null), [slug]);

  const flatLessons = useMemo(
    () => (curriculum ? curriculum.modules.flatMap((m) => m.lessons) : []),
    [curriculum]
  );

  const courseSlug = curriculum?.course.slug ?? 'default';
  const {
    state,
    setLastLesson,
    setEnrolled,
    toggleLessonComplete,
    saveWatchedSeconds,
    addBookmark,
    removeBookmark,
    addNote,
    deleteNote,
    addDiscussionPost,
    toggleDiscussionLike,
  } = useLmsProgress(courseSlug);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [discussOpen, setDiscussOpen] = useState(false);
  const [currentPlayerSec, setCurrentPlayerSec] = useState(0);
  const [seekRequestSec, setSeekRequestSec] = useState<number | null>(null);

  const initialLesson = useMemo(() => {
    if (!flatLessons.length) return null;
    if (state.lastLessonId) {
      const found = flatLessons.find((l) => l.id === state.lastLessonId);
      if (found) return found;
    }
    return flatLessons[0];
  }, [flatLessons, state.lastLessonId]);

  const [activeLessonId, setActiveLessonId] = useState<string>(initialLesson?.id ?? '');

  useEffect(() => {
    if (initialLesson && !activeLessonId) {
      setActiveLessonId(initialLesson.id);
    }
  }, [initialLesson, activeLessonId]);

  const activeIndex = flatLessons.findIndex((l) => l.id === activeLessonId);
  const activeLesson: LmsLesson | undefined =
    flatLessons[activeIndex >= 0 ? activeIndex : 0];

  const handleSelectLesson = useCallback(
    (lesson: LmsLesson) => {
      setActiveLessonId(lesson.id);
      setLastLesson(lesson.id);
      setSeekRequestSec(null);
    },
    [setLastLesson]
  );

  const handleSaveProgress = useCallback(
    (seconds: number) => {
      if (!activeLesson) return;
      saveWatchedSeconds(activeLesson.id, seconds);
    },
    [activeLesson, saveWatchedSeconds]
  );

  const handleCompleteCurrent = useCallback(() => {
    if (!activeLesson) return;
    toggleLessonComplete(activeLesson.id, true);
  }, [activeLesson, toggleLessonComplete]);

  if (!curriculum || !activeLesson) {
    return <Navigate to="/explore" replace />;
  }

  const prevLesson = activeIndex > 0 ? flatLessons[activeIndex - 1] : null;
  const nextLesson =
    activeIndex >= 0 && activeIndex < flatLessons.length - 1
      ? flatLessons[activeIndex + 1]
      : null;

  const lessonPosts = state.discussionsByLesson[activeLesson.id] ?? [];
  const allCompleted =
    flatLessons.length > 0 &&
    flatLessons.every((l) => state.completedLessonIds.includes(l.id));

  const initialResumeSec = state.watchedSecondsByLesson[activeLesson.id] ?? 0;

  const handleCompleteAndContinue = () => {
    toggleLessonComplete(activeLesson.id, true);
    if (nextLesson) {
      handleSelectLesson(nextLesson);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top LMS Theatre Bar (matching reference 00:57) */}
      <header
        className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 px-4 py-3 backdrop-blur-xl sm:px-6"
        style={{
          backgroundColor: 'var(--bg-glass)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((s) => !s)}
            aria-label={sidebarOpen ? 'Collapse curriculum sidebar' : 'Expand curriculum sidebar'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-ink hover:bg-hoverSurface"
            style={{ border: '1px solid var(--border-subtle)' }}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-4 w-4 text-accent" />
            ) : (
              <PanelLeftOpen className="h-4 w-4 text-accent" />
            )}
          </button>

          <Link
            to={`/courses/${curriculum.course.slug}`}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] text-inkMuted hover:bg-hoverSurface hover:text-ink"
            style={{ border: '1px solid var(--border-subtle)' }}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Course Info</span>
          </Link>

          <div className="min-w-0">
            <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-accent">
              {BRAND.name} // LMS THEATRE
            </span>
            <h1 className="truncate font-heading text-sm font-bold text-ink sm:text-base">
              {curriculum.course.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDiscussOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-xs text-ink hover:bg-hoverSurface"
            style={{ border: '1px solid var(--border-subtle)' }}
          >
            <MessageSquare className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Discuss ({lessonPosts.length})</span>
          </button>

          <ActionButton
            variant="outline"
            size="sm"
            disabled={!prevLesson}
            onClick={() => prevLesson && handleSelectLesson(prevLesson)}
            icon={<ChevronLeft className="h-4 w-4" aria-hidden="true" />}
          >
            Previous
          </ActionButton>

          <ActionButton
            size="sm"
            onClick={handleCompleteAndContinue}
            icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
          >
            <span>{nextLesson ? 'Complete and Continue' : 'Complete Lesson'}</span>
            {nextLesson && <ChevronRight className="h-4 w-4" aria-hidden="true" />}
          </ActionButton>
        </div>
      </header>

      {/* Main LMS Split Workspace */}
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 p-4 sm:p-6 lg:flex-row">
        {sidebarOpen && (
          <div className="w-full shrink-0 lg:w-[340px]">
            <CurriculumSidebar
              curriculum={curriculum}
              activeLessonId={activeLesson.id}
              completedIds={state.completedLessonIds}
              enrolled={state.enrolled}
              onSelectLesson={handleSelectLesson}
              onOpenDiscussions={() => setDiscussOpen(true)}
              onEnrollPreview={() => setEnrolled(true)}
            />
          </div>
        )}

        <main className="min-w-0 flex-1 space-y-6">
          {allCompleted && (
            <div
              role="status"
              className="glass-panel-strong flex flex-col justify-between gap-4 rounded-card p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-3">
                <Award className="h-8 w-8 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <p className="font-heading text-base font-bold text-ink">
                    100% Cohort Curriculum Completed
                  </p>
                  <p className="text-xs text-inkMuted">
                    All lessons in {curriculum.course.title} marked complete. Verified certificate issuance unlocks in Student Workspace (Phase 8).
                  </p>
                </div>
              </div>
              <ActionButton to="/student" size="sm" showArrow>
                View Certificate Preview
              </ActionButton>
            </div>
          )}

          <CustomVideoPlayer
            lesson={activeLesson}
            initialTimeSec={initialResumeSec}
            seekRequestSec={seekRequestSec}
            onTimeUpdate={setCurrentPlayerSec}
            onSaveProgress={handleSaveProgress}
            onCompleteLesson={handleCompleteCurrent}
          />

          <LessonWorkspaceTabs
            lesson={activeLesson}
            currentPlayerSec={currentPlayerSec}
            notes={state.notes}
            bookmarks={state.bookmarks}
            onSeekTo={(sec) => setSeekRequestSec(sec)}
            onAddNote={(content) => addNote(activeLesson.id, currentPlayerSec, content)}
            onDeleteNote={deleteNote}
            onAddBookmark={(label) =>
              addBookmark(activeLesson.id, currentPlayerSec, label)
            }
            onRemoveBookmark={removeBookmark}
          />
        </main>
      </div>

      <DiscussionDrawer
        open={discussOpen}
        lessonTitle={activeLesson.title}
        posts={lessonPosts}
        onClose={() => setDiscussOpen(false)}
        onAddPost={(body, attachment) =>
          addDiscussionPost(activeLesson.id, body, attachment)
        }
        onLikePost={(postId) => toggleDiscussionLike(activeLesson.id, postId)}
      />
    </div>
  );
}
