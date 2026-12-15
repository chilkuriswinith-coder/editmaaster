import {
  DEFAULT_MOTION,
  DEFAULT_THEME_ID,
  DEFAULT_TYPOGRAPHY,
  THEME_ORDER,
  THEME_REGISTRY,
} from '@2bhk/design-tokens';
import { BRAND, PUBLIC_NAV_GROUPS, ROLES, SOFTWARE_TRACKS } from '@2bhk/shared';
import { hashPassword } from '../config/crypto.js';
import type { DbClient } from './db.js';

export async function seedDatabase(db: DbClient): Promise<{
  instructorId: string;
  studentId: string;
  courseIds: Record<string, string>;
}> {
  // 1. Roles & Permissions
  const roleMap: Record<string, string> = {};
  for (const [slug, name] of [
    [ROLES.STUDENT, 'Student'],
    [ROLES.INSTRUCTOR, 'Instructor'],
    [ROLES.OWNER_ADMIN, 'Owner Administrator'],
  ] as const) {
    const res = await db.query<{ id: string }>(
      `INSERT INTO roles (slug, name, is_system)
       VALUES ($1, $2, true)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [slug, name]
    );
    roleMap[slug] = res.rows[0].id;
  }

  for (const [code, desc] of [
    ['theme:publish', 'Edit and publish dynamic website themes'],
    ['cms:publish', 'Edit and publish homepage sections and content'],
    ['ai:configure', 'Configure server AI provider, prompts, and quotas'],
    ['security:manage', 'View audit logs and revoke active sessions'],
    ['course:grade', 'Review student submissions and publish grades'],
  ]) {
    await db.query(
      `INSERT INTO permissions (code, description)
       VALUES ($1, $2)
       ON CONFLICT (code) DO NOTHING`,
      [code, desc]
    );
  }

  // 2. Sample Instructor & Student (NO hardcoded owner password here!)
  const samplePassHash = await hashPassword('CreatorSample2026!');

  const instRes = await db.query<{ id: string }>(
    `INSERT INTO users (email, password_hash, is_owner, email_verified_at)
     VALUES ($1, $2, false, NOW())
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash
     RETURNING id`,
    ['sana.kapoor@the2bhkverse.com', samplePassHash]
  );
  const instructorId = instRes.rows[0].id;

  await db.query(
    `INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
    [instructorId, roleMap[ROLES.INSTRUCTOR]]
  );
  await db.query(
    `INSERT INTO profiles (user_id, username, display_name, headline, bio, skill_level)
     VALUES ($1, $2, $3, $4, $5, 'Advanced')
     ON CONFLICT (user_id) DO NOTHING`,
    [
      instructorId,
      'sana.motion',
      'Sana Kapoor',
      'Principal Motion Graphics Designer',
      'Specializes in kinetic documentary typography and After Effects speed-graph rigs.',
    ]
  );

  const studentRes = await db.query<{ id: string }>(
    `INSERT INTO users (email, password_hash, is_owner, email_verified_at)
     VALUES ($1, $2, false, NOW())
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash
     RETURNING id`,
    ['arjun.deshmukh@the2bhkverse.com', samplePassHash]
  );
  const studentId = studentRes.rows[0].id;

  await db.query(
    `INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
    [studentId, roleMap[ROLES.STUDENT]]
  );
  await db.query(
    `INSERT INTO profiles (user_id, username, display_name, headline, bio, skill_level)
     VALUES ($1, $2, $3, $4, $5, 'Intermediate')
     ON CONFLICT (user_id) DO NOTHING`,
    [
      studentId,
      'arjun.edits',
      'Arjun Deshmukh',
      'Commercial Trailer Editor & Pacing Specialist',
      'Building commercial reels inside THE 2BHK VERSE.',
    ]
  );

  // 3. Eight Creative Software Categories
  const categoryIds: Record<string, string> = {};
  for (let i = 0; i < SOFTWARE_TRACKS.length; i++) {
    const sw = SOFTWARE_TRACKS[i];
    const res = await db.query<{ id: string }>(
      `INSERT INTO categories (slug, name, short_code, discipline, tagline, intro, accent_hex, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [sw.slug, sw.name, sw.shortCode, sw.discipline, sw.tagline, sw.tagline, sw.accentHex, i + 1]
    );
    categoryIds[sw.slug] = res.rows[0].id;
  }

  // 4. Sample Courses, Modules, Lessons & Enrollments
  const courseSpecs = [
    {
      slug: 'after-effects-kinetic-masterclass',
      categorySlug: 'adobe-after-effects',
      title: 'After Effects Motion & Kinetic Masterclass',
      subtitle: 'Speed graphs, 3D cameras, and expression rigs.',
      level: 'Intermediate',
      durationSeconds: 34800,
      priceInr: 6999,
      anchorPriceInr: 12999,
      accentHex: '#A855F7',
      pattern: 'keyframes',
    },
    {
      slug: 'premiere-pro-cinema-cut',
      categorySlug: 'adobe-premiere-pro',
      title: 'Premiere Pro: Commercial Pacing & Story Craft',
      subtitle: 'Rhythmic J/L cuts, proxy workflows, and high-retention pacing.',
      level: 'Beginner',
      durationSeconds: 27600,
      priceInr: 4999,
      anchorPriceInr: 8999,
      accentHex: '#C084FC',
      pattern: 'timeline',
    },
    {
      slug: 'davinci-resolve-aces-color',
      categorySlug: 'davinci-resolve',
      title: 'DaVinci Resolve: ACES Color Grading & Lookdev',
      subtitle: 'Node trees, halation, film emulation, and Fusion VFX.',
      level: 'Advanced',
      durationSeconds: 40200,
      priceInr: 8999,
      anchorPriceInr: 15999,
      accentHex: '#F43F5E',
      pattern: 'nodes',
    },
  ];

  const courseIds: Record<string, string> = {};
  for (const spec of courseSpecs) {
    const existing = await db.query<{ id: string }>(
      `SELECT id FROM courses WHERE slug = $1`,
      [spec.slug]
    );
    let courseId = existing.rows[0]?.id;
    if (!courseId) {
      const inserted = await db.query<{ id: string }>(
        `INSERT INTO courses (
          slug, title, subtitle, overview, instructor_id, level, duration_seconds,
          price_inr, anchor_price_inr, accent_hex, cover_pattern, is_featured, enrollment_count
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true,1200)
        RETURNING id`,
        [
          spec.slug,
          spec.title,
          spec.subtitle,
          spec.subtitle,
          instructorId,
          spec.level,
          spec.durationSeconds,
          spec.priceInr,
          spec.anchorPriceInr,
          spec.accentHex,
          spec.pattern,
        ]
      );
      courseId = inserted.rows[0].id;
    }
    courseIds[spec.slug] = courseId;

    await db.query(
      `INSERT INTO course_categories (course_id, category_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [courseId, categoryIds[spec.categorySlug]]
    );

    const modRes = await db.query<{ id: string }>(
      `SELECT id FROM modules WHERE course_id = $1 AND position = 1`,
      [courseId]
    );
    if (!modRes.rows.length) {
      const mod = await db.query<{ id: string }>(
        `INSERT INTO modules (course_id, title, position) VALUES ($1, $2, 1) RETURNING id`,
        [courseId, `Module 01 // Core Pipeline`]
      );
      await db.query(
        `INSERT INTO lessons (module_id, chapter_label, title, description, lesson_type, video_asset_key, duration_seconds, is_free_preview, position)
         VALUES ($1, 'Chapter 1.1', $2, $3, 'video', $4, 420, true, 1)`,
        [
          mod.rows[0].id,
          `${spec.title} — Opening Breakdown`,
          'Foundational workflow and calibrated project preferences.',
          `private://streams/${spec.slug}/m1-l1.m3u8`,
        ]
      );
      await db.query(
        `INSERT INTO lessons (module_id, chapter_label, title, description, lesson_type, video_asset_key, duration_seconds, is_free_preview, position)
         VALUES ($1, 'Chapter 1.2', $2, $3, 'video', $4, 510, false, 2)`,
        [
          mod.rows[0].id,
          `${spec.title} — Studio Execution`,
          'Applied pacing, curves, and export checklist.',
          `private://streams/${spec.slug}/m1-l2.m3u8`,
        ]
      );
    }

    await db.query(
      `INSERT INTO enrollments (user_id, course_id, plan_tier, status)
       VALUES ($1, $2, 'ELITE', 'active')
       ON CONFLICT (user_id, course_id) DO NOTHING`,
      [studentId, courseId]
    );
  }

  // 5. Assignment Seed
  const existingAssign = await db.query<{ id: string }>(
    `SELECT id FROM assignments WHERE course_id = $1`,
    [courseIds['after-effects-kinetic-masterclass']]
  );
  if (!existingAssign.rows.length) {
    await db.query(
      `INSERT INTO assignments (course_id, title, instructions, evaluation_criteria, max_score, due_at)
       VALUES ($1, $2, $3, $4::jsonb, 100, NOW() + INTERVAL '10 days')`,
      [
        courseIds['after-effects-kinetic-masterclass'],
        '60s Documentary Cold Open — Kinetic Type & Sound',
        'Cut and animate a high-tension 60-second opening sequence using speed-graph curves and -14 LUFS ducking.',
        JSON.stringify([
          { id: 'c1', label: 'Pacing & Hook Timing', weightPercent: 50 },
          { id: 'c2', label: 'Speed Graph Easing', weightPercent: 50 },
        ]),
      ]
    );
  }

  // 6. Giveaways & Challenges Seed
  await db.query(
    `INSERT INTO giveaways (slug, title, category, banner_subtitle, prize_details, eligibility_rules, starts_at, ends_at, max_winners, status, seed_hash)
     VALUES ($1,$2,$3,$4,$5::jsonb,$6,NOW(),NOW() + INTERVAL '14 days',25,'OPEN',$7)
     ON CONFLICT (slug) DO NOTHING`,
    [
      'film-halation-35mm-lut-vault',
      'THE 2BHK VERSE 35mm Film & Halation LUT Vault',
      'LUT Packs',
      'Studio-calibrated Rec.709 & ACES film profiles',
      JSON.stringify(['42 Film LUTs (.cube)', '10 Real 35mm Grain Scans']),
      'Registered accounts only. Strictly 1 entry per user.',
      'sha256:9f82c1e4a74d',
    ]
  );

  await db.query(
    `INSERT INTO challenges (slug, title, category, theme_brief, rules, prize_summary, starts_at, ends_at, voting_enabled, status)
     VALUES ($1,$2,$3,$4,$5::jsonb,$6,NOW(),NOW() + INTERVAL '15 days',true,'ACTIVE')
     ON CONFLICT (slug) DO NOTHING`,
    [
      'new-year-new-cut-battle',
      'NEW YEAR. NEW CUT. // 30-Second Edit Battle',
      'Commercial Pacing',
      'Cut an explosive 30-second commercial teaser from our raw pack.',
      JSON.stringify(['Max 30 seconds', 'Original edit only']),
      '₹50,000 Studio Gear Credit + Ultimate Seat',
    ]
  );

  // 7. Four Official Dynamic Themes + Site Settings + Page Sections + AI Provider Config
  for (const slug of THEME_ORDER) {
    const def = THEME_REGISTRY[slug];
    const isActive = slug === DEFAULT_THEME_ID;
    await db.query(
      `INSERT INTO theme_configs (slug, name, is_active, draft_tokens, published_tokens)
       VALUES ($1, $2, $3, $4::jsonb, $4::jsonb)
       ON CONFLICT (slug) DO NOTHING`,
      [slug, def.name, isActive, JSON.stringify(def)]
    );
  }

  await db.query(
    `INSERT INTO site_settings (key, public_value)
     VALUES ('brand_identity', $1::jsonb)
     ON CONFLICT (key) DO NOTHING`,
    [
      JSON.stringify({
        name: BRAND.name,
        campaignTitle: BRAND.campaignTitle,
        tagline: BRAND.tagline,
        typography: DEFAULT_TYPOGRAPHY,
        motion: DEFAULT_MOTION,
        promoBanner: {
          enabled: true,
          text: 'NEW YEAR. NEW SKILL. — Priority Cohort Access with NEWYEAR15',
          ctaLabel: 'Explore',
          ctaHref: '/explore',
        },
      }),
    ]
  );

  const homePageRes = await db.query<{ id: string }>(
    `INSERT INTO page_content (page_key, seo_meta, draft_layout, published_layout)
     VALUES ('home', $1::jsonb, $2::jsonb, $2::jsonb)
     ON CONFLICT (page_key) DO UPDATE SET page_key = EXCLUDED.page_key
     RETURNING id`,
    [
      JSON.stringify({
        title: `${BRAND.name} — ${BRAND.campaignTitle}`,
        description: BRAND.description,
      }),
      JSON.stringify({
        sections: [
          { key: 'hero', type: 'hero_3d', variant: 'asymmetric_split', enabled: true, title: 'New Year. New Skill.' },
          { key: 'motion_reels', type: 'reel_strip', variant: 'horizontal_4up', enabled: true, title: 'Studio Motion Reels' },
          { key: 'trending_courses', type: 'course_showcase', variant: 'editorial_magazine', enabled: true, title: 'Trending Creative Courses' },
          { key: 'software_orbital', type: 'software_constellation', variant: 'orbital_3d', enabled: true, title: 'Eight Creative Ecosystems' },
          { key: 'sticky_pipeline', type: 'sticky_story', variant: 'scroll_frustum', enabled: true, title: 'Post-Production Pipeline' },
          { key: 'membership_tiers', type: 'pricing_tiers', variant: 'chamfer_triptych', enabled: true, title: 'Choose Your Studio Access' },
        ],
      }),
    ]
  );

  for (let i = 0; i < PUBLIC_NAV_GROUPS.length; i++) {
    const group = PUBLIC_NAV_GROUPS[i];
    for (let j = 0; j < group.items.length; j++) {
      const item = group.items[j];
      const exists = await db.query<{ id: string }>(
        `SELECT id FROM navigation_items WHERE location = 'public_header' AND href = $1`,
        [item.href]
      );
      if (!exists.rows.length) {
        await db.query(
          `INSERT INTO navigation_items (location, group_label, label, href, position, is_enabled)
           VALUES ('public_header', $1, $2, $3, $4, true)`,
          [group.label, item.label, item.href, i * 10 + j]
        );
      }
    }
  }

  const aiExists = await db.query<{ id: string }>(`SELECT id FROM ai_provider_configs`);
  if (!aiExists.rows.length) {
    await db.query(
      `INSERT INTO ai_provider_configs (provider_name, model_name, system_prompt, daily_token_limit)
       VALUES ('unconfigured', 'gpt-4o', $1, 25000)`,
      [
        'You are the THE 2BHK VERSE learning assistant. Ground guidance strictly in authorized course materials. Never complete graded assignments on behalf of students and never claim to inspect video files.',
      ]
    );
  }

  void homePageRes;
  return { instructorId, studentId, courseIds };
}
