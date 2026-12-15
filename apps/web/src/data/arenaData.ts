export type GiveawayCategory =
  | 'Editing Presets'
  | 'LUT Packs'
  | 'Transition Packs'
  | 'Motion Graphics Templates'
  | 'Stock Footage Bundles'
  | 'Creative Mentorship'
  | 'Merchandise';

export interface GiveawayCampaign {
  id: string;
  slug: string;
  title: string;
  category: GiveawayCategory;
  bannerSubtitle: string;
  prizeDetails: string[];
  startsAtIso: string;
  endsAtIso: string;
  eligibilityRules: string;
  maxWinners: number;
  entriesCount: number;
  status: 'OPEN' | 'CLOSING_SOON' | 'COMPLETED';
  seedHash: string;
  winners?: {
    ticketCode: string;
    winnerName: string;
    winnerHandle: string;
    announcedAtLabel: string;
    auditNote: string;
  }[];
}

export interface ChallengeCampaign {
  id: string;
  slug: string;
  title: string;
  category: string;
  themeBrief: string;
  rules: string[];
  prizeSummary: string;
  startsAtIso: string;
  endsAtIso: string;
  votingEnabled: boolean;
  status: 'ACTIVE' | 'COMPLETED';
  winnerTitle?: string;
  winnerCreator?: string;
}

export interface ChallengeSubmissionComment {
  id: string;
  author: string;
  handle: string;
  body: string;
  createdAtLabel: string;
}

export interface ChallengeSubmissionItem {
  id: string;
  challengeId: string;
  title: string;
  creatorName: string;
  creatorUsername: string;
  softwareUsed: string[];
  mediaUrl: string;
  duration: string;
  accentHex: string;
  likes: number;
  votes: number;
  comments: ChallengeSubmissionComment[];
  reportCount: number;
}

export interface CreatorDirectoryProfile {
  username: string;
  displayName: string;
  headline: string;
  location: string;
  primarySoftware: string[];
  bio: string;
  isPublic: boolean;
  awards: string[];
  featuredAccent: string;
}

export const INITIAL_GIVEAWAYS: GiveawayCampaign[] = [
  {
    id: 'give-lut-01',
    slug: 'film-halation-35mm-lut-vault',
    title: 'THE 2BHK VERSE 35mm Film & Halation LUT Vault',
    category: 'LUT Packs',
    bannerSubtitle: 'Studio-calibrated Rec.709 & ACES film print profiles',
    prizeDetails: [
      '42 Rec.709 + ACEScct Creative Film LUTs (.cube)',
      '10 Real 35mm Optical Grain Scans (4K ProRes)',
      'DaVinci Resolve Fixed Node Tree PowerGrades',
    ],
    startsAtIso: '2026-12-01T00:00:00Z',
    endsAtIso: '2026-12-24T20:00:00Z',
    eligibilityRules: 'Open to registered THE 2BHK VERSE accounts. Strictly 1 entry per creator.',
    maxWinners: 25,
    entriesCount: 1482,
    status: 'OPEN',
    seedHash: 'sha256:9f82c1e4...a74d',
  },
  {
    id: 'give-mogrt-02',
    slug: 'kinetic-ui-hud-mogrt-pack',
    title: 'Kinetic Typography & Telemetry MOGRT Bundle v3',
    category: 'Motion Graphics Templates',
    bannerSubtitle: 'Modular lower thirds, counters & editorial callouts',
    prizeDetails: [
      '65 Responsive Premiere Pro & After Effects MOGRTs',
      'Variable Speed-Curve Sliders Built-In',
      'Commercial Project License for Winners',
    ],
    startsAtIso: '2026-12-05T00:00:00Z',
    endsAtIso: '2026-12-28T20:00:00Z',
    eligibilityRules: 'Open to students with at least 1 completed lesson or active cohort pass.',
    maxWinners: 15,
    entriesCount: 934,
    status: 'CLOSING_SOON',
    seedHash: 'sha256:4a10bb29...f12c',
  },
  {
    id: 'give-preset-03',
    slug: 'premiere-speed-ramp-presets',
    title: 'Chrono Speed-Ramp & SFX Transition Presets',
    category: 'Editing Presets',
    bannerSubtitle: 'Instant optical flow velocity presets + riser foley',
    prizeDetails: [
      '30 Premiere Pro Adjustment-Layer Speed Presets',
      '45 Spatial Whoosh & Sub-Drop Audio Stems',
    ],
    startsAtIso: '2026-12-10T00:00:00Z',
    endsAtIso: '2027-01-02T20:00:00Z',
    eligibilityRules: 'Single entry per verified user account.',
    maxWinners: 20,
    entriesCount: 740,
    status: 'OPEN',
    seedHash: 'sha256:7c22de01...8e90',
  },
  {
    id: 'give-trans-04',
    slug: 'seamless-matte-transition-pack',
    title: 'Matte Whip & Film Burn Transition Suite',
    category: 'Transition Packs',
    bannerSubtitle: '4K alpha-channel matte wipes for rapid commercial pacing',
    prizeDetails: [
      '50 ProRes4444 Alpha Film Matte Wipes',
      'AE & Resolve Drag-and-Drop Overlay Timelines',
    ],
    startsAtIso: '2026-12-11T00:00:00Z',
    endsAtIso: '2027-01-05T20:00:00Z',
    eligibilityRules: 'Single entry per user account.',
    maxWinners: 15,
    entriesCount: 512,
    status: 'OPEN',
    seedHash: 'sha256:2d44fa77...3c11',
  },
  {
    id: 'give-stock-05',
    slug: 'neon-cyber-stock-footage-bundle',
    title: 'Obsidian & Neon Cyber B-Roll Stock Bundle',
    category: 'Stock Footage Bundles',
    bannerSubtitle: '4K LOG urban night & studio light-streak clips',
    prizeDetails: [
      '28 Royalty-Free 4K 10-Bit B-Roll Clips',
      'Includes Rec.709 + Original LogC3 Mastering Files',
    ],
    startsAtIso: '2026-12-08T00:00:00Z',
    endsAtIso: '2027-01-06T20:00:00Z',
    eligibilityRules: 'Single entry per verified creator.',
    maxWinners: 10,
    entriesCount: 689,
    status: 'OPEN',
    seedHash: 'sha256:8e12bc9a...14f2',
  },
  {
    id: 'give-mentor-06',
    slug: 'studio-reel-mentorship-drop',
    title: '1-on-1 Director Reel Audit & Mentorship Drop',
    category: 'Creative Mentorship',
    bannerSubtitle: 'Live 60-minute portfolio review with lead studio mentors',
    prizeDetails: [
      '60-Minute Private Cut Critique with Sana Kapoor or Aarav Menon',
      'Personalized 90-Day Career & Pricing Roadmap',
    ],
    startsAtIso: '2026-12-03T00:00:00Z',
    endsAtIso: '2027-01-03T19:00:00Z',
    eligibilityRules: 'Requires at least 1 assignment submission or community showcase entry.',
    maxWinners: 5,
    entriesCount: 618,
    status: 'OPEN',
    seedHash: 'sha256:5b91a033...c84e',
  },
  {
    id: 'give-merch-07',
    slug: '2bhk-verse-founder-edition-hoodie',
    title: 'THE 2BHK VERSE Heavyweight Studio Hoodie + Desk Mat',
    category: 'Merchandise',
    bannerSubtitle: 'Limited Year-End Creator Capsule Drop (Previous Draw Completed)',
    prizeDetails: [
      '420 GSM Obsidian Studio Hoodie (CREATE. LEARN. MASTER.)',
      'Oversized Shortcut-Mapped Editing Desk Mat',
    ],
    startsAtIso: '2026-11-15T00:00:00Z',
    endsAtIso: '2026-12-05T20:00:00Z',
    eligibilityRules: 'Eligible learners across India shipping zones.',
    maxWinners: 3,
    entriesCount: 1120,
    status: 'COMPLETED',
    seedHash: 'sha256:0e88d41c...66ab',
    winners: [
      {
        ticketCode: 'TICKET-2BHK-0419',
        winnerName: 'Arjun Deshmukh',
        winnerHandle: '@arjun.edits',
        announcedAtLabel: 'Dec 06, 2026',
        auditNote: 'Drawn via deterministic CSPRNG index 419 from 1,120 verified entries.',
      },
      {
        ticketCode: 'TICKET-2BHK-0884',
        winnerName: 'Tanya Bose',
        winnerHandle: '@tanya3d',
        announcedAtLabel: 'Dec 06, 2026',
        auditNote: 'Drawn via deterministic CSPRNG index 884 from 1,120 verified entries.',
      },
    ],
  },
];

export const INITIAL_CHALLENGES: ChallengeCampaign[] = [
  {
    id: 'chal-ny-30s',
    slug: 'new-year-new-cut-battle',
    title: 'NEW YEAR. NEW CUT. // 30-Second Edit Battle',
    category: 'Commercial Pacing',
    themeBrief:
      'Cut an explosive 30-second commercial teaser from our motorsport night raw pack using rhythm-locked sound design and bold editorial typography.',
    rules: [
      'Maximum duration strictly 30 seconds (24fps or 60fps)',
      'Must use at least 6 clips from the official raw pack',
      'No uncredited third-party templates allowed',
    ],
    prizeSummary: '₹50,000 Studio Gear Credit + Ultimate Cohort Seat',
    startsAtIso: '2026-12-01T00:00:00Z',
    endsAtIso: '2026-12-28T23:59:00Z',
    votingEnabled: true,
    status: 'ACTIVE',
  },
  {
    id: 'chal-chrome-3d',
    slug: 'chrome-and-shadow-title-jam',
    title: 'CHROME & SHADOW // 3D Title Sequence Jam',
    category: '3D & Motion',
    themeBrief:
      'Design a 12-second futuristic title reveal combining Blender hard-surface lookdev and After Effects kinetic compositing.',
    rules: [
      '10 to 15 seconds runtime at 1080p+',
      'Include software breakdown tags on submission',
    ],
    prizeSummary: 'Pro Shader Pack + Featured Homepage Reel',
    startsAtIso: '2026-12-05T00:00:00Z',
    endsAtIso: '2027-01-10T23:59:00Z',
    votingEnabled: true,
    status: 'ACTIVE',
  },
  {
    id: 'chal-nov-color',
    slug: 'november-aces-night-grade-cup',
    title: 'NOCTURNE // November ACES Color Cup',
    category: 'Color Grading',
    themeBrief: 'Past monthly competition grading 5 mixed-lighting urban street shots.',
    rules: ['DaVinci Resolve or Lumetri workflow'],
    prizeSummary: '1-on-1 Color Mentorship + Verified Winner Badge',
    startsAtIso: '2026-11-01T00:00:00Z',
    endsAtIso: '2026-11-30T23:59:00Z',
    votingEnabled: false,
    status: 'COMPLETED',
    winnerTitle: 'Tokyo Neon — ACES Grade Study',
    winnerCreator: 'Ishan Malhotra (@ishan.color)',
  },
];

export const INITIAL_CHALLENGE_SUBMISSIONS: ChallengeSubmissionItem[] = [
  {
    id: 'csub-1',
    challengeId: 'chal-ny-30s',
    title: 'Midnight Drift — Commercial Spec Cut',
    creatorName: 'Arjun Deshmukh',
    creatorUsername: 'arjun.edits',
    softwareUsed: ['Premiere Pro', 'DaVinci Resolve'],
    mediaUrl: 'https://vimeo.com/example-midnight-drift',
    duration: '00:29',
    accentHex: '#A855F7',
    likes: 342,
    votes: 184,
    reportCount: 0,
    comments: [
      {
        id: 'com-1',
        author: 'Nisha Verma',
        handle: '@nishaverma',
        body: 'That speed ramp into the engine downshift at 00:14 hits super clean!',
        createdAtLabel: '1d ago',
      },
    ],
  },
  {
    id: 'csub-2',
    challengeId: 'chal-ny-30s',
    title: 'Apex Pulse — Sound-First Motorsport Cut',
    creatorName: 'Riya Sen',
    creatorUsername: 'riyasen.motion',
    softwareUsed: ['After Effects', 'Adobe Audition'],
    mediaUrl: 'https://frame.io/example-apex-pulse',
    duration: '00:30',
    accentHex: '#D9FF00',
    likes: 267,
    votes: 162,
    reportCount: 0,
    comments: [],
  },
  {
    id: 'csub-3',
    challengeId: 'chal-chrome-3d',
    title: 'Spatial Synth — Procedural 3D Reveal',
    creatorName: 'Tanya Bose',
    creatorUsername: 'tanya3d',
    softwareUsed: ['Blender', 'After Effects'],
    mediaUrl: 'https://vimeo.com/example-spatial-synth',
    duration: '00:14',
    accentHex: '#38BDF8',
    likes: 289,
    votes: 149,
    reportCount: 0,
    comments: [],
  },
  {
    id: 'csub-4',
    challengeId: 'chal-nov-color',
    title: 'Tokyo Neon — ACES Grade Study',
    creatorName: 'Ishan Malhotra',
    creatorUsername: 'ishan.color',
    softwareUsed: ['DaVinci Resolve'],
    mediaUrl: 'https://frame.io/example-tokyo-neon',
    duration: '01:05',
    accentHex: '#F43F5E',
    likes: 411,
    votes: 230,
    reportCount: 0,
    comments: [],
  },
];

export const INITIAL_CREATORS: CreatorDirectoryProfile[] = [
  {
    username: 'arjun.edits',
    displayName: 'Arjun Deshmukh',
    headline: 'Commercial Trailer Editor & Pacing Specialist',
    location: 'Pune, India',
    primarySoftware: ['Adobe Premiere Pro', 'DaVinci Resolve', 'Adobe Audition'],
    bio: 'Crafting punchy automotive and brand launch teasers with obsessive sound synchronization.',
    isPublic: true,
    awards: ['Founder Merch Draw Winner', 'Top 3 Commercial Edit Battle'],
    featuredAccent: '#A855F7',
  },
  {
    username: 'tanya3d',
    displayName: 'Tanya Bose',
    headline: '3D Motion & Lookdev Artist',
    location: 'Bengaluru, India',
    primarySoftware: ['Blender', 'Adobe After Effects', 'Adobe Photoshop'],
    bio: 'Combining procedural geometry nodes with crisp 2D typographic overlays.',
    isPublic: true,
    awards: ['Chrome & Shadow Finalist'],
    featuredAccent: '#38BDF8',
  },
  {
    username: 'ishan.color',
    displayName: 'Ishan Malhotra',
    headline: 'DI Colorist & Film Emulation Geek',
    location: 'Mumbai, India',
    primarySoftware: ['DaVinci Resolve', 'Adobe Premiere Pro'],
    bio: 'Focused on wide-gamut LOG pipelines, organic print curves, and skin tone fidelity.',
    isPublic: true,
    awards: ['November ACES Color Cup Winner'],
    featuredAccent: '#F43F5E',
  },
  {
    username: 'riyasen.motion',
    displayName: 'Riya Sen',
    headline: 'Documentary Motion & Sound Designer',
    location: 'Kolkata, India',
    primarySoftware: ['Adobe After Effects', 'Adobe Illustrator', 'Adobe Audition'],
    bio: 'Turning dense scripts into kinetic visual explainers.',
    isPublic: true,
    awards: ['Featured Student Showcase'],
    featuredAccent: '#D9FF00',
  },
];
