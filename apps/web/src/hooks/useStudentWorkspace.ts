import { useCallback, useEffect, useMemo, useState } from 'react';
import { COURSES } from '../data/catalog';
import { getLmsCurriculum } from '../data/lmsCatalog';
import type { LessonBookmark, LessonNote } from './useLmsProgress';

export interface StudentNotification {
  id: string;
  category: 'Grade' | 'Live Class' | 'Giveaway' | 'Challenge';
  title: string;
  body: string;
  timeLabel: string;
  href: string;
  read: boolean;
}

interface WorkspacePrefs {
  enrolledSlugs: string[];
  archivedSlugs: string[];
  savedLessonIds: string[];
  notifications: StudentNotification[];
}

const PREFS_KEY = '2bhk_student_workspace_v1';

const DEFAULT_NOTIFICATIONS: StudentNotification[] = [
  {
    id: 'notif-1',
    category: 'Grade',
    title: 'Revision Requested on Cold Open Assignment',
    body: 'Sana Kapoor reviewed Cold_Open_Draft1.aep and requested tighter speed-graph timing.',
    timeLabel: '2h ago',
    href: '/student/assignments/assign-ae-01/submit',
    read: false,
  },
  {
    id: 'notif-2',
    category: 'Live Class',
    title: 'Weekend Live Critique Recording Uploaded',
    body: 'After Effects Module 02 Live Critique is ready to watch inside the LMS Theatre.',
    timeLabel: '1d ago',
    href: '/learn/after-effects-kinetic-masterclass',
    read: false,
  },
  {
    id: 'notif-3',
    category: 'Giveaway',
    title: 'New 35mm Film Halation LUT Drop Live',
    body: 'Register your verified entry before December 24.',
    timeLabel: '2d ago',
    href: '/giveaways',
    read: true,
  },
];

export function useStudentWorkspace() {
  const [prefs, setPrefs] = useState<WorkspacePrefs>(() => {
    try {
      const raw = window.localStorage.getItem(PREFS_KEY);
      if (!raw) {
        return {
          enrolledSlugs: [
            'after-effects-kinetic-masterclass',
            'premiere-pro-cinema-cut',
            'davinci-resolve-aces-color',
          ],
          archivedSlugs: [],
          savedLessonIds: ['ae-l1'],
          notifications: DEFAULT_NOTIFICATIONS,
        };
      }
      const parsed = JSON.parse(raw) as Partial<WorkspacePrefs>;
      return {
        enrolledSlugs: parsed.enrolledSlugs?.length
          ? parsed.enrolledSlugs
          : ['after-effects-kinetic-masterclass', 'premiere-pro-cinema-cut'],
        archivedSlugs: parsed.archivedSlugs ?? [],
        savedLessonIds: parsed.savedLessonIds ?? [],
        notifications: parsed.notifications?.length
          ? parsed.notifications
          : DEFAULT_NOTIFICATIONS,
      };
    } catch {
      return {
        enrolledSlugs: [
          'after-effects-kinetic-masterclass',
          'premiere-pro-cinema-cut',
          'davinci-resolve-aces-color',
        ],
        archivedSlugs: [],
        savedLessonIds: ['ae-l1'],
        notifications: DEFAULT_NOTIFICATIONS,
      };
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota issues
    }
  }, [prefs]);

  const toggleArchiveCourse = useCallback((slug: string) => {
    setPrefs((prev) => {
      const archived = prev.archivedSlugs.includes(slug);
      return {
        ...prev,
        archivedSlugs: archived
          ? prev.archivedSlugs.filter((s) => s !== slug)
          : [...prev.archivedSlugs, slug],
      };
    });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setPrefs((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const enrolledProgress = useMemo(() => {
    return prefs.enrolledSlugs
      .map((slug) => {
        const course = COURSES.find((c) => c.slug === slug);
        const curriculum = getLmsCurriculum(slug);
        if (!course || !curriculum) return null;

        let completedIds: string[] = [];
        let bookmarks: LessonBookmark[] = [];
        let notes: LessonNote[] = [];

        try {
          const raw = window.localStorage.getItem(`2bhk_lms_${slug}`);
          if (raw) {
            const parsed = JSON.parse(raw) as {
              completedLessonIds?: string[];
              bookmarks?: LessonBookmark[];
              notes?: LessonNote[];
            };
            completedIds = parsed.completedLessonIds ?? [];
            bookmarks = parsed.bookmarks ?? [];
            notes = parsed.notes ?? [];
          }
        } catch {
          // Ignore malformed local state
        }

        const totalLessons = curriculum.modules.flatMap((m) => m.lessons).length;
        const completedCount = curriculum.modules
          .flatMap((m) => m.lessons)
          .filter((l) => completedIds.includes(l.id)).length;
        const percent =
          totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

        return {
          course,
          curriculum,
          totalLessons,
          completedCount,
          percent,
          archived: prefs.archivedSlugs.includes(slug),
          bookmarks,
          notes,
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [prefs.archivedSlugs, prefs.enrolledSlugs]);

  const allBookmarks = useMemo(
    () =>
      enrolledProgress.flatMap((item) =>
        item.bookmarks.map((bm) => ({ ...bm, courseSlug: item.course.slug, courseTitle: item.course.title }))
      ),
    [enrolledProgress]
  );

  const allNotes = useMemo(
    () =>
      enrolledProgress.flatMap((item) =>
        item.notes.map((n) => ({ ...n, courseSlug: item.course.slug, courseTitle: item.course.title }))
      ),
    [enrolledProgress]
  );

  const unreadCount = useMemo(
    () => prefs.notifications.filter((n) => !n.read).length,
    [prefs.notifications]
  );

  return {
    prefs,
    enrolledProgress,
    allBookmarks,
    allNotes,
    unreadCount,
    toggleArchiveCourse,
    markNotificationRead,
    markAllNotificationsRead,
  };
}
