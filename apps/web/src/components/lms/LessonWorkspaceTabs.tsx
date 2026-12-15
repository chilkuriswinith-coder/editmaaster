import { useState, type FormEvent } from 'react';
import {
  Bookmark,
  Bot,
  Clock,
  Download,
  FileText,
  Layers,
  Plus,
  Trash2,
} from 'lucide-react';
import type { LmsLesson } from '../../data/lmsCatalog';
import {
  formatTimecode,
  type LessonBookmark,
  type LessonNote,
} from '../../hooks/useLmsProgress';
import { ActionButton } from '../buttons/ActionButton';
import { GlassPlate } from '../cards/SurfacePlate';

type TabKey = 'overview' | 'resources' | 'notes' | 'bookmarks' | 'ai';

interface LessonWorkspaceTabsProps {
  lesson: LmsLesson;
  currentPlayerSec: number;
  notes: LessonNote[];
  bookmarks: LessonBookmark[];
  onSeekTo: (seconds: number) => void;
  onAddNote: (content: string) => void;
  onDeleteNote: (noteId: string) => void;
  onAddBookmark: (label: string) => void;
  onRemoveBookmark: (bookmarkId: string) => void;
}

export function LessonWorkspaceTabs({
  lesson,
  currentPlayerSec,
  notes,
  bookmarks,
  onSeekTo,
  onAddNote,
  onDeleteNote,
  onAddBookmark,
  onRemoveBookmark,
}: LessonWorkspaceTabsProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [noteInput, setNoteInput] = useState('');
  const [bookmarkLabel, setBookmarkLabel] = useState('');
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const lessonNotes = notes.filter((n) => n.lessonId === lesson.id);
  const lessonBookmarks = bookmarks.filter((b) => b.lessonId === lesson.id);

  const handleNoteSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    onAddNote(noteInput);
    setNoteInput('');
  };

  const handleBookmarkSubmit = (e: FormEvent) => {
    e.preventDefault();
    onAddBookmark(bookmarkLabel);
    setBookmarkLabel('');
  };

  const tabs: { key: TabKey; label: string; count?: number }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'resources', label: 'Resources', count: lesson.resources.length },
    { key: 'notes', label: 'Notes', count: lessonNotes.length },
    { key: 'bookmarks', label: 'Bookmarks', count: lessonBookmarks.length },
    { key: 'ai', label: 'AI Study Co-Pilot' },
  ];

  return (
    <GlassPlate className="overflow-hidden">
      {/* Tab Strip */}
      <div
        role="tablist"
        aria-label="Lesson workspace tabs"
        className="flex flex-wrap gap-1.5 px-4 py-3 sm:px-6"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-xs transition-colors ${
                active
                  ? 'bg-accent font-bold text-accentFg'
                  : 'text-inkMuted hover:bg-hoverSurface hover:text-ink'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-black/20' : 'bg-canvas text-inkSubtle'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="p-5 sm:p-7">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                {lesson.chapterLabel} · LESSON DESCRIPTION
              </span>
              <h2 className="mt-1 font-heading text-2xl font-bold text-ink">{lesson.title}</h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-inkMuted">
                {lesson.description}
              </p>
            </div>

            {lesson.relatedAssignmentTitle && (
              <div
                className="flex flex-col justify-between gap-4 rounded-xl p-5 sm:flex-row sm:items-center"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-strong)',
                }}
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    RELATED PRACTICAL ASSIGNMENT
                  </span>
                  <p className="mt-1 font-heading text-base font-bold text-ink">
                    {lesson.relatedAssignmentTitle}
                  </p>
                </div>
                <ActionButton to="/assignments" size="sm" showArrow>
                  View Assignment Brief
                </ActionButton>
              </div>
            )}
          </div>
        )}

        {activeTab === 'resources' && (
          <div className="space-y-4">
            <p className="font-mono text-xs text-inkSubtle">
              Download authorized starter rigs, LUTs, and reference checklists for this lesson.
            </p>
            {lesson.resources.length === 0 ? (
              <p className="text-sm text-inkMuted">No downloadable attachments for this session.</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {lesson.resources.map((res) => (
                  <div
                    key={res.id}
                    className="flex items-center justify-between gap-3 rounded-xl p-4"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-accent" aria-hidden="true" />
                      <div>
                        <p className="font-heading text-sm font-bold text-ink">{res.title}</p>
                        <p className="font-mono text-[10px] text-inkSubtle">
                          {res.fileType} · {res.sizeLabel}
                        </p>
                      </div>
                    </div>
                    <ActionButton
                      size="sm"
                      variant={downloadedId === res.id ? 'glass' : 'outline'}
                      onClick={() => setDownloadedId(res.id)}
                      icon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
                    >
                      {downloadedId === res.id ? 'Prepared' : 'Download'}
                    </ActionButton>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="space-y-5">
            <form onSubmit={handleNoteSubmit} className="flex flex-col gap-3 sm:flex-row">
              <div
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 font-mono text-xs text-accent"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>@{formatTimecode(currentPlayerSec)}</span>
              </div>
              <input
                type="text"
                aria-label="Write timestamped lesson note"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Write a personal note pinned to the current timestamp..."
                className="flex-1 rounded-xl px-4 py-2.5 text-sm text-ink placeholder:text-inkSubtle focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
              <ActionButton type="submit" size="sm" icon={<Plus className="h-4 w-4" />}>
                Save Note
              </ActionButton>
            </form>

            {lessonNotes.length === 0 ? (
              <p className="text-sm text-inkMuted">
                No notes yet for this lesson. Notes attach automatically to the current playback timecode.
              </p>
            ) : (
              <div className="space-y-2.5">
                {lessonNotes.map((note) => (
                  <div
                    key={note.id}
                    className="flex items-start justify-between gap-3 rounded-xl p-4"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => onSeekTo(note.timestampSec)}
                        className="rounded-md bg-accent px-2.5 py-1 font-mono text-[11px] font-bold text-accentFg"
                      >
                        {formatTimecode(note.timestampSec)}
                      </button>
                      <p className="text-sm text-ink">{note.content}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(note.id)}
                      aria-label="Delete note"
                      className="text-inkSubtle hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'bookmarks' && (
          <div className="space-y-5">
            <form onSubmit={handleBookmarkSubmit} className="flex flex-col gap-3 sm:flex-row">
              <div
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 font-mono text-xs text-accent"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{formatTimecode(currentPlayerSec)}</span>
              </div>
              <input
                type="text"
                aria-label="Bookmark label"
                value={bookmarkLabel}
                onChange={(e) => setBookmarkLabel(e.target.value)}
                placeholder="Bookmark label (e.g., Speed Graph Easing Setup)..."
                className="flex-1 rounded-xl px-4 py-2.5 text-sm text-ink placeholder:text-inkSubtle focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
              <ActionButton type="submit" size="sm" icon={<Bookmark className="h-4 w-4" />}>
                Bookmark Frame
              </ActionButton>
            </form>

            {lessonBookmarks.length === 0 ? (
              <p className="text-sm text-inkMuted">
                No bookmarks saved yet. Click &ldquo;Bookmark Frame&rdquo; to save instant jump points.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {lessonBookmarks.map((bm) => (
                  <div
                    key={bm.id}
                    className="flex items-center justify-between gap-2 rounded-xl p-3.5"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onSeekTo(bm.timestampSec)}
                      className="flex items-center gap-2.5 text-left hover:text-accent"
                    >
                      <span className="rounded bg-accent px-2 py-0.5 font-mono text-[10px] font-bold text-accentFg">
                        {formatTimecode(bm.timestampSec)}
                      </span>
                      <span className="text-xs font-medium text-ink">{bm.label}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveBookmark(bm.id)}
                      aria-label="Remove bookmark"
                      className="text-inkSubtle hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'ai' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 font-mono text-xs text-accent">
              <Bot className="h-4 w-4" aria-hidden="true" />
              <span>AI STUDY CO-PILOT // LESSON CONTEXT PREVIEW</span>
            </div>
            <p className="text-sm text-inkMuted">
              The live server-side Azure AI Foundry Learning Assistant &amp; Quiz Generator connects in Phase 12, strictly grounded in authorized course modules like{' '}
              <strong className="text-ink">{lesson.title}</strong>.
            </p>
            <ActionButton to="/student" variant="outline" size="sm" showArrow>
              Open Student AI Hub
            </ActionButton>
          </div>
        )}
      </div>
    </GlassPlate>
  );
}
