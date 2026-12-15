import { COURSES, type CourseItem } from '../data/catalog';

export interface LessonCaptionCue {
  startSec: number;
  endSec: number;
  text: string;
}

export interface LessonResourceItem {
  id: string;
  title: string;
  fileType: 'AEP' | 'PRPROJ' | 'CUBE' | 'PDF' | 'ZIP';
  sizeLabel: string;
}

export interface LmsLesson {
  id: string;
  moduleId: string;
  chapterLabel: string;
  title: string;
  description: string;
  lessonType: 'video' | 'live_recording' | 'assignment';
  durationSec: number;
  assetKey: string;
  isPreview: boolean;
  captions: LessonCaptionCue[];
  resources: LessonResourceItem[];
  relatedAssignmentTitle?: string;
}

export interface LmsModule {
  id: string;
  title: string;
  lessons: LmsLesson[];
}

export interface LmsCourseCurriculum {
  course: CourseItem;
  totalDurationSec: number;
  modules: LmsModule[];
}

export interface DiscussionPost {
  id: string;
  author: string;
  handle: string;
  timestampLabel: string;
  body: string;
  hashtags: string[];
  attachmentName?: string;
  likes: number;
}

const DEFAULT_CAPTIONS: LessonCaptionCue[] = [
  {
    startSec: 0,
    endSec: 8,
    text: 'Welcome back to THE 2BHK VERSE studio. Today we calibrate motion timing before touching keyframes.',
  },
  {
    startSec: 8,
    endSec: 18,
    text: 'Open the Speed Graph panel and inspect the incoming velocity curve—notice how sharp easing creates physical weight.',
  },
  {
    startSec: 18,
    endSec: 32,
    text: 'Always pair your hero typography cut with a clean -14 LUFS riser so the visual hit feels intentional.',
  },
  {
    startSec: 32,
    endSec: 60,
    text: 'Save a project snapshot and bookmark key transition timestamps before exporting your draft for review.',
  },
];

export const INITIAL_DISCUSSIONS: Record<string, DiscussionPost[]> = {
  'ae-l1': [
    {
      id: 'disc-1',
      author: 'Rohan Kulkarni',
      handle: '@rohan.cuts',
      timestampLabel: '2h ago',
      body: 'Tip: holding Shift while dragging handles in the #speedgraph keeps your peak curve symmetrical without breaking the anchor.',
      hashtags: ['#speedgraph', '#keyframes'],
      likes: 14,
    },
    {
      id: 'disc-2',
      author: 'Sana Kapoor (Mentor)',
      handle: '@sana.motion',
      timestampLabel: '1h ago',
      body: 'Great catch! Also try comparing value graph vs speed graph when animating #typography scale.',
      hashtags: ['#typography', '#speedgraph'],
      likes: 22,
    },
  ],
};

function buildCourseModules(course: CourseItem): LmsModule[] {
  if (course.slug === 'after-effects-kinetic-masterclass') {
    return [
      {
        id: 'ae-m1',
        title: 'Module 01 // Speed Graph Physics & Kinetic Text',
        lessons: [
          {
            id: 'ae-l1',
            moduleId: 'ae-m1',
            chapterLabel: 'Chapter 1.1',
            title: 'Text Animations — Motion Graphics Class 1',
            description:
              'Master per-character text animators, offset easing, range selectors, and kinetic contrast pacing.',
            lessonType: 'video',
            durationSec: 420,
            assetKey: 'vault://ae/module-01/class-01-kinetic-text',
            isPreview: true,
            captions: DEFAULT_CAPTIONS,
            resources: [
              { id: 'res-1', title: 'Kinetic_Type_Starter_Rig.aep', fileType: 'AEP', sizeLabel: '18.4 MB' },
              { id: 'res-2', title: 'Easing_Cheat_Sheet_v2.pdf', fileType: 'PDF', sizeLabel: '2.1 MB' },
            ],
            relatedAssignmentTitle: '60s Documentary Cold Open — Kinetic Type & Sound',
          },
          {
            id: 'ae-l2',
            moduleId: 'ae-m1',
            chapterLabel: 'Chapter 1.2',
            title: 'Speed Graphs & Physical Inertia Curves',
            description:
              'Sculpt snappy cubic bezier peaks and smooth settle curves so UI elements move with cinema authority.',
            lessonType: 'video',
            durationSec: 510,
            assetKey: 'vault://ae/module-01/class-02-speed-graphs',
            isPreview: false,
            captions: DEFAULT_CAPTIONS,
            resources: [
              { id: 'res-3', title: 'Speed_Graph_Presets_Pack.zip', fileType: 'ZIP', sizeLabel: '14.2 MB' },
            ],
          },
          {
            id: 'ae-l3',
            moduleId: 'ae-m1',
            chapterLabel: 'Assignment 1.3',
            title: 'Task: 15-Second Typography Cold Open',
            description:
              'Build a 15-second cold open using the raw audio stem and submit your render link inside the Assignment Workspace.',
            lessonType: 'assignment',
            durationSec: 300,
            assetKey: 'vault://ae/module-01/task-01',
            isPreview: false,
            captions: [],
            resources: [
              { id: 'res-4', title: 'Cold_Open_Audio_Stem_Raw.zip', fileType: 'ZIP', sizeLabel: '64.0 MB' },
            ],
            relatedAssignmentTitle: '60s Documentary Cold Open — Kinetic Type & Sound',
          },
        ],
      },
      {
        id: 'ae-m2',
        title: 'Module 02 // 3D Cameras, Nulls & Live Breakdowns',
        lessons: [
          {
            id: 'ae-l4',
            moduleId: 'ae-m2',
            chapterLabel: 'Chapter 2.1',
            title: '3D Layers, Null Rigs & Depth Parallax',
            description:
              'Wire a two-node camera controller to null hierarchies for seamless multi-plane UI flythroughs.',
            lessonType: 'video',
            durationSec: 630,
            assetKey: 'vault://ae/module-02/class-04-3d-camera',
            isPreview: false,
            captions: DEFAULT_CAPTIONS,
            resources: [
              { id: 'res-5', title: 'Two_Node_Camera_Rig.aep', fileType: 'AEP', sizeLabel: '24.6 MB' },
            ],
          },
          {
            id: 'ae-l5',
            moduleId: 'ae-m2',
            chapterLabel: 'Live Class 2.2',
            title: 'Weekend Live Critique: Vox-Style Explainers',
            description:
              'Recorded live cohort breakdown reviewing student timing submissions and matte transitions.',
            lessonType: 'live_recording',
            durationSec: 920,
            assetKey: 'vault://ae/module-02/live-01-critique',
            isPreview: false,
            captions: DEFAULT_CAPTIONS,
            resources: [
              { id: 'res-6', title: 'Live_Critique_Notes.pdf', fileType: 'PDF', sizeLabel: '1.8 MB' },
            ],
          },
        ],
      },
    ];
  }

  // Generate structured LMS modules for any course in catalog
  return [
    {
      id: `${course.slug}-m1`,
      title: `Module 01 // ${course.softwareName} Core Studio Setup`,
      lessons: [
        {
          id: `${course.slug}-l1`,
          moduleId: `${course.slug}-m1`,
          chapterLabel: 'Chapter 1.1',
          title: `${course.softwareName}: Project Architecture & Preferences`,
          description: `Configure clean cache paths, color spaces, and high-speed shortcuts for ${course.title}.`,
          lessonType: 'video',
          durationSec: 360,
          assetKey: `vault://${course.softwareSlug}/m1-l1`,
          isPreview: true,
          captions: DEFAULT_CAPTIONS,
          resources: [
            { id: `${course.slug}-r1`, title: `${course.softwareName.replace(/\s+/g, '_')}_Starter_Pack.zip`, fileType: 'ZIP', sizeLabel: '42.0 MB' },
          ],
        },
        {
          id: `${course.slug}-l2`,
          moduleId: `${course.slug}-m1`,
          chapterLabel: 'Chapter 1.2',
          title: 'Primary Creative Execution & Timeline Flow',
          description: 'Step-by-step hands-on production lesson covering pacing, structure, and clean finishing.',
          lessonType: 'video',
          durationSec: 480,
          assetKey: `vault://${course.softwareSlug}/m1-l2`,
          isPreview: false,
          captions: DEFAULT_CAPTIONS,
          resources: [
            { id: `${course.slug}-r2`, title: 'Session_Checklist.pdf', fileType: 'PDF', sizeLabel: '1.4 MB' },
          ],
        },
        {
          id: `${course.slug}-l3`,
          moduleId: `${course.slug}-m1`,
          chapterLabel: 'Assignment 1.3',
          title: `Practical Lab: ${course.softwareName} Deliverable`,
          description: 'Download the raw asset bundle and complete the structured module practical task.',
          lessonType: 'assignment',
          durationSec: 300,
          assetKey: `vault://${course.softwareSlug}/m1-task`,
          isPreview: false,
          captions: [],
          resources: [
            { id: `${course.slug}-r3`, title: 'Raw_Footage_Sample_Pack.zip', fileType: 'ZIP', sizeLabel: '185 MB' },
          ],
        },
      ],
    },
    {
      id: `${course.slug}-m2`,
      title: 'Module 02 // Commercial Polish & Live Critique',
      lessons: [
        {
          id: `${course.slug}-l4`,
          moduleId: `${course.slug}-m2`,
          chapterLabel: 'Live Class 2.1',
          title: 'Mentor Live Breakdown Recording',
          description: 'Full recorded weekend workshop inspecting student deliverables and answering live workflow questions.',
          lessonType: 'live_recording',
          durationSec: 720,
          assetKey: `vault://${course.softwareSlug}/m2-live`,
          isPreview: false,
          captions: DEFAULT_CAPTIONS,
          resources: [],
        },
      ],
    },
  ];
}

export function getLmsCurriculum(courseSlug: string): LmsCourseCurriculum | null {
  const course = COURSES.find((c) => c.slug === courseSlug) ?? COURSES[0];
  if (!course) return null;

  const modules = buildCourseModules(course);
  const totalDurationSec = modules
    .flatMap((m) => m.lessons)
    .reduce((acc, item) => acc + item.durationSec, 0);

  return {
    course,
    totalDurationSec,
    modules,
  };
}
