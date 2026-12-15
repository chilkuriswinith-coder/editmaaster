import { SOFTWARE_TRACKS, type SoftwareTrackMeta } from '@2bhk/shared';

export const SAMPLE_DATA_NOTICE =
  'Sample Studio Catalog — Manageable dynamically from the Owner Control Centre in Phases 10–11.';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface InstructorProfile {
  slug: string;
  name: string;
  role: string;
  studioTag: string;
  bio: string;
  specialties: string[];
  studentsCount: number;
  coursesCount: number;
  rating: number;
  accentHex: string;
}

export interface CourseLessonStub {
  id: string;
  title: string;
  duration: string;
  type: 'video' | 'assignment' | 'live';
  freePreview?: boolean;
}

export interface CourseModuleStub {
  id: string;
  title: string;
  duration: string;
  lessons: CourseLessonStub[];
}

export interface CourseReviewStub {
  id: string;
  author: string;
  handle: string;
  rating: number;
  date: string;
  body: string;
}

export interface CourseItem {
  slug: string;
  title: string;
  subtitle: string;
  softwareSlug: string;
  softwareName: string;
  level: SkillLevel;
  duration: string;
  modulesCount: number;
  lessonsCount: number;
  instructorSlug: string;
  rating: number;
  reviewsCount: number;
  enrollmentsCount: number;
  priceInr: number;
  anchorPriceInr: number;
  featured?: boolean;
  trending?: boolean;
  language: string;
  accentHex: string;
  coverPattern: 'timeline' | 'keyframes' | 'nodes' | 'mesh' | 'waveform' | 'grid';
  deliverables: string[];
  curriculum: CourseModuleStub[];
  reviews: CourseReviewStub[];
}

export interface AssignmentPreview {
  id: string;
  title: string;
  software: string;
  level: SkillLevel;
  deadlineLabel: string;
  assetSize: string;
  brief: string;
  criteria: string[];
}

export interface GiveawayItem {
  id: string;
  title: string;
  category: string;
  prizeSummary: string;
  endsAtLabel: string;
  eligibility: string;
  entriesCount: number;
  status: 'OPEN' | 'CLOSING SOON' | 'ANNOUNCED';
}

export interface ChallengeItem {
  id: string;
  title: string;
  category: string;
  prizePool: string;
  endsIn: string;
  submissionsCount: number;
  brief: string;
  votingOpen: boolean;
}

export interface ShowcaseWorkItem {
  id: string;
  title: string;
  creator: string;
  handle: string;
  software: string;
  likes: number;
  duration: string;
  accentHex: string;
}

export interface SoftwareDetailExtended extends SoftwareTrackMeta {
  intro: string;
  learningPath: { level: SkillLevel; milestone: string }[];
  relatedSlugs: string[];
}

export const INSTRUCTORS: readonly InstructorProfile[] = [
  {
    slug: 'aarav-menon',
    name: 'Aarav Menon',
    role: 'Lead Commercial Colorist & Finishing Director',
    studioTag: '10-BIT LAB // MUMBAI',
    bio: 'Color graded 90+ commercial campaigns, music videos, and OTT documentaries using DaVinci Resolve ACES pipelines.',
    specialties: ['DaVinci Resolve', 'ACES Color Science', 'Film Emulation'],
    studentsCount: 6420,
    coursesCount: 3,
    rating: 4.9,
    accentHex: '#F43F5E',
  },
  {
    slug: 'sana-kapoor',
    name: 'Sana Kapoor',
    role: 'Principal Motion Graphics Designer',
    studioTag: 'KINETIC FRAME // BENGALURU',
    bio: 'Specializes in high-retention documentary typography, Vox-style motion explainers, and expression-driven After Effects rigs.',
    specialties: ['After Effects', 'Kinetic Typography', 'Photoshop'],
    studentsCount: 8910,
    coursesCount: 4,
    rating: 4.9,
    accentHex: '#A855F7',
  },
  {
    slug: 'vikram-rao',
    name: 'Vikramaditya Rao',
    role: '3D Lookdev & Blender Pipeline Supervisor',
    studioTag: 'POLYMESH // HYDERABAD',
    bio: 'Builds stylized 3D product reveals, Cycles volumetric stages, and hybrid 2D/3D commercial compositing workflows.',
    specialties: ['Blender', 'Geometry Nodes', 'Premiere Pro'],
    studentsCount: 4780,
    coursesCount: 3,
    rating: 4.8,
    accentHex: '#F97316',
  },
  {
    slug: 'nisha-verma',
    name: 'Nisha Verma',
    role: 'Story Editor & Audio Architect',
    studioTag: 'CUT & PULSE // DELHI',
    bio: 'Known for razor-sharp pacing, spatial sound layering in Adobe Audition, and creator-economy retention frameworks.',
    specialties: ['Premiere Pro', 'Adobe Audition', 'CapCut', 'Illustrator'],
    studentsCount: 7340,
    coursesCount: 4,
    rating: 4.8,
    accentHex: '#38BDF8',
  },
];

export const SOFTWARE_EXTENDED: readonly SoftwareDetailExtended[] = SOFTWARE_TRACKS.map(
  (track) => {
    const map: Record<
      string,
      {
        intro: string;
        learningPath: { level: SkillLevel; milestone: string }[];
        relatedSlugs: string[];
      }
    > = {
      'adobe-premiere-pro': {
        intro:
          'Master frame-accurate story assembly, proxy ingest, multicam syncing, Lumetri speed grades, and client-ready broadcast exports.',
        learningPath: [
          { level: 'Beginner', milestone: '3-Point Editing, Shortcuts & Clean Timeline Hygiene' },
          { level: 'Intermediate', milestone: 'Pacing Hooks, Speed Ramping & J/L-Cut Rhythm' },
          { level: 'Advanced', milestone: 'Dynamic Link Round-Tripping & Commercial Mastering' },
        ],
        relatedSlugs: ['adobe-after-effects', 'adobe-audition', 'davinci-resolve'],
      },
      'adobe-after-effects': {
        intro:
          'Engineer expressive speed graphs, 3D camera rigs, procedural text animators, matte transitions, and documentary motion breakdowns.',
        learningPath: [
          { level: 'Beginner', milestone: 'Keyframes, Easy Ease & Shape Layer Fundamentals' },
          { level: 'Intermediate', milestone: 'Value/Speed Graphs, Null Rigs & Track Mattes' },
          { level: 'Advanced', milestone: '3D Cameras, Expressions & Vox-Style Storytelling' },
        ],
        relatedSlugs: ['adobe-premiere-pro', 'adobe-illustrator', 'blender'],
      },
      'adobe-photoshop': {
        intro:
          'Design cinematic key art, magnetic high-CTR thumbnails, photo-bashed title plates, and layered textures prepped for 3D parallax.',
        learningPath: [
          { level: 'Beginner', milestone: 'Selections, Layer Masks & Non-Destructive Adjustments' },
          { level: 'Intermediate', milestone: 'Rim Lighting Paintovers & Depth Compositing' },
          { level: 'Advanced', milestone: 'Key Art Campaigns & 2.5D Parallax Plate Separation' },
        ],
        relatedSlugs: ['adobe-illustrator', 'adobe-after-effects', 'blender'],
      },
      'adobe-illustrator': {
        intro:
          'Build crisp modular vector systems, custom kinetic logotypes, infographics, and clean layered SVG/AI rigs built for motion import.',
        learningPath: [
          { level: 'Beginner', milestone: 'Pen Tool Precision, Pathfinder & Grid Geometry' },
          { level: 'Intermediate', milestone: 'Editorial Icon Systems & Custom Typography Marks' },
          { level: 'Advanced', milestone: 'Motion-Prepped Layered Vectors & Brand Toolkits' },
        ],
        relatedSlugs: ['adobe-after-effects', 'adobe-photoshop'],
      },
      'davinci-resolve': {
        intro:
          'Build disciplined serial/parallel node trees, manage wide-gamut LOG footage in ACES/CST, dial organic halation, and grade hero skin tones.',
        learningPath: [
          { level: 'Beginner', milestone: 'Primary Wheels, Scopes & Color Management Setup' },
          { level: 'Intermediate', milestone: 'Power Windows, Qualifiers & Shot Matching' },
          { level: 'Advanced', milestone: 'ACEScct Look Development, Film Print & Fusion VFX' },
        ],
        relatedSlugs: ['adobe-premiere-pro', 'adobe-audition'],
      },
      'adobe-audition': {
        intro:
          'Transform flat dialogue into broadcast-grade cinema mixes with spectral noise repair, parametric EQ, multi-bus foley, and -14 LUFS mastering.',
        learningPath: [
          { level: 'Beginner', milestone: 'Dialogue Cleanup, De-Noise & Gain Staging' },
          { level: 'Intermediate', milestone: 'Whooshes, Risers & Multi-Track Bed Ducking' },
          { level: 'Advanced', milestone: 'Spectral Repair & Broadcast Loudness Mastering' },
        ],
        relatedSlugs: ['adobe-premiere-pro', 'davinci-resolve'],
      },
      blender: {
        intro:
          'Create futuristic hard-surface scenes, glass/chrome lookdev shaders, procedural geometry nodes, and render passes ready for composite finishing.',
        learningPath: [
          { level: 'Beginner', milestone: 'Viewport Navigation, Modeling & Lighting Basics' },
          { level: 'Intermediate', milestone: 'Shader Nodes, Product Turntables & Camera Rigs' },
          { level: 'Advanced', milestone: 'Geometry Nodes, Cycles Multipass & AE Compositing' },
        ],
        relatedSlugs: ['adobe-after-effects', 'adobe-photoshop'],
      },
      capcut: {
        intro:
          'Ship high-retention Reels, Shorts, and creator brand edits fast with rhythm-locked beat cuts, dynamic captions, and clean mobile-desktop sync.',
        learningPath: [
          { level: 'Beginner', milestone: 'Desktop Timeline Flow, Beat Sync & Keyframe Zooms' },
          { level: 'Intermediate', milestone: 'Retention Hook Visuals & Kinetic Caption Styling' },
          { level: 'Advanced', milestone: 'Custom Compound Clips & Multi-Platform Batching' },
        ],
        relatedSlugs: ['adobe-premiere-pro', 'adobe-audition'],
      },
    };

    const details = map[track.slug] ?? {
      intro: track.tagline,
      learningPath: [
        { level: 'Beginner', milestone: 'Core Interface & First Cut' },
        { level: 'Intermediate', milestone: 'Real Client Workflow' },
        { level: 'Advanced', milestone: 'Production Finishing' },
      ],
      relatedSlugs: [],
    };

    return {
      ...track,
      ...details,
    };
  }
);

export const COURSES: readonly CourseItem[] = [
  {
    slug: 'after-effects-kinetic-masterclass',
    title: 'After Effects Motion & Kinetic Masterclass',
    subtitle:
      'From zero keyframes to Vox-style documentary breakdowns, speed graphs, 3D cameras, and expression rigs.',
    softwareSlug: 'adobe-after-effects',
    softwareName: 'Adobe After Effects',
    level: 'Intermediate',
    duration: '9h 40m',
    modulesCount: 6,
    lessonsCount: 34,
    instructorSlug: 'sana-kapoor',
    rating: 4.9,
    reviewsCount: 418,
    enrollmentsCount: 3120,
    priceInr: 6999,
    anchorPriceInr: 12999,
    featured: true,
    trending: true,
    language: 'English',
    accentHex: '#A855F7',
    coverPattern: 'keyframes',
    deliverables: [
      'Studio Quality 4K Lectures',
      'Weekly Live Breakdowns',
      'Raw Project AEPs & Fonts',
      '6 Graded Production Briefs',
    ],
    curriculum: [
      {
        id: 'mod-1',
        title: '01 // Speed Graph Physics & Easing Law',
        duration: '1h 35m',
        lessons: [
          { id: 'l-1', title: 'Introduction to Motion Inertia', duration: '14:20', type: 'video', freePreview: true },
          { id: 'l-2', title: 'Text Animators & Per-Character Tracking', duration: '22:10', type: 'video', freePreview: true },
          { id: 'l-3', title: 'Assignment 01: Kinetic Cold Open', duration: 'Brief', type: 'assignment' },
        ],
      },
      {
        id: 'mod-2',
        title: '02 // 3D Cameras, Null Objects & Parallax',
        duration: '2h 15m',
        lessons: [
          { id: 'l-4', title: 'Two-Node Camera Rig Architecture', duration: '28:40', type: 'video' },
          { id: 'l-5', title: 'Vox-Style Map & UI Documentaries', duration: '36:15', type: 'video' },
          { id: 'l-6', title: 'Live Critique Recording: Camera Moves', duration: '48:00', type: 'live' },
        ],
      },
    ],
    reviews: [
      {
        id: 'rev-1',
        author: 'Rohan Kulkarni',
        handle: '@rohan.cuts',
        rating: 5,
        date: '2026-11-18',
        body: 'The speed graph breakdown completely changed how my motion curves feel. Landed my first SaaS launch reel client two weeks after Module 2.',
      },
      {
        id: 'rev-2',
        author: 'Meera Nair',
        handle: '@meeramotion',
        rating: 5,
        date: '2026-11-29',
        body: 'Cleanest curriculum structure—every lesson includes downloadable AEP starter rigs.',
      },
    ],
  },
  {
    slug: 'premiere-pro-cinema-cut',
    title: 'Premiere Pro: Commercial Pacing & Story Craft',
    subtitle:
      'Build airtight editing instincts, rhythmic J/L cuts, proxy workflows, and high-retention narrative pacing.',
    softwareSlug: 'adobe-premiere-pro',
    softwareName: 'Adobe Premiere Pro',
    level: 'Beginner',
    duration: '7h 40m',
    modulesCount: 5,
    lessonsCount: 28,
    instructorSlug: 'nisha-verma',
    rating: 4.9,
    reviewsCount: 526,
    enrollmentsCount: 4290,
    priceInr: 4999,
    anchorPriceInr: 8999,
    featured: true,
    trending: true,
    language: 'English',
    accentHex: '#C084FC',
    coverPattern: 'timeline',
    deliverables: [
      '4K Camera-Original Practice Cuts',
      'Custom Keyboard Map Pack',
      'Sound SFX Starter Library',
      'Verified Course Certificate',
    ],
    curriculum: [
      {
        id: 'mod-p1',
        title: '01 // Ingest, Proxies & Speed Keyboard',
        duration: '1h 20m',
        lessons: [
          { id: 'lp-1', title: 'Zero-Lag Proxy Pipeline Setup', duration: '12:45', type: 'video', freePreview: true },
          { id: 'lp-2', title: 'Three-Point Editing Without the Mouse', duration: '19:30', type: 'video' },
        ],
      },
      {
        id: 'mod-p2',
        title: '02 // Retention Pacing & Sound Hooks',
        duration: '1h 55m',
        lessons: [
          { id: 'lp-3', title: 'Cutting on Breath, Action & Impact', duration: '24:10', type: 'video' },
          { id: 'lp-4', title: 'Assignment 01: 60s Brand Sizzle Cut', duration: 'Brief', type: 'assignment' },
        ],
      },
    ],
    reviews: [
      {
        id: 'rev-p1',
        author: 'Kabir Sharma',
        handle: '@kabirframes',
        rating: 5,
        date: '2026-12-01',
        body: 'Cut my edit assembly time in half using the pancake timeline and custom shortcut map.',
      },
    ],
  },
  {
    slug: 'davinci-resolve-aces-color',
    title: 'DaVinci Resolve: ACES Color Grading & Lookdev',
    subtitle:
      'Master node trees, scopes, halation, film print emulation, and Fusion clean-plate compositing.',
    softwareSlug: 'davinci-resolve',
    softwareName: 'DaVinci Resolve',
    level: 'Advanced',
    duration: '11h 10m',
    modulesCount: 7,
    lessonsCount: 38,
    instructorSlug: 'aarav-menon',
    rating: 5.0,
    reviewsCount: 309,
    enrollmentsCount: 2140,
    priceInr: 8999,
    anchorPriceInr: 15999,
    trending: true,
    language: 'English',
    accentHex: '#F43F5E',
    coverPattern: 'nodes',
    deliverables: [
      'ARRI & RED LOG Footage Packs',
      '18 Custom PowerGrades & DCTLs',
      'Live Grading Feedback Sessions',
      'Portfolio Color Reel Audit',
    ],
    curriculum: [
      {
        id: 'mod-d1',
        title: '01 // Color Science, CST & Node Architecture',
        duration: '2h 05m',
        lessons: [
          { id: 'ld-1', title: 'Understanding DaVinci Wide Gamut', duration: '21:15', type: 'video', freePreview: true },
          { id: 'ld-2', title: 'Building a Repeatable Fixed Node Tree', duration: '29:00', type: 'video' },
        ],
      },
    ],
    reviews: [
      {
        id: 'rev-d1',
        author: 'Devika Joshi',
        handle: '@devika.color',
        rating: 5,
        date: '2026-11-24',
        body: 'Real LOG camera footage + honest critique on vectorscope skin lines makes this unmatched.',
      },
    ],
  },
  {
    slug: 'blender-3d-lookdev-motion',
    title: 'Blender 3D Worlds, Shaders & Product Reveals',
    subtitle:
      'Model sleek hard-surface props, craft chrome/glass lookdev, and animate dramatic studio camera moves.',
    softwareSlug: 'blender',
    softwareName: 'Blender',
    level: 'Intermediate',
    duration: '12h 30m',
    modulesCount: 6,
    lessonsCount: 40,
    instructorSlug: 'vikram-rao',
    rating: 4.9,
    reviewsCount: 287,
    enrollmentsCount: 1960,
    priceInr: 7999,
    anchorPriceInr: 14999,
    trending: true,
    language: 'English',
    accentHex: '#F97316',
    coverPattern: 'mesh',
    deliverables: [
      'Blender Studio Lighting Rigs',
      'Procedural Metallic Shader Pack',
      'Cryptomatte EXR -> AE Workflow',
      'Capstone Product Film Critique',
    ],
    curriculum: [
      {
        id: 'mod-b1',
        title: '01 // Hard-Surface Modeling & Bevel Discipline',
        duration: '2h 40m',
        lessons: [
          { id: 'lb-1', title: 'Sub-D Topology for Commercial Props', duration: '26:00', type: 'video', freePreview: true },
        ],
      },
    ],
    reviews: [],
  },
  {
    slug: 'photoshop-key-art-thumbnails',
    title: 'Photoshop: Key Art, Matte & High-CTR Design',
    subtitle:
      'Construct dramatic poster compositions, custom lighting paintovers, and layered 2.5D motion plates.',
    softwareSlug: 'adobe-photoshop',
    softwareName: 'Adobe Photoshop',
    level: 'Beginner',
    duration: '5h 50m',
    modulesCount: 4,
    lessonsCount: 22,
    instructorSlug: 'sana-kapoor',
    rating: 4.8,
    reviewsCount: 364,
    enrollmentsCount: 2840,
    priceInr: 3999,
    anchorPriceInr: 7499,
    language: 'English',
    accentHex: '#38BDF8',
    coverPattern: 'grid',
    deliverables: ['Layered PSD Breakdowns', 'Rim-Light Brush Set', 'Thumbnail Psychology Guide'],
    curriculum: [],
    reviews: [],
  },
  {
    slug: 'illustrator-vector-motion-systems',
    title: 'Illustrator: Modular Brand & Motion Vectors',
    subtitle:
      'Craft geometric logos, UI HUD elements, and cleanly separated AI layers ready for After Effects.',
    softwareSlug: 'adobe-illustrator',
    softwareName: 'Adobe Illustrator',
    level: 'Intermediate',
    duration: '6h 15m',
    modulesCount: 4,
    lessonsCount: 24,
    instructorSlug: 'nisha-verma',
    rating: 4.8,
    reviewsCount: 192,
    enrollmentsCount: 1580,
    priceInr: 4499,
    anchorPriceInr: 7999,
    language: 'English',
    accentHex: '#FB923C',
    coverPattern: 'grid',
    deliverables: ['Vector Grid Templates', 'Overlord/AE Prep Checklist', 'Brand Deck Files'],
    curriculum: [],
    reviews: [],
  },
  {
    slug: 'audition-spatial-sound-design',
    title: 'Adobe Audition: Cinematic Sound Design & Mix',
    subtitle:
      'Clean harsh room reverb, sculpt punchy SFX risers, balance dialogue beds, and master to broadcast specs.',
    softwareSlug: 'adobe-audition',
    softwareName: 'Adobe Audition',
    level: 'Advanced',
    duration: '5h 10m',
    modulesCount: 4,
    lessonsCount: 19,
    instructorSlug: 'nisha-verma',
    rating: 4.9,
    reviewsCount: 175,
    enrollmentsCount: 1410,
    priceInr: 4999,
    anchorPriceInr: 8999,
    language: 'English',
    accentHex: '#2DD4BF',
    coverPattern: 'waveform',
    deliverables: ['Raw Multitrack Dialogue Stems', '120+ Custom Foley SFX', 'LUFS Mastering Presets'],
    curriculum: [],
    reviews: [],
  },
  {
    slug: 'capcut-viral-creator-workflow',
    title: 'CapCut Pro: High-Retention Short-Form Studio',
    subtitle:
      'Engineer scroll-stopping first 3 seconds, dynamic beat transitions, and scalable creator retainer pipelines.',
    softwareSlug: 'capcut',
    softwareName: 'CapCut',
    level: 'Beginner',
    duration: '4h 25m',
    modulesCount: 3,
    lessonsCount: 18,
    instructorSlug: 'nisha-verma',
    rating: 4.8,
    reviewsCount: 612,
    enrollmentsCount: 5180,
    priceInr: 2999,
    anchorPriceInr: 5999,
    trending: true,
    language: 'English',
    accentHex: '#D9FF00',
    coverPattern: 'timeline',
    deliverables: ['Short-Form Hook Vault', 'Beat-Sync Project Templates', 'Client Retainer Playbook'],
    curriculum: [],
    reviews: [],
  },
];

export const LATEST_ASSIGNMENTS: readonly AssignmentPreview[] = [
  {
    id: 'assign-1',
    title: '60s Documentary Cold Open — Kinetic Type & Sound',
    software: 'After Effects + Audition',
    level: 'Intermediate',
    deadlineLabel: 'Closes in 5 Days',
    assetSize: '1.4 GB Raw Pack',
    brief: 'Cut a tension-building opening hook using provided voiceover stems, archival plates, and speed-graph typography.',
    criteria: ['Pacing & Hook Timing (35%)', 'Graph Easing Quality (35%)', 'Mix Loudness -14 LUFS (30%)'],
  },
  {
    id: 'assign-2',
    title: 'Neon Night Lookdev — ARRI LogC3 Grade',
    software: 'DaVinci Resolve',
    level: 'Advanced',
    deadlineLabel: 'Closes in 9 Days',
    assetSize: '2.8 GB ProRes4444',
    brief: 'Balance mixed tungsten/neon streetlights while protecting natural skin tone vectors on the scopes.',
    criteria: ['Skin Tone Vector Accuracy (40%)', 'Halation Restraint (30%)', 'Shot-to-Shot Continuity (30%)'],
  },
  {
    id: 'assign-3',
    title: '3D Glass Headphones Turntable Reveal',
    software: 'Blender',
    level: 'Intermediate',
    deadlineLabel: 'Closes in 12 Days',
    assetSize: '420 MB Base Mesh',
    brief: 'Light and shade an existing hard-surface model using anodized titanium and rim reflections.',
    criteria: ['Lighting Separation (40%)', 'Material Realism (35%)', 'Camera Ease Curve (25%)'],
  },
];

export const GIVEAWAY_DROPS: readonly GiveawayItem[] = [
  {
    id: 'give-1',
    title: 'THE 2BHK VERSE Film Halation & 35mm LUT Vault',
    category: 'LUT Packs',
    prizeSummary: '42 Production-Tested Rec.709 & ACES Film LUTs + Grain Scans',
    endsAtLabel: 'Draws Dec 24 · 20:00 IST',
    eligibility: 'Registered Community Members (1 Entry Max)',
    entriesCount: 1482,
    status: 'OPEN',
  },
  {
    id: 'give-2',
    title: 'Kinetic Title & UI HUD MOGRT Bundle v3',
    category: 'Motion Graphics Templates',
    prizeSummary: '65 Modular Premiere Pro & After Effects Motion Presets',
    endsAtLabel: 'Draws Dec 28 · 20:00 IST',
    eligibility: 'Students with 1+ Completed Lesson',
    entriesCount: 934,
    status: 'CLOSING SOON',
  },
  {
    id: 'give-3',
    title: '1-on-1 Portfolio & Reel Mentorship Session',
    category: 'Creative Mentorship',
    prizeSummary: '60-Minute Live Cut Critique with Sana Kapoor or Aarav Menon',
    endsAtLabel: 'Draws Jan 03 · 19:00 IST',
    eligibility: 'Active Assignment Submitters',
    entriesCount: 618,
    status: 'OPEN',
  },
];

export const CREATIVE_CHALLENGES: readonly ChallengeItem[] = [
  {
    id: 'chal-1',
    title: 'NEW YEAR. NEW CUT. // 30-Second Edit Battle',
    category: 'Commercial Pacing',
    prizePool: '₹50,000 Gear Credit + Pro Cohort Seat',
    endsIn: '8 Days Left',
    submissionsCount: 142,
    brief: 'Re-cut our 4K motorsport raw pack into an explosive 30-second vertical or widescreen teaser.',
    votingOpen: true,
  },
  {
    id: 'chal-2',
    title: 'CHROME & SHADOW // 3D Title Sequence Jam',
    category: '3D & Motion',
    prizePool: 'Blender Studio Add-On Suite + Feature Spot',
    endsIn: '15 Days Left',
    submissionsCount: 89,
    brief: 'Create an original 12-second title card using Blender + After Effects composite passes.',
    votingOpen: true,
  },
];

export const STUDENT_SHOWCASE: readonly ShowcaseWorkItem[] = [
  {
    id: 'work-1',
    title: 'Midnight Drift — Commercial Spec Cut',
    creator: 'Arjun Deshmukh',
    handle: '@arjun.edits',
    software: 'Premiere Pro + Resolve',
    likes: 342,
    duration: '00:48',
    accentHex: '#A855F7',
  },
  {
    id: 'work-2',
    title: 'Spatial Synth — Procedural 3D Reveal',
    creator: 'Tanya Bose',
    handle: '@tanya3d',
    software: 'Blender + After Effects',
    likes: 289,
    duration: '00:24',
    accentHex: '#38BDF8',
  },
  {
    id: 'work-3',
    title: 'Tokyo Neon — ACES Grade Study',
    creator: 'Ishan Malhotra',
    handle: '@ishan.color',
    software: 'DaVinci Resolve',
    likes: 411,
    duration: '01:05',
    accentHex: '#F43F5E',
  },
  {
    id: 'work-4',
    title: 'Creator Economy — Documentary Hook',
    creator: 'Riya Sen',
    handle: '@riyasen.motion',
    software: 'After Effects + Audition',
    likes: 267,
    duration: '00:55',
    accentHex: '#D9FF00',
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'I joined as a beginner cutting on a laptop. Six weeks later, my graded Premiere + After Effects reel closed a ₹45,000/mo agency retainer.',
    author: 'Pranav Hegde',
    role: 'Freelance Video Editor · Elite Cohort',
  },
  {
    quote:
      'Unlike random YouTube tutorials, downloading real ARRI footage and getting line-by-line mentor notes in the LMS gave me real studio confidence.',
    author: 'Ananya Chatterjee',
    role: 'Junior Colorist · DaVinci Track',
  },
  {
    quote:
      'The motion physics breakdowns and Blender-to-AE compositing modules finally bridged the gap between 3D renders and client-ready edits.',
    author: 'Siddharth Nair',
    role: 'Motion Designer · Ultimate Track',
  },
] as const;

export const MEMBERSHIP_TIERS = [
  {
    id: 'essential',
    name: 'ESSENTIAL',
    anchorPrice: '₹8,999',
    price: '₹4,999',
    gst: '+GST',
    tagline: 'For editors building rock-solid software & story foundations.',
    popular: false,
    ultimate: false,
    features: [
      'Studio-Quality 4K Video Lessons',
      'Weekly 2 Live Breakdown Classes',
      'Full Access to Creator Community',
      'Downloadable Project Starters & Presets',
    ],
  },
  {
    id: 'elite',
    name: 'ELITE',
    anchorPrice: '₹12,999',
    price: '₹6,999',
    gst: '+GST',
    tagline: 'For ambitious creators mastering editing, motion & client craft.',
    popular: true,
    ultimate: false,
    features: [
      'Everything in Essential',
      'Dedicated Mentor Feedback on Assignments',
      'Access to Edit Battles, Challenges & Giveaways',
      'Verified Skill Certificates + Asset Pack (₹5,000 Value)',
    ],
  },
  {
    id: 'ultimate',
    name: 'ULTIMATE',
    anchorPrice: '₹25,000',
    price: '₹14,999',
    gst: '+GST',
    tagline: 'For career-track editors launching studio or freelance careers.',
    popular: false,
    ultimate: true,
    features: [
      'Everything in Elite',
      'Personal Learning Roadmap & 1:1 Progress Manager',
      'Portfolio & Placement Prep Track',
      'Full Pro Asset Vault + AI Co-Pilot Priority',
    ],
  },
] as const;
