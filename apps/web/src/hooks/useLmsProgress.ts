import { useCallback, useEffect, useState } from 'react';
import {
  INITIAL_DISCUSSIONS,
  type DiscussionPost,
} from '../data/lmsCatalog';

export interface LessonBookmark {
  id: string;
  lessonId: string;
  timestampSec: number;
  label: string;
  createdAt: string;
}

export interface LessonNote {
  id: string;
  lessonId: string;
  timestampSec: number;
  content: string;
  createdAt: string;
}

export interface CourseProgressState {
  enrolled: boolean;
  lastLessonId: string | null;
  completedLessonIds: string[];
  watchedSecondsByLesson: Record<string, number>;
  bookmarks: LessonBookmark[];
  notes: LessonNote[];
  discussionsByLesson: Record<string, DiscussionPost[]>;
}

const DEFAULT_STATE: CourseProgressState = {
  enrolled: true,
  lastLessonId: null,
  completedLessonIds: [],
  watchedSecondsByLesson: {},
  bookmarks: [],
  notes: [],
  discussionsByLesson: INITIAL_DISCUSSIONS,
};

export function formatTimecode(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return hrs > 0 ? `${String(hrs).padStart(2, '0')}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function extractHashtags(text: string): string[] {
  const matches = text.match(/#[a-zA-Z0-9_]+/g) ?? [];
  return Array.from(new Set(matches.map((t) => t.toLowerCase())));
}

export function useLmsProgress(courseSlug: string) {
  const storageKey = `2bhk_lms_${courseSlug}`;

  const [state, setState] = useState<CourseProgressState>(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return DEFAULT_STATE;
      const parsed = JSON.parse(raw) as Partial<CourseProgressState>;
      return {
        ...DEFAULT_STATE,
        ...parsed,
        discussionsByLesson: {
          ...INITIAL_DISCUSSIONS,
          ...(parsed.discussionsByLesson ?? {}),
        },
      };
    } catch {
      return DEFAULT_STATE;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Ignore quota errors in private sessions
    }
  }, [state, storageKey]);

  const setLastLesson = useCallback((lessonId: string) => {
    setState((prev) => ({ ...prev, lastLessonId: lessonId }));
  }, []);

  const setEnrolled = useCallback((enrolled: boolean) => {
    setState((prev) => ({ ...prev, enrolled }));
  }, []);

  const toggleLessonComplete = useCallback((lessonId: string, forceComplete?: boolean) => {
    setState((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      const shouldAdd = forceComplete ?? !exists;
      if (shouldAdd && exists) return prev;
      if (!shouldAdd && !exists) return prev;
      return {
        ...prev,
        completedLessonIds: shouldAdd
          ? [...prev.completedLessonIds, lessonId]
          : prev.completedLessonIds.filter((id) => id !== lessonId),
      };
    });
  }, []);

  const saveWatchedSeconds = useCallback((lessonId: string, seconds: number) => {
    setState((prev) => ({
      ...prev,
      watchedSecondsByLesson: {
        ...prev.watchedSecondsByLesson,
        [lessonId]: Math.max(0, Math.floor(seconds)),
      },
    }));
  }, []);

  const addBookmark = useCallback((lessonId: string, timestampSec: number, label: string) => {
    const clean = label.trim() || `Key moment at ${formatTimecode(timestampSec)}`;
    const next: LessonBookmark = {
      id: `bm-${Date.now()}`,
      lessonId,
      timestampSec: Math.floor(timestampSec),
      label: clean,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      bookmarks: [next, ...prev.bookmarks],
    }));
  }, []);

  const removeBookmark = useCallback((bookmarkId: string) => {
    setState((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.filter((b) => b.id !== bookmarkId),
    }));
  }, []);

  const addNote = useCallback((lessonId: string, timestampSec: number, content: string) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    const next: LessonNote = {
      id: `note-${Date.now()}`,
      lessonId,
      timestampSec: Math.floor(timestampSec),
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      notes: [next, ...prev.notes],
    }));
  }, []);

  const deleteNote = useCallback((noteId: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }));
  }, []);

  const addDiscussionPost = useCallback(
    (lessonId: string, body: string, attachmentName?: string) => {
      const trimmed = body.trim();
      if (!trimmed) return;
      const post: DiscussionPost = {
        id: `disc-${Date.now()}`,
        author: 'Student Preview',
        handle: '@you.creator',
        timestampLabel: 'Just now',
        body: trimmed,
        hashtags: extractHashtags(trimmed),
        attachmentName,
        likes: 0,
      };
      setState((prev) => ({
        ...prev,
        discussionsByLesson: {
          ...prev.discussionsByLesson,
          [lessonId]: [post, ...(prev.discussionsByLesson[lessonId] ?? [])],
        },
      }));
    },
    []
  );

  const toggleDiscussionLike = useCallback((lessonId: string, postId: string) => {
    setState((prev) => ({
      ...prev,
      discussionsByLesson: {
        ...prev.discussionsByLesson,
        [lessonId]: (prev.discussionsByLesson[lessonId] ?? []).map((post) =>
          post.id === postId ? { ...post, likes: post.likes + 1 } : post
        ),
      },
    }));
  }, []);

  return {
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
  };
}
