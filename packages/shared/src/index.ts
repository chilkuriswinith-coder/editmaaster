export const BRAND = {
  name: 'THE 2BHK VERSE',
  shortName: '2BHK VERSE',
  campaignTitle: 'NEW YEAR. NEW SKILL.',
  tagline: 'CREATE. LEARN. MASTER.',
  description:
    'A next-generation 3D creative learning universe for video editors, motion designers, graphic designers, and digital creators.',
  supportEmail: 'studio@the2bhkverse.com',
} as const;

export const ROLES = {
  STUDENT: 'student',
  INSTRUCTOR: 'instructor',
  OWNER_ADMIN: 'owner_admin',
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];

export type ThemeId = 'electric_purple' | 'cyber_blue' | 'chartreuse' | 'orange';

export interface SoftwareTrackMeta {
  slug: string;
  name: string;
  shortCode: string;
  discipline: string;
  tagline: string;
  accentHex: string;
}

export const SOFTWARE_TRACKS: readonly SoftwareTrackMeta[] = [
  {
    slug: 'adobe-premiere-pro',
    name: 'Adobe Premiere Pro',
    shortCode: 'PR',
    discipline: 'Non-Linear Editing',
    tagline: 'Narrative rhythm, multicam pacing & broadcast finishing.',
    accentHex: '#A855F7',
  },
  {
    slug: 'adobe-after-effects',
    name: 'Adobe After Effects',
    shortCode: 'AE',
    discipline: 'Motion Graphics & VFX',
    tagline: 'Kinetic typography, 3D cameras, speed graphs & compositing.',
    accentHex: '#818CF8',
  },
  {
    slug: 'adobe-photoshop',
    name: 'Adobe Photoshop',
    shortCode: 'PS',
    discipline: 'Visual Design & Retouching',
    tagline: 'Key art, high-CTR thumbnails & matte composite imagery.',
    accentHex: '#38BDF8',
  },
  {
    slug: 'adobe-illustrator',
    name: 'Adobe Illustrator',
    shortCode: 'AI',
    discipline: 'Vector Architecture',
    tagline: 'Modular brand systems, custom logotypes & motion-ready vectors.',
    accentHex: '#FB923C',
  },
  {
    slug: 'davinci-resolve',
    name: 'DaVinci Resolve',
    shortCode: 'DR',
    discipline: 'Color Grading & Fusion',
    tagline: 'Node-based color pipelines, film emulation & HDR finishing.',
    accentHex: '#F43F5E',
  },
  {
    slug: 'adobe-audition',
    name: 'Adobe Audition',
    shortCode: 'AU',
    discipline: 'Sound Design & Mixing',
    tagline: 'Dialogue sculpting, spatial foley & loudness-compliant mastering.',
    accentHex: '#2DD4BF',
  },
  {
    slug: 'blender',
    name: 'Blender',
    shortCode: 'BL',
    discipline: '3D Worlds & Shaders',
    tagline: 'Hard-surface lookdev, procedural shaders & camera choreography.',
    accentHex: '#F97316',
  },
  {
    slug: 'capcut',
    name: 'CapCut',
    shortCode: 'CC',
    discipline: 'Rapid Social Storycraft',
    tagline: 'High-retention short-form pacing, beat sync & creator workflows.',
    accentHex: '#D9FF00',
  },
] as const;

export interface NavLinkItem {
  label: string;
  href: string;
  description?: string;
  badge?: string;
}

export interface NavCategoryGroup {
  id: string;
  label: string;
  items: NavLinkItem[];
}

export const PUBLIC_NAV_GROUPS: readonly NavCategoryGroup[] = [
  {
    id: 'discover',
    label: 'Discover',
    items: [
      { label: 'Home Universe', href: '/', description: 'Interactive 3D creative studio overview' },
      { label: 'Explore Courses', href: '/explore', description: 'Curated tracks across all skill levels' },
      { label: 'About THE 2BHK VERSE', href: '/about', description: 'Studio philosophy, methodology & craft' },
    ],
  },
  {
    id: 'learn',
    label: 'Learn',
    items: [
      { label: 'All Courses', href: '/courses', description: 'Structured studio & masterclass cohorts' },
      { label: 'Software Categories', href: '/software', description: '8 specialized creative software tracks' },
      { label: 'Instructors', href: '/instructors', description: 'Working directors, colorists & motion leads' },
    ],
  },
  {
    id: 'create',
    label: 'Create',
    items: [
      { label: 'Assignments', href: '/assignments', description: 'Real raw footage & production briefs' },
      { label: 'Creative Challenges', href: '/challenges', description: 'Monthly edit battles & leaderboards', badge: 'LIVE' },
      { label: 'Student Workspace', href: '/student', description: 'Active courses, progress & AI tutor' },
    ],
  },
  {
    id: 'win',
    label: 'Win & Connect',
    items: [
      { label: 'Giveaways', href: '/giveaways', description: 'LUT packs, presets, rigs & mentorship drops' },
      { label: 'Community & Creators', href: '/community', description: 'Showcases, critiques & creator reels' },
      { label: 'Contact Studio', href: '/contact', description: 'Partnerships, team seats & inquiries' },
    ],
  },
] as const;
