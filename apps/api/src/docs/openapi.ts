export function buildOpenApiSpec() {
  return {
    openapi: '3.1.0',
    info: {
      title: 'THE 2BHK VERSE API',
      version: '1.0.0',
      description:
        'Production REST API powering THE 2BHK VERSE LMS, Owner-Only Studio, Dynamic Themes, Assignments, Giveaways, Community Arena, and Server AI Gateway.',
    },
    servers: [{ url: '/api/v1' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    tags: [
      { name: 'Auth', description: 'Registration, Login, TOTP MFA, Sessions' },
      { name: 'Catalog', description: 'Bootstrap CMS state, Categories, Courses, LMS Player' },
      { name: 'Assignments', description: 'Practical briefs, magic-byte validated uploads, grading' },
      { name: 'Arena', description: 'Giveaways, Challenges, Votes, Community, Certificates' },
      { name: 'AI', description: 'Server-side AI Tutor, Assignment Guide, Quiz, Roadmap, Feedback' },
      { name: 'OwnerAdmin', description: 'Owner-only Control Centre, Theme Studio, Security & Audit' },
    ],
    paths: {
      '/site/bootstrap': {
        get: {
          tags: ['Catalog'],
          summary: 'Fetch published theme, brand typography/motion settings, navigation & homepage layout',
          responses: { '200': { description: 'Active site configuration' } },
        },
      },
      '/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register student account (public registration is locked to student role)',
          responses: { '201': { description: 'Student registered' }, '409': { description: 'Email/handle exists' } },
        },
      },
      '/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Sign in with email and password',
          responses: { '200': { description: 'Session created' }, '401': { description: 'Invalid credentials' } },
        },
      },
      '/auth/mfa/verify': {
        post: {
          tags: ['Auth'],
          summary: 'Verify 6-digit TOTP MFA & activate 10-minute Owner step-up window',
          security: [{ bearerAuth: [] }],
          responses: { '200': { description: 'MFA verified token issued' } },
        },
      },
      '/courses': {
        get: {
          tags: ['Catalog'],
          summary: 'List published courses with search, software category, and level filters',
          responses: { '200': { description: 'Course list' } },
        },
      },
      '/lessons/{id}/playback-access': {
        get: {
          tags: ['Catalog'],
          summary: 'Verify enrollment/preview authorization and issue short-lived signed playback token',
          responses: { '200': { description: 'Signed playback token' }, '403': { description: 'Enrollment required' } },
        },
      },
      '/assignments/{id}/submit': {
        post: {
          tags: ['Assignments'],
          summary: 'Submit assignment URL or validated binary project upload (max 250 MB)',
          security: [{ bearerAuth: [] }],
          responses: { '201': { description: 'Submission recorded' }, '400': { description: 'Validation or magic-byte failure' } },
        },
      },
      '/giveaways/{id}/enter': {
        post: {
          tags: ['Arena'],
          summary: 'Atomic duplicate-checked giveaway entry',
          security: [{ bearerAuth: [] }],
          responses: { '201': { description: 'Ticket issued' }, '409': { description: 'Duplicate entry blocked' } },
        },
      },
      '/ai/tutor': {
        post: {
          tags: ['AI'],
          summary: 'Ask lesson-grounded AI tutor (requires configured provider & course access)',
          security: [{ bearerAuth: [] }],
          responses: { '200': { description: 'AI completion' }, '503': { description: 'AI provider unconfigured' } },
        },
      },
      '/admin/themes': {
        get: {
          tags: ['OwnerAdmin'],
          summary: 'List all 4 theme drafts, published tokens, and rollback snapshots',
          security: [{ bearerAuth: [] }],
          responses: { '200': { description: 'Theme registry' }, '403': { description: 'Owner + MFA required' } },
        },
      },
      '/admin/themes/{slug}/publish': {
        post: {
          tags: ['OwnerAdmin'],
          summary: 'Validate schema & publish theme draft (step-up TOTP required)',
          security: [{ bearerAuth: [] }],
          responses: { '200': { description: 'Theme published with immutable snapshot' } },
        },
      },
      '/admin/audit-logs': {
        get: {
          tags: ['OwnerAdmin'],
          summary: 'Inspect security & admin change audit ledger',
          security: [{ bearerAuth: [] }],
          responses: { '200': { description: 'Audit logs' } },
        },
      },
    },
  };
}
