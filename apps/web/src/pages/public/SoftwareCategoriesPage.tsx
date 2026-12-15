import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { COURSES, SAMPLE_DATA_NOTICE, SOFTWARE_EXTENDED } from '../../data/catalog';
import { Container, HairlineRule, TimecodeBadge } from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { SoftwareOrbitalSculpture } from '../../scenes/courses/SoftwareOrbitalSculpture';
import { GlassPlate } from '../../components/cards/SurfacePlate';

export function SoftwareCategoriesPage() {
  return (
    <main className="py-12">
      <Container className="space-y-12">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <TimecodeBadge label="SOFTWARE CATEGORIES // 8 CREATIVE TRACKS" />
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-inkSubtle">
              {SAMPLE_DATA_NOTICE}
            </span>
          </div>
          <TechnicalLabel>CHOOSE YOUR SOFTWARE ECOSYSTEM</TechnicalLabel>
          <h1 className="font-display text-4xl font-extrabold uppercase text-ink sm:text-5xl">
            Software Categories.
          </h1>
          <p className="max-w-2xl text-base text-inkMuted">
            Every tool in THE 2BHK VERSE includes structured beginner, intermediate, and advanced paths with real downloadable project packs.
          </p>
        </div>

        <SoftwareOrbitalSculpture />

        <HairlineRule label="ALL EIGHT CREATIVE SOFTWARE TRACKS" code="DEDICATED HUBS" />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {SOFTWARE_EXTENDED.map((sw, idx) => {
            const count = COURSES.filter((c) => c.softwareSlug === sw.slug).length;
            return (
              <Link
                key={sw.slug}
                to={`/software/${sw.slug}`}
                className="group block"
              >
                <GlassPlate
                  variant={idx % 3 === 0 ? 'chamfer' : 'rounded'}
                  className="flex h-full flex-col justify-between p-6 transition-colors hover:border-accent"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <span
                          className="flex h-12 w-12 items-center justify-center rounded-xl font-mono text-base font-bold"
                          style={{
                            backgroundColor: `${sw.accentHex}22`,
                            color: sw.accentHex,
                            border: `1px solid ${sw.accentHex}66`,
                          }}
                        >
                          {sw.shortCode}
                        </span>
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-inkSubtle">
                            {sw.discipline}
                          </span>
                          <h2 className="font-heading text-xl font-bold text-ink group-hover:text-accent">
                            {sw.name}
                          </h2>
                        </div>
                      </div>
                      <ArrowUpRight className="h-5 w-5 text-inkSubtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                    </div>

                    <p className="mt-4 text-sm text-inkMuted">{sw.intro}</p>
                  </div>

                  <div
                    className="mt-6 flex items-center justify-between pt-4 font-mono text-xs text-inkSubtle"
                    style={{ borderTop: '1px solid var(--border-subtle)' }}
                  >
                    <span>3-Stage Learning Path</span>
                    <span className="text-accent">{count} Course{count === 1 ? '' : 's'} Ready</span>
                  </div>
                </GlassPlate>
              </Link>
            );
          })}
        </div>
      </Container>
    </main>
  );
}
