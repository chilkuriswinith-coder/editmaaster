import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Eye,
  EyeOff,
  Heart,
  Lock,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { useArenaStore } from '../../hooks/useArenaStore';
import { Container, HairlineRule, TimecodeBadge } from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { ActionButton } from '../../components/buttons/ActionButton';

export function CommunityPage() {
  const { creators, submissions, likedSubmissionIds, toggleLike } = useArenaStore();

  return (
    <main className="py-12">
      <Container className="space-y-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <TimecodeBadge label="CREATOR NETWORK // COMMUNITY SHOWCASE" />
            <TechnicalLabel>PORTFOLIOS, REELS &amp; RECOGNITION</TechnicalLabel>
            <h1 className="font-display text-[clamp(1.8rem,6vw,3.3rem)] font-extrabold uppercase leading-tight text-ink">
              Creator Community.
            </h1>
            <p className="max-w-2xl text-sm text-inkMuted sm:text-base">
              Explore featured student portfolios, battle reels, and verified creator profiles across THE 2BHK VERSE.
            </p>
          </div>
          <ActionButton to="/challenges" size="sm" showArrow>
            Enter Monthly Challenge
          </ActionButton>
        </div>

        {/* Featured Creator Profiles Strip */}
        <section aria-labelledby="featured-creators-heading" className="space-y-5">
          <HairlineRule label="FEATURED CREATOR PROFILES" code={`${creators.length} SPOTLIGHTS`} />
          <h2 id="featured-creators-heading" className="sr-only">
            Featured Creators
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {creators.map((creator) => (
              <Link
                key={creator.username}
                to={`/creators/${creator.username}`}
                className="glass-panel group flex flex-col justify-between rounded-card p-5 transition-colors hover:border-accent"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl font-display text-sm font-extrabold"
                      style={{
                        backgroundColor: `${creator.featuredAccent}22`,
                        color: creator.featuredAccent,
                        border: `1px solid ${creator.featuredAccent}55`,
                      }}
                    >
                      {creator.displayName[0]}
                    </span>
                    <span className="font-mono text-[10px] text-accent">
                      {creator.isPublic ? 'PUBLIC' : 'PRIVATE'}
                    </span>
                  </div>
                  <h3 className="mt-3 font-heading text-lg font-bold text-ink group-hover:text-accent">
                    {creator.displayName}
                  </h3>
                  <p className="font-mono text-[11px] text-inkSubtle">@{creator.username}</p>
                  <p className="mt-2 text-xs text-inkMuted line-clamp-2">{creator.headline}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1">
                  {creator.primarySoftware.slice(0, 2).map((sw) => (
                    <span
                      key={sw}
                      className="rounded-full px-2 py-0.5 font-mono text-[10px] text-inkSubtle"
                      style={{ border: '1px solid var(--border-subtle)' }}
                    >
                      {sw.replace('Adobe ', '')}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Showcase Gallery */}
        <section aria-labelledby="showcase-gallery-heading" className="space-y-5">
          <HairlineRule label="COMMUNITY WORK GALLERY" code="LIKES & CRITIQUES" />
          <h2 id="showcase-gallery-heading" className="sr-only">
            Submission Gallery
          </h2>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {submissions.map((item) => {
              const liked = likedSubmissionIds.includes(item.id);
              return (
                <GlassPlate key={item.id} className="flex flex-col justify-between p-5">
                  <div>
                    <div
                      className="flex h-36 items-end justify-between rounded-xl p-3"
                      style={{
                        background: `radial-gradient(circle at top right, ${item.accentHex}33, var(--bg-canvas))`,
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <span className="font-mono text-[10px] font-bold text-ink">
                        {item.softwareUsed.join(' + ')}
                      </span>
                      <span className="font-mono text-[10px] text-inkSubtle">{item.duration}</span>
                    </div>
                    <h3 className="mt-4 font-heading text-base font-bold text-ink">{item.title}</h3>
                    <Link
                      to={`/creators/${item.creatorUsername}`}
                      className="mt-1 block text-xs text-inkMuted hover:text-accent"
                    >
                      {item.creatorName} (@{item.creatorUsername})
                    </Link>
                  </div>

                  <div
                    className="mt-4 flex items-center justify-between pt-3"
                    style={{ borderTop: '1px solid var(--border-subtle)' }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleLike(item.id)}
                      aria-pressed={liked}
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-ink hover:text-accent"
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${liked ? 'fill-accent text-accent' : 'text-inkMuted'}`}
                      />
                      <span>{item.likes}</span>
                    </button>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-accent">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      {item.votes} VOTES
                    </span>
                  </div>
                </GlassPlate>
              );
            })}
          </div>
        </section>
      </Container>
    </main>
  );
}

export function CreatorProfilePage() {
  const { username } = useParams();
  const { creators, submissions, toggleCreatorPrivacy } = useArenaStore();

  const creator = creators.find((c) => c.username === username);
  if (!creator) {
    return <Navigate to="/community" replace />;
  }

  const creatorWorks = submissions.filter((s) => s.creatorUsername === creator.username);

  return (
    <main className="py-12">
      <Container className="space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ActionButton
            to="/community"
            variant="outline"
            size="sm"
            icon={<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Back to Community
          </ActionButton>

          <button
            type="button"
            onClick={() => toggleCreatorPrivacy(creator.username)}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs text-ink hover:bg-hoverSurface"
            style={{ border: '1px solid var(--border-strong)' }}
          >
            {creator.isPublic ? (
              <>
                <Eye className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>Portfolio Visibility: Public (Toggle Privacy Preview)</span>
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Portfolio Visibility: Private (Toggle Public)</span>
              </>
            )}
          </button>
        </div>

        <GlassPlate variant="chamfer" highlight className="space-y-4 p-8">
          <TechnicalLabel>@{creator.username}</TechnicalLabel>
          <h1 className="font-display text-3xl font-extrabold uppercase text-ink sm:text-5xl">
            {creator.displayName}
          </h1>
          <p className="font-heading text-lg font-medium text-accent">{creator.headline}</p>

          {!creator.isPublic ? (
            <div
              className="flex items-center gap-3 rounded-xl p-5 font-mono text-xs text-inkMuted"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <Lock className="h-5 w-5 text-amber-400" aria-hidden="true" />
              <span>
                This creator&apos;s public portfolio is currently set to Private. Only verified mentors and the account owner can inspect private reels.
              </span>
            </div>
          ) : (
            <>
              <p className="max-w-2xl text-sm text-inkMuted sm:text-base">{creator.bio}</p>
              <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-inkSubtle">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-accent" />
                  {creator.location}
                </span>
                {creator.awards.map((award) => (
                  <span key={award} className="inline-flex items-center gap-1 text-accent">
                    <Award className="h-3.5 w-3.5" />
                    {award}
                  </span>
                ))}
              </div>
            </>
          )}
        </GlassPlate>

        {creator.isPublic && (
          <section className="space-y-4">
            <HairlineRule label="PORTFOLIO SUBMISSIONS" code={`${creatorWorks.length} REELS`} />
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {creatorWorks.map((work) => (
                <GlassPlate key={work.id} className="p-5">
                  <h2 className="font-heading text-lg font-bold text-ink">{work.title}</h2>
                  <p className="mt-1 font-mono text-xs text-accent">
                    {work.softwareUsed.join(' · ')} · {work.duration}
                  </p>
                  <p className="mt-2 font-mono text-xs text-inkSubtle">
                    {work.likes} Likes · {work.votes} Challenge Votes
                  </p>
                </GlassPlate>
              ))}
            </div>
          </section>
        )}
      </Container>
    </main>
  );
}
