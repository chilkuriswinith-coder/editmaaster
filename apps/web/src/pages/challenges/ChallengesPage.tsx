import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  ExternalLink,
  Flag,
  Flame,
  Heart,
  MessageSquare,
  Plus,
  Send,
  ThumbsUp,
  Trophy,
  X,
} from 'lucide-react';
import { SOFTWARE_TRACKS } from '@2bhk/shared';
import { ChallengeSubmissionSchema, ContentReportSchema } from '@2bhk/schemas';
import { SAMPLE_DATA_NOTICE } from '../../data/catalog';
import { useArenaStore } from '../../hooks/useArenaStore';
import { Container, HairlineRule, TimecodeBadge } from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { ActionButton } from '../../components/buttons/ActionButton';

export function ChallengesPage() {
  const {
    challenges,
    submissions,
    likedSubmissionIds,
    votedSubmissionIds,
    reports,
    addChallengeSubmission,
    toggleLike,
    toggleVote,
    addComment,
    reportContent,
  } = useArenaStore();

  const [selectedChallengeId, setSelectedChallengeId] = useState<string>('all');
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [subChallengeId, setSubChallengeId] = useState(challenges[0]?.id ?? '');
  const [subTitle, setSubTitle] = useState('');
  const [subUrl, setSubUrl] = useState('');
  const [subSoftware, setSubSoftware] = useState<string[]>(['Premiere Pro']);
  const [subError, setSubError] = useState('');

  const [openCommentId, setOpenCommentId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');

  const [reportTargetId, setReportTargetId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<
    'Plagiarism / Uncredited Asset' | 'Spam / Self-Promo' | 'Inappropriate Content' | 'Harassment'
  >('Plagiarism / Uncredited Asset');
  const [reportDetails, setReportDetails] = useState('');
  const [reportError, setReportError] = useState('');
  const [reportSuccess, setReportSuccess] = useState('');

  const visibleSubmissions = useMemo(() => {
    const base =
      selectedChallengeId === 'all'
        ? submissions
        : submissions.filter((s) => s.challengeId === selectedChallengeId);
    return [...base].sort((a, b) => b.votes * 2 + b.likes - (a.votes * 2 + a.likes));
  }, [selectedChallengeId, submissions]);

  const toggleSoftwareTag = (name: string) => {
    setSubSoftware((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const handleChallengeSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = ChallengeSubmissionSchema.safeParse({
      challengeId: subChallengeId,
      title: subTitle,
      mediaUrl: subUrl,
      softwareUsed: subSoftware,
    });
    if (!parsed.success) {
      setSubError(parsed.error.issues[0]?.message ?? 'Invalid challenge submission');
      return;
    }
    addChallengeSubmission(parsed.data);
    setSubTitle('');
    setSubUrl('');
    setSubError('');
    setSubmitModalOpen(false);
  };

  const handleCommentPost = (submissionId: string, e: FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    addComment(submissionId, commentInput);
    setCommentInput('');
  };

  const handleReportSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reportTargetId) return;
    const parsed = ContentReportSchema.safeParse({
      targetId: reportTargetId,
      reason: reportReason,
      details: reportDetails,
    });
    if (!parsed.success) {
      setReportError(parsed.error.issues[0]?.message ?? 'Invalid report');
      return;
    }
    reportContent(parsed.data);
    setReportError('');
    setReportDetails('');
    setReportSuccess('Report logged for Owner/Moderator review.');
  };

  return (
    <main className="py-12">
      <Container className="space-y-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <TimecodeBadge label="MONTHLY ARENA // CREATIVE CHALLENGES" />
            <TechnicalLabel>EDITING BATTLES, VOTING &amp; LEADERBOARDS</TechnicalLabel>
            <h1 className="font-display text-[clamp(1.8rem,6vw,3.3rem)] font-extrabold uppercase leading-tight text-ink">
              Creative Challenges.
            </h1>
            <p className="max-w-2xl text-sm text-inkMuted sm:text-base">
              Enter monthly cut battles and 3D title jams, submit your showcase links, vote on community cuts, and climb the studio leaderboard.
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-inkSubtle">
              {SAMPLE_DATA_NOTICE}
            </p>
          </div>

          <ActionButton
            onClick={() => setSubmitModalOpen(true)}
            icon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            Submit Challenge Entry
          </ActionButton>
        </div>

        {/* Challenge Cards */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {challenges.map((chal) => {
            const isSelected = selectedChallengeId === chal.id;
            return (
              <GlassPlate
                key={chal.id}
                variant={chal.status === 'ACTIVE' ? 'chamfer' : 'rounded'}
                highlight={isSelected || chal.status === 'ACTIVE'}
                className="flex flex-col justify-between p-6"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase">
                    <span className="inline-flex items-center gap-1.5 text-accent">
                      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                      {chal.category}
                    </span>
                    <span className="text-inkSubtle">{chal.status}</span>
                  </div>
                  <h2 className="mt-3 font-heading text-xl font-bold text-ink">{chal.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-inkMuted">{chal.themeBrief}</p>

                  {chal.winnerCreator && (
                    <div
                      className="mt-4 rounded-xl p-3 font-mono text-xs"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-strong)',
                      }}
                    >
                      <span className="inline-flex items-center gap-1.5 font-bold text-accent">
                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        WINNER: {chal.winnerCreator}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-inkMuted">
                        {chal.winnerTitle}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-5 space-y-3 pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <p className="font-mono text-xs text-ink">
                    Prize: <strong className="text-accent">{chal.prizeSummary}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedChallengeId(isSelected ? 'all' : chal.id)
                    }
                    className={`w-full rounded-full px-4 py-2 font-mono text-xs transition-colors ${
                      isSelected
                        ? 'bg-accent font-bold text-accentFg'
                        : 'bg-canvas text-ink hover:bg-hoverSurface'
                    }`}
                    style={{ border: '1px solid var(--border-subtle)' }}
                  >
                    {isSelected ? 'Showing Entries (Reset)' : 'Filter Gallery by Battle'}
                  </button>
                </div>
              </GlassPlate>
            );
          })}
        </div>

        {/* LIVE LEADERBOARD + SUBMISSION GALLERY */}
        <section aria-labelledby="gallery-heading" className="space-y-6">
          <HairlineRule
            label="SUBMISSION GALLERY & LIVE LEADERBOARD"
            code={`${visibleSubmissions.length} ENTRIES · ${reports.length} MODERATION FLAGS`}
          />
          <h2 id="gallery-heading" className="sr-only">
            Challenge Submissions and Leaderboard
          </h2>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {visibleSubmissions.map((sub, rankIdx) => {
              const parentChallenge = challenges.find((c) => c.id === sub.challengeId);
              const isLiked = likedSubmissionIds.includes(sub.id);
              const isVoted = votedSubmissionIds.includes(sub.id);
              const commentsOpen = openCommentId === sub.id;

              return (
                <GlassPlate key={sub.id} className="flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-canvas font-display text-lg font-extrabold text-accent">
                          #{rankIdx + 1}
                        </span>
                        <div>
                          <h3 className="font-heading text-lg font-bold text-ink">{sub.title}</h3>
                          <p className="font-mono text-xs text-inkSubtle">
                            by{' '}
                            <Link
                              to={`/creators/${sub.creatorUsername}`}
                              className="text-accent hover:underline"
                            >
                              {sub.creatorName} (@{sub.creatorUsername})
                            </Link>{' '}
                            · {sub.duration}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setReportTargetId(sub.id);
                          setReportSuccess('');
                          setReportError('');
                        }}
                        aria-label={`Report ${sub.title}`}
                        className="rounded-full p-2 text-inkSubtle hover:bg-hoverSurface hover:text-rose-400"
                      >
                        <Flag className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {sub.softwareUsed.map((sw) => (
                        <span
                          key={sw}
                          className="rounded-full px-2.5 py-0.5 font-mono text-[10px] text-inkMuted"
                          style={{ border: '1px solid var(--border-subtle)' }}
                        >
                          {sw}
                        </span>
                      ))}
                      <a
                        href={sub.mediaUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] text-accent hover:underline"
                        style={{ border: '1px solid var(--border-subtle)' }}
                      >
                        Watch Submission <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>
                  </div>

                  {/* Interactive Actions */}
                  <div
                    className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4"
                    style={{ borderTop: '1px solid var(--border-subtle)' }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleLike(sub.id)}
                        aria-pressed={isLiked}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-xs transition-colors ${
                          isLiked ? 'bg-accent font-bold text-accentFg' : 'bg-canvas text-inkMuted'
                        }`}
                      >
                        <Heart className="h-3.5 w-3.5" />
                        <span>{sub.likes}</span>
                      </button>

                      {parentChallenge?.votingEnabled ? (
                        <button
                          type="button"
                          onClick={() => toggleVote(sub.id)}
                          aria-pressed={isVoted}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-xs transition-colors ${
                            isVoted
                              ? 'bg-accent font-bold text-accentFg'
                              : 'bg-canvas text-ink hover:bg-hoverSurface'
                          }`}
                          style={{ border: '1px solid var(--border-strong)' }}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                          <span>{isVoted ? 'Voted' : 'Vote'} ({sub.votes})</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-inkSubtle">
                          <Trophy className="h-3.5 w-3.5 text-accent" />
                          {sub.votes} Final Votes
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setOpenCommentId(commentsOpen ? null : sub.id)
                        }
                        className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1.5 font-mono text-xs text-inkMuted hover:text-ink"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-accent" />
                        <span>{sub.comments.length}</span>
                      </button>
                    </div>

                    {sub.reportCount > 0 && (
                      <span className="font-mono text-[10px] text-amber-400">
                        Flagged ({sub.reportCount})
                      </span>
                    )}
                  </div>

                  {/* Expandable Comments */}
                  {commentsOpen && (
                    <div
                      className="mt-4 space-y-3 pt-4"
                      style={{ borderTop: '1px solid var(--border-subtle)' }}
                    >
                      <form
                        onSubmit={(e) => handleCommentPost(sub.id, e)}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          aria-label={`Comment on ${sub.title}`}
                          value={commentInput}
                          onChange={(e) => setCommentInput(e.target.value)}
                          placeholder="Leave constructive critique..."
                          className="flex-1 rounded-full px-3.5 py-2 text-xs text-ink focus:outline-none"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        />
                        <ActionButton
                          type="submit"
                          size="sm"
                          icon={<Send className="h-3.5 w-3.5" />}
                        >
                          Post
                        </ActionButton>
                      </form>

                      {sub.comments.map((c) => (
                        <div
                          key={c.id}
                          className="rounded-xl p-3 text-xs"
                          style={{ backgroundColor: 'var(--bg-canvas)' }}
                        >
                          <div className="flex justify-between font-mono text-[10px] text-inkSubtle">
                            <span className="font-bold text-ink">{c.author}</span>
                            <span>{c.createdAtLabel}</span>
                          </div>
                          <p className="mt-1 text-inkMuted">{c.body}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </GlassPlate>
              );
            })}
          </div>
        </section>
      </Container>

      {/* SUBMIT CHALLENGE ENTRY MODAL */}
      {submitModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Submit challenge entry"
          onClick={() => setSubmitModalOpen(false)}
        >
          <GlassPlate variant="chamfer" highlight className="w-full max-w-lg p-6 sm:p-8">
            <div onClick={(e) => e.stopPropagation()} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-extrabold text-ink">
                  Submit Battle Cut
                </h2>
                <button
                  type="button"
                  onClick={() => setSubmitModalOpen(false)}
                  aria-label="Close submission modal"
                  className="rounded-full p-2 text-inkMuted hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleChallengeSubmit} noValidate className="space-y-4">
                <div>
                  <label htmlFor="chal-select" className="mb-1 block font-mono text-xs text-inkMuted">
                    Active Challenge
                  </label>
                  <select
                    id="chal-select"
                    value={subChallengeId}
                    onChange={(e) => setSubChallengeId(e.target.value)}
                    className="w-full rounded-xl px-3 py-2.5 text-xs text-ink focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {challenges
                      .filter((c) => c.status === 'ACTIVE')
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="chal-title" className="mb-1 block font-mono text-xs text-inkMuted">
                    Project Title
                  </label>
                  <input
                    id="chal-title"
                    type="text"
                    value={subTitle}
                    onChange={(e) => setSubTitle(e.target.value)}
                    placeholder="e.g., Neon Overdrive 30s Cut"
                    className="w-full rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  />
                </div>

                <div>
                  <label htmlFor="chal-url" className="mb-1 block font-mono text-xs text-inkMuted">
                    Showcase Video URL (https://)
                  </label>
                  <input
                    id="chal-url"
                    type="url"
                    value={subUrl}
                    onChange={(e) => setSubUrl(e.target.value)}
                    placeholder="https://vimeo.com/your-entry"
                    className="w-full rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  />
                </div>

                <div>
                  <span className="mb-1.5 block font-mono text-xs text-inkMuted">
                    Software Used
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {SOFTWARE_TRACKS.map((sw) => {
                      const cleanName = sw.name.replace('Adobe ', '');
                      const checked = subSoftware.includes(cleanName);
                      return (
                        <button
                          key={sw.slug}
                          type="button"
                          onClick={() => toggleSoftwareTag(cleanName)}
                          className={`rounded-full px-3 py-1 font-mono text-[10px] ${
                            checked
                              ? 'bg-accent font-bold text-accentFg'
                              : 'bg-canvas text-inkMuted'
                          }`}
                        >
                          {cleanName}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {subError && (
                  <p role="alert" className="font-mono text-xs text-rose-400">
                    {subError}
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <ActionButton variant="outline" size="sm" onClick={() => setSubmitModalOpen(false)}>
                    Cancel
                  </ActionButton>
                  <ActionButton type="submit" size="sm" showArrow>
                    Publish Entry
                  </ActionButton>
                </div>
              </form>
            </div>
          </GlassPlate>
        </div>
      )}

      {/* CONTENT MODERATION REPORT MODAL */}
      {reportTargetId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Report submission"
          onClick={() => setReportTargetId(null)}
        >
          <GlassPlate variant="chamfer" highlight className="w-full max-w-md p-6">
            <div onClick={(e) => e.stopPropagation()} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-bold text-ink">
                  Report Submission to Moderation
                </h2>
                <button
                  type="button"
                  onClick={() => setReportTargetId(null)}
                  aria-label="Close report modal"
                  className="rounded-full p-1.5 text-inkMuted hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {reportSuccess ? (
                <div role="status" className="space-y-3 py-3 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-accent" />
                  <p className="text-sm text-ink">{reportSuccess}</p>
                  <ActionButton size="sm" onClick={() => setReportTargetId(null)}>
                    Close
                  </ActionButton>
                </div>
              ) : (
                <form onSubmit={handleReportSubmit} className="space-y-3">
                  <div>
                    <label htmlFor="report-reason" className="mb-1 block font-mono text-xs text-inkMuted">
                      Reason
                    </label>
                    <select
                      id="report-reason"
                      value={reportReason}
                      onChange={(e) =>
                        setReportReason(
                          e.target.value as
                            | 'Plagiarism / Uncredited Asset'
                            | 'Spam / Self-Promo'
                            | 'Inappropriate Content'
                            | 'Harassment'
                        )
                      }
                      className="w-full rounded-xl px-3 py-2 text-xs text-ink focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <option>Plagiarism / Uncredited Asset</option>
                      <option>Spam / Self-Promo</option>
                      <option>Inappropriate Content</option>
                      <option>Harassment</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="report-details" className="mb-1 block font-mono text-xs text-inkMuted">
                      Details
                    </label>
                    <textarea
                      id="report-details"
                      rows={3}
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      placeholder="Explain why this entry violates challenge or community guidelines..."
                      className="w-full rounded-xl px-3 py-2 text-xs text-ink focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>

                  {reportError && (
                    <p role="alert" className="font-mono text-xs text-rose-400">
                      {reportError}
                    </p>
                  )}

                  <div className="flex justify-end gap-2">
                    <ActionButton variant="outline" size="sm" onClick={() => setReportTargetId(null)}>
                      Cancel
                    </ActionButton>
                    <ActionButton type="submit" variant="danger" size="sm">
                      Submit Report
                    </ActionButton>
                  </div>
                </form>
              )}
            </div>
          </GlassPlate>
        </div>
      )}
    </main>
  );
}
