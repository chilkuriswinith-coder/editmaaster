import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  FileCode2,
  Lock,
  MessageSquare,
  PlayCircle,
  Radio,
} from 'lucide-react';
import type { LmsCourseCurriculum, LmsLesson } from '../../data/lmsCatalog';
import { formatTimecode } from '../../hooks/useLmsProgress';
import { ActionButton } from '../buttons/ActionButton';

interface CurriculumSidebarProps {
  curriculum: LmsCourseCurriculum;
  activeLessonId: string;
  completedIds: string[];
  enrolled: boolean;
  onSelectLesson: (lesson: LmsLesson) => void;
  onOpenDiscussions: () => void;
  onEnrollPreview: () => void;
}

export function CurriculumSidebar({
  curriculum,
  activeLessonId,
  completedIds,
  enrolled,
  onSelectLesson,
  onOpenDiscussions,
  onEnrollPreview,
}: CurriculumSidebarProps) {
  const allLessons = curriculum.modules.flatMap((m) => m.lessons);
  const totalCount = allLessons.length;
  const completedCount = allLessons.filter((l) => completedIds.includes(l.id)).length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const [expandedModules, setExpandedModules] = useState<string[]>(
    curriculum.modules.map((m) => m.id)
  );

  const toggleModule = (modId: string) => {
    setExpandedModules((prev) =>
      prev.includes(modId) ? prev.filter((id) => id !== modId) : [...prev, modId]
    );
  };

  return (
    <aside
      aria-label="Course curriculum navigation"
      className="glass-panel flex h-full flex-col overflow-hidden rounded-card"
    >
      {/* Overall Completion Header */}
      <div
        className="space-y-3 p-5"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}
      >
        <div className="flex items-center justify-between font-mono text-xs">
          <span className="font-bold text-ink">{percent}% completed</span>
          <span className="text-inkSubtle">
            {completedCount}/{totalCount} · {formatTimecode(curriculum.totalDurationSec)}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-canvas">
          <div
            className="h-full rounded-full bg-accent transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>

        <button
          type="button"
          onClick={onOpenDiscussions}
          className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-heading font-semibold text-ink transition-colors hover:bg-hoverSurface"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <span className="inline-flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-accent" aria-hidden="true" />
            Course Discussions
          </span>
          <span className="font-mono text-[10px] text-accent">OPEN →</span>
        </button>

        {!enrolled && (
          <div
            className="space-y-2 rounded-xl p-3"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              border: '1px solid var(--border-strong)',
            }}
          >
            <p className="font-mono text-[10px] text-inkMuted">
              Preview access active: free preview lessons unlocked.
            </p>
            <ActionButton size="sm" className="w-full" onClick={onEnrollPreview}>
              Unlock Full Course Preview
            </ActionButton>
          </div>
        )}
      </div>

      {/* Expandable Modules -> Chapters -> Lessons */}
      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {curriculum.modules.map((mod) => {
          const isOpen = expandedModules.includes(mod.id);
          return (
            <div
              key={mod.id}
              className="overflow-hidden rounded-xl"
              style={{ border: '1px solid var(--border-subtle)' }}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleModule(mod.id)}
                className="flex w-full items-center justify-between gap-2 bg-canvas/70 px-3.5 py-3 text-left transition-colors hover:bg-hoverSurface"
              >
                <span className="font-heading text-xs font-bold leading-snug text-ink">
                  {mod.title}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-accent transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {mod.lessons.map((lesson) => {
                    const isActive = lesson.id === activeLessonId;
                    const isDone = completedIds.includes(lesson.id);
                    const isLocked = !enrolled && !lesson.isPreview;

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => !isLocked && onSelectLesson(lesson)}
                        disabled={isLocked}
                        className={`flex w-full items-start gap-2.5 px-3.5 py-3 text-left transition-colors ${
                          isActive
                            ? 'bg-hoverSurface'
                            : isLocked
                              ? 'cursor-not-allowed opacity-55'
                              : 'hover:bg-hoverSurface/60'
                        }`}
                      >
                        <span className="mt-0.5 shrink-0">
                          {isDone ? (
                            <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
                          ) : isLocked ? (
                            <Lock className="h-4 w-4 text-inkSubtle" aria-hidden="true" />
                          ) : lesson.lessonType === 'assignment' ? (
                            <FileCode2 className="h-4 w-4 text-accent" aria-hidden="true" />
                          ) : lesson.lessonType === 'live_recording' ? (
                            <Radio className="h-4 w-4 text-accent" aria-hidden="true" />
                          ) : (
                            <PlayCircle className="h-4 w-4 text-inkMuted" aria-hidden="true" />
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <span className="block font-mono text-[10px] text-inkSubtle">
                            {lesson.chapterLabel} · {formatTimecode(lesson.durationSec)}
                          </span>
                          <span
                            className={`mt-0.5 block text-xs font-medium leading-snug ${
                              isActive ? 'font-bold text-accent' : 'text-ink'
                            }`}
                          >
                            {lesson.title}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
