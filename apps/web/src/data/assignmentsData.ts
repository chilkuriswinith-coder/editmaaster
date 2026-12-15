import type { SkillLevel } from './catalog';

export interface AssignmentResource {
  id: string;
  title: string;
  fileType: string;
  sizeLabel: string;
}

export interface EvaluationCriterion {
  id: string;
  label: string;
  weightPercent: number;
}

export interface AssignmentRecord {
  id: string;
  courseSlug: string;
  courseTitle: string;
  software: string;
  level: SkillLevel;
  title: string;
  instructions: string;
  dueAtIso: string;
  maxScore: number;
  resources: AssignmentResource[];
  criteria: EvaluationCriterion[];
}

export type SubmissionStatus =
  | 'submitted'
  | 'in_review'
  | 'revision_requested'
  | 'graded';

export interface SubmissionRecord {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  studentHandle: string;
  portfolioUrl?: string;
  uploadedFileName?: string;
  uploadedFileSizeLabel?: string;
  studentNotes: string;
  status: SubmissionStatus;
  score: number | null;
  instructorFeedback?: string;
  criteriaScores?: Record<string, number>;
  submittedAtIso: string;
  reviewedAtIso?: string;
}

export const INITIAL_ASSIGNMENTS: AssignmentRecord[] = [
  {
    id: 'assign-ae-01',
    courseSlug: 'after-effects-kinetic-masterclass',
    courseTitle: 'After Effects Motion & Kinetic Masterclass',
    software: 'After Effects + Audition',
    level: 'Intermediate',
    title: '60s Documentary Cold Open — Kinetic Type & Sound',
    instructions:
      'Cut and animate a high-tension 60-second opening sequence using the provided archival stills, voiceover stem, and brand palette. Focus on speed-graph easing curves, subtle camera drift, and clean -14 LUFS dialogue ducking.',
    dueAtIso: '2026-12-20T23:59:00Z',
    maxScore: 100,
    resources: [
      { id: 'ar-1', title: 'Doc_Cold_Open_VO_Stems.zip', fileType: 'ZIP (WAV)', sizeLabel: '148 MB' },
      { id: 'ar-2', title: 'Archival_Plates_4K_TIFF.zip', fileType: 'ZIP (TIFF)', sizeLabel: '620 MB' },
      { id: 'ar-3', title: 'Brand_Typography_Grid.aep', fileType: 'AEP', sizeLabel: '14 MB' },
    ],
    criteria: [
      { id: 'crit-1', label: 'Pacing & Hook Timing', weightPercent: 35 },
      { id: 'crit-2', label: 'Speed Graph Easing Quality', weightPercent: 35 },
      { id: 'crit-3', label: 'Dialogue & Mix Clarity (-14 LUFS)', weightPercent: 30 },
    ],
  },
  {
    id: 'assign-dr-02',
    courseSlug: 'davinci-resolve-aces-color',
    courseTitle: 'DaVinci Resolve: ACES Color Grading & Lookdev',
    software: 'DaVinci Resolve',
    level: 'Advanced',
    title: 'Neon Night Lookdev — ARRI LogC3 Grade',
    instructions:
      'Build an ACEScct fixed node tree for the 6 provided ARRI Alexa Mini LogC3 night exterior shots. Maintain natural skin tone vectors while dialing controlled halation around practical neon signage.',
    dueAtIso: '2026-12-24T23:59:00Z',
    maxScore: 100,
    resources: [
      { id: 'ar-4', title: 'ARRI_LogC3_Night_6Shots.zip', fileType: 'ZIP (ProRes4444)', sizeLabel: '2.8 GB' },
      { id: 'ar-5', title: 'Fixed_Node_Tree_Reference.pdf', fileType: 'PDF', sizeLabel: '3.2 MB' },
    ],
    criteria: [
      { id: 'crit-4', label: 'Skin Tone Vector Accuracy', weightPercent: 40 },
      { id: 'crit-5', label: 'Halation & Highlight Roll-off', weightPercent: 30 },
      { id: 'crit-6', label: 'Shot-to-Shot Continuity', weightPercent: 30 },
    ],
  },
  {
    id: 'assign-bl-03',
    courseSlug: 'blender-3d-lookdev-motion',
    courseTitle: 'Blender 3D Worlds, Shaders & Product Reveals',
    software: 'Blender',
    level: 'Intermediate',
    title: '3D Glass Headphones Turntable Reveal',
    instructions:
      'Shade and light the provided studio headphone mesh using anisotropic titanium metals, transmissive glass earcups, and a 3-point rim lighting rig. Export a 10-second 1080p turntable pass.',
    dueAtIso: '2026-12-29T23:59:00Z',
    maxScore: 100,
    resources: [
      { id: 'ar-6', title: 'Studio_Headphones_BaseMesh.blend', fileType: 'BLEND', sizeLabel: '420 MB' },
      { id: 'ar-7', title: 'HDRI_Studio_Softboxes.zip', fileType: 'ZIP (EXR)', sizeLabel: '180 MB' },
    ],
    criteria: [
      { id: 'crit-7', label: 'Rim Lighting Separation', weightPercent: 40 },
      { id: 'crit-8', label: 'PBR Shader Realism', weightPercent: 35 },
      { id: 'crit-9', label: 'Camera Ease Curve', weightPercent: 25 },
    ],
  },
  {
    id: 'assign-pr-04',
    courseSlug: 'premiere-pro-cinema-cut',
    courseTitle: 'Premiere Pro: Commercial Pacing & Story Craft',
    software: 'Adobe Premiere Pro',
    level: 'Beginner',
    title: '60s Brand Sizzle Cut — Beat-Locked Assembly',
    instructions:
      'Assemble a fast-paced 60-second founder story teaser from 18 raw camera clips and two music beds. Use J/L cuts and clean speed ramps without breaking narrative flow.',
    dueAtIso: '2026-12-18T23:59:00Z',
    maxScore: 100,
    resources: [
      { id: 'ar-8', title: 'Founder_Sizzle_18Clips_Proxies.zip', fileType: 'ZIP (MP4)', sizeLabel: '940 MB' },
    ],
    criteria: [
      { id: 'crit-10', label: 'Story Arc & Hook Clarity', weightPercent: 40 },
      { id: 'crit-11', label: 'Beat Alignment & J/L Cuts', weightPercent: 35 },
      { id: 'crit-12', label: 'Timeline Hygiene & Export Specs', weightPercent: 25 },
    ],
  },
];

export const CURRENT_PREVIEW_STUDENT = {
  id: 'student-preview-1',
  name: 'Preview Student',
  handle: '@you.creator',
};

export const INITIAL_SUBMISSIONS: SubmissionRecord[] = [
  {
    id: 'sub-1',
    assignmentId: 'assign-pr-04',
    studentId: CURRENT_PREVIEW_STUDENT.id,
    studentName: CURRENT_PREVIEW_STUDENT.name,
    studentHandle: CURRENT_PREVIEW_STUDENT.handle,
    portfolioUrl: 'https://vimeo.com/example-brand-sizzle-cut',
    uploadedFileName: 'Brand_Sizzle_V1.prproj',
    uploadedFileSizeLabel: '12.4 MB',
    studentNotes: 'Focused on tight breath cuts in the opening 12 seconds and matched B-roll tempo.',
    status: 'graded',
    score: 92,
    instructorFeedback:
      'Strong opening hook and super clean J-cuts at 00:18 and 00:34. Watch loudness peaks on the final bass drop—pull down -1.5 dB on master bus.',
    criteriaScores: { 'crit-10': 38, 'crit-11': 32, 'crit-12': 22 },
    submittedAtIso: '2026-12-10T14:20:00Z',
    reviewedAtIso: '2026-12-11T10:15:00Z',
  },
  {
    id: 'sub-2',
    assignmentId: 'assign-ae-01',
    studentId: CURRENT_PREVIEW_STUDENT.id,
    studentName: CURRENT_PREVIEW_STUDENT.name,
    studentHandle: CURRENT_PREVIEW_STUDENT.handle,
    portfolioUrl: 'https://frame.io/example-doc-open-v1',
    uploadedFileName: 'Cold_Open_Draft1.aep',
    uploadedFileSizeLabel: '24.8 MB',
    studentNotes: 'Used 75% incoming influence on headline settle.',
    status: 'revision_requested',
    score: null,
    instructorFeedback:
      'Great typography hierarchy! Please tighten the gap between the 00:14 quote card and the voiceover impact, and push the speed graph peak slightly earlier before uploading V2.',
    submittedAtIso: '2026-12-11T18:05:00Z',
    reviewedAtIso: '2026-12-12T09:40:00Z',
  },
  {
    id: 'sub-3',
    assignmentId: 'assign-dr-02',
    studentId: 'student-cohort-88',
    studentName: 'Devika Joshi',
    studentHandle: '@devika.color',
    portfolioUrl: 'https://frame.io/devika-night-grade',
    uploadedFileName: 'Night_Lookdev_ACES.drp',
    uploadedFileSizeLabel: '18.2 MB',
    studentNotes: 'Used a 7-node fixed tree with subtle 35mm halation pass on highlights only.',
    status: 'in_review',
    score: null,
    submittedAtIso: '2026-12-12T16:12:00Z',
  },
];
