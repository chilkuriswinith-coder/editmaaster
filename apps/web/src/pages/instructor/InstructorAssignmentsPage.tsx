import { useMemo, useState, type FormEvent } from 'react';
import {
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  ExternalLink,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { apiRequest } from '../../services/apiClient';
import { AssignmentCreationSchema } from '@2bhk/schemas';
import { COURSES, type SkillLevel } from '../../data/catalog';
import { useAssignmentsStore } from '../../hooks/useAssignmentsStore';
import { HairlineRule, TimecodeBadge } from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { ActionButton } from '../../components/buttons/ActionButton';
import { SubmissionStatusBadge } from '../../components/assignments/StatusBadge';
import { InstructorWorkspaceShell } from '../../layouts/InstructorWorkspaceShell';

export function InstructorAssignmentsPage() {
  const { apiToken } = useAuth();
  const {
    assignments,
    submissions,
    createAssignment,
    updateAssignment,
    reviewSubmission,
  } = useAssignmentsStore();

  const [activeTab, setActiveTab] = useState<'reviews' | 'manage'>('reviews');
  const [selectedSubId, setSelectedSubId] = useState<string>(submissions[0]?.id ?? '');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const selectedSub =
    submissions.find((s) => s.id === selectedSubId) ?? submissions[0] ?? null;
  const matchedAssignment = selectedSub
    ? assignments.find((a) => a.id === selectedSub.assignmentId) ?? null
    : null;

  // Grading form local state
  const [scoreInput, setScoreInput] = useState<string>(
    selectedSub?.score !== null && selectedSub?.score !== undefined
      ? String(selectedSub.score)
      : '88'
  );
  const [feedbackInput, setFeedbackInput] = useState<string>(
    selectedSub?.instructorFeedback ?? ''
  );
  const [reviewNotice, setReviewNotice] = useState('');
  const [aiDrafting, setAiDrafting] = useState(false);

  const handleAiFeedbackDraft = async () => {
    if (!selectedSub || !matchedAssignment) return;
    if (!apiToken) {
      setReviewNotice(
        'AI Feedback Draft requires an authenticated server API session (sign in via /login).'
      );
      return;
    }
    setAiDrafting(true);
    setReviewNotice('');
    try {
      const res = await apiRequest<{ draftFeedback: string }>('/api/v1/ai/feedback-draft', {
        method: 'POST',
        token: apiToken,
        body: {
          submissionId: selectedSub.id,
          observations: `Student submitted ${selectedSub.uploadedFileName ?? selectedSub.portfolioUrl ?? 'work'} for ${matchedAssignment.title}. Current notes: ${selectedSub.studentNotes || 'None'}.`,
          suggestedScore: Number(scoreInput) || 85,
        },
      });
      setFeedbackInput(res.draftFeedback);
      setReviewNotice(
        'AI drafted feedback inserted above — review, edit, and approve before publishing.'
      );
    } catch (err) {
      setReviewNotice(err instanceof Error ? err.message : 'AI Feedback Draft unavailable');
    } finally {
      setAiDrafting(false);
    }
  };

  // Create / Edit assignment form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [courseSlug, setCourseSlug] = useState(COURSES[0]?.slug ?? '');
  const [level, setLevel] = useState<SkillLevel>('Intermediate');
  const [dueDate, setDueDate] = useState('2026-12-30');
  const [maxScore, setMaxScore] = useState('100');
  const [instructions, setInstructions] = useState('');
  const [resourceTitle, setResourceTitle] = useState('Raw_Starter_Pack.zip');
  const [formError, setFormError] = useState('');
  const [formSaved, setFormSaved] = useState('');

  const filteredSubmissions = useMemo(() => {
    if (statusFilter === 'all') return submissions;
    return submissions.filter((s) => s.status === statusFilter);
  }, [statusFilter, submissions]);

  const handleSelectSubmission = (subId: string) => {
    setSelectedSubId(subId);
    const sub = submissions.find((s) => s.id === subId);
    setScoreInput(
      sub?.score !== null && sub?.score !== undefined ? String(sub.score) : '88'
    );
    setFeedbackInput(sub?.instructorFeedback ?? '');
    setReviewNotice('');
  };

  const handlePublishReview = (
    status: 'in_review' | 'revision_requested' | 'graded'
  ) => {
    if (!selectedSub || !matchedAssignment) return;
    if (!feedbackInput.trim()) {
      setReviewNotice('Please add constructive feedback before updating status.');
      return;
    }

    const numericScore =
      status === 'graded'
        ? Math.max(0, Math.min(matchedAssignment.maxScore, Number(scoreInput) || 0))
        : null;

    reviewSubmission({
      submissionId: selectedSub.id,
      status,
      score: numericScore,
      instructorFeedback: feedbackInput.trim(),
    });
    setReviewNotice(
      status === 'graded'
        ? `Grade (${numericScore}/${matchedAssignment.maxScore}) published cleanly.`
        : status === 'revision_requested'
          ? 'Revision requested. Student notified inside Assignment Tracker.'
          : 'Submission marked In Review.'
    );
  };

  const handleSaveAssignment = (e: FormEvent) => {
    e.preventDefault();
    setFormSaved('');
    const course = COURSES.find((c) => c.slug === courseSlug) ?? COURSES[0];
    const parsed = AssignmentCreationSchema.safeParse({
      title,
      courseSlug: course.slug,
      software: course.softwareName,
      level,
      dueAtIso: `${dueDate}T23:59:00Z`,
      maxScore: Number(maxScore) || 100,
      instructions,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Invalid assignment fields');
      return;
    }

    setFormError('');
    if (editingId) {
      updateAssignment(editingId, {
        ...parsed.data,
        courseTitle: course.title,
      });
      setFormSaved(`Updated "${parsed.data.title}" cleanly.`);
      setEditingId(null);
    } else {
      createAssignment({
        ...parsed.data,
        courseTitle: course.title,
        resources: resourceTitle.trim()
          ? [{ id: `ar-${Date.now()}`, title: resourceTitle.trim(), fileType: 'ZIP', sizeLabel: '240 MB' }]
          : [],
        criteria: [
          { id: `c1-${Date.now()}`, label: 'Creative Pacing & Execution', weightPercent: 50 },
          { id: `c2-${Date.now()}`, label: 'Technical Precision & Export', weightPercent: 50 },
        ],
      });
      setFormSaved(`Created "${parsed.data.title}" cleanly.`);
    }

    setTitle('');
    setInstructions('');
  };

  const startEdit = (id: string) => {
    const found = assignments.find((a) => a.id === id);
    if (!found) return;
    setEditingId(found.id);
    setTitle(found.title);
    setCourseSlug(found.courseSlug);
    setLevel(found.level);
    setDueDate(found.dueAtIso.slice(0, 10));
    setMaxScore(String(found.maxScore));
    setInstructions(found.instructions);
    setFormSaved('');
    setFormError('');
  };

  return (
    <InstructorWorkspaceShell>
      <div className="space-y-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <TimecodeBadge label="INSTRUCTOR STUDIO // ASSIGNMENT & REVIEW DESK" />
            <TechnicalLabel>COURSE BRIEFING & EVALUATION WORKSTATION</TechnicalLabel>
            <h1 className="font-display text-[clamp(1.75rem,6.2vw,3.1rem)] font-extrabold uppercase leading-tight text-ink">
              Instructor Review Desk.
            </h1>
          </div>

          <ActionButton to="/student/assignments" variant="outline" size="sm">
            Switch to Student View
          </ActionButton>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            aria-pressed={activeTab === 'reviews'}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs transition-colors ${
              activeTab === 'reviews'
                ? 'bg-accent font-bold text-accentFg'
                : 'glass-panel text-inkMuted hover:text-ink'
            }`}
          >
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            <span>Submission Review ({submissions.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('manage')}
            aria-pressed={activeTab === 'manage'}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs transition-colors ${
              activeTab === 'manage'
                ? 'bg-accent font-bold text-accentFg'
                : 'glass-panel text-inkMuted hover:text-ink'
            }`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create &amp; Edit Assignments ({assignments.length})</span>
          </button>
        </div>

        {activeTab === 'reviews' ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* LEFT QUEUE */}
            <div className="space-y-4 lg:col-span-5">
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'submitted', 'in_review', 'revision_requested', 'graded'] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase ${
                        statusFilter === st
                          ? 'bg-accent font-bold text-accentFg'
                          : 'bg-surface text-inkMuted'
                      }`}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  )
                )}
              </div>

              <div className="space-y-3">
                {filteredSubmissions.map((sub) => {
                  const brief = assignments.find((a) => a.id === sub.assignmentId);
                  const active = selectedSub?.id === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => handleSelectSubmission(sub.id)}
                      className={`glass-panel block w-full rounded-card p-4 text-left transition-all ${
                        active ? 'border-accent ring-1 ring-accent' : 'hover:border-accent/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-heading text-sm font-bold text-ink">
                          {sub.studentName}{' '}
                          <span className="font-mono text-xs font-normal text-inkSubtle">
                            {sub.studentHandle}
                          </span>
                        </span>
                        <SubmissionStatusBadge status={sub.status} />
                      </div>
                      <p className="mt-1.5 text-xs text-inkMuted">
                        {brief?.title ?? sub.assignmentId}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-inkSubtle">
                        Submitted {new Date(sub.submittedAtIso).toLocaleDateString()}
                        {sub.score !== null ? ` · Score: ${sub.score}/${brief?.maxScore ?? 100}` : ''}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT GRADING PANEL */}
            <div className="lg:col-span-7">
              {selectedSub && matchedAssignment ? (
                <GlassPlate variant="chamfer" highlight className="space-y-6 p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <TechnicalLabel>{matchedAssignment.software}</TechnicalLabel>
                      <h2 className="mt-1 font-heading text-2xl font-bold text-ink">
                        {matchedAssignment.title}
                      </h2>
                      <p className="mt-1 font-mono text-xs text-inkMuted">
                        Learner: {selectedSub.studentName} ({selectedSub.studentHandle})
                      </p>
                    </div>
                    <SubmissionStatusBadge status={selectedSub.status} />
                  </div>

                  {/* Submitted Files & Links */}
                  <div
                    className="space-y-2 rounded-xl p-4 font-mono text-xs"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {selectedSub.uploadedFileName && (
                      <div className="text-ink">
                        Uploaded Project: <span className="text-accent">{selectedSub.uploadedFileName}</span> ({selectedSub.uploadedFileSizeLabel})
                      </div>
                    )}
                    {selectedSub.portfolioUrl && (
                      <div className="flex items-center gap-2 text-ink">
                        <span>Review Link:</span>
                        <a
                          href={selectedSub.portfolioUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-accent underline"
                        >
                          {selectedSub.portfolioUrl}
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                    {selectedSub.studentNotes && (
                      <p className="pt-1 font-body text-sm text-inkMuted">
                        Student Notes: &ldquo;{selectedSub.studentNotes}&rdquo;
                      </p>
                    )}
                  </div>

                  <HairlineRule label="MENTOR EVALUATION" code={`MAX ${matchedAssignment.maxScore} PTS`} />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="grade-score-input" className="mb-1.5 block font-mono text-xs text-inkMuted">
                        Marks Awarded
                      </label>
                      <input
                        id="grade-score-input"
                        type="number"
                        min={0}
                        max={matchedAssignment.maxScore}
                        value={scoreInput}
                        onChange={(e) => setScoreInput(e.target.value)}
                        className="w-full rounded-xl px-4 py-2.5 font-mono text-base font-bold text-ink focus:outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                        <label htmlFor="grade-feedback-input" className="block font-mono text-xs text-inkMuted">
                          Constructive Feedback &amp; Revision Notes
                        </label>
                        <button
                          type="button"
                          disabled={aiDrafting}
                          onClick={() => void handleAiFeedbackDraft()}
                          className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 font-mono text-[10px] text-accent hover:bg-hoverSurface"
                          style={{ border: '1px solid var(--border-subtle)' }}
                        >
                          <Bot className="h-3 w-3" />
                          <span>{aiDrafting ? 'Drafting...' : 'AI Draft Feedback (Requires Approval)'}</span>
                        </button>
                      </div>
                      <textarea
                        id="grade-feedback-input"
                        rows={3}
                        value={feedbackInput}
                        onChange={(e) => setFeedbackInput(e.target.value)}
                        placeholder="Provide timestamped critique, color/pacing feedback, and action items..."
                        className="w-full rounded-xl px-4 py-2.5 text-sm text-ink placeholder:text-inkSubtle focus:outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      />
                    </div>
                  </div>

                  {reviewNotice && (
                    <p role="status" className="font-mono text-xs text-accent">
                      {reviewNotice}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <ActionButton
                      onClick={() => handlePublishReview('graded')}
                      icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                    >
                      Award Marks &amp; Publish
                    </ActionButton>
                    <ActionButton
                      variant="outline"
                      onClick={() => handlePublishReview('revision_requested')}
                      icon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
                    >
                      Request Revision
                    </ActionButton>
                    <ActionButton
                      variant="glass"
                      size="sm"
                      onClick={() => handlePublishReview('in_review')}
                    >
                      Mark In Review
                    </ActionButton>
                  </div>
                </GlassPlate>
              ) : (
                <GlassPlate className="p-8 text-center text-sm text-inkMuted">
                  Select a submission from the queue to inspect deliverables and award marks.
                </GlassPlate>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* CREATE / EDIT FORM */}
            <GlassPlate variant="chamfer" highlight className="space-y-5 p-6 lg:col-span-6">
              <TechnicalLabel>
                {editingId ? 'EDIT ASSIGNMENT BRIEF' : 'NEW ASSIGNMENT BRIEF'}
              </TechnicalLabel>
              <form onSubmit={handleSaveAssignment} noValidate className="space-y-4">
                <div>
                  <label htmlFor="assign-title" className="mb-1 block font-mono text-xs text-inkMuted">
                    Assignment Title
                  </label>
                  <input
                    id="assign-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., 45s Motion Brand Reveal — Speed Graphs"
                    className="w-full rounded-xl px-4 py-2.5 text-sm text-ink focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="assign-course" className="mb-1 block font-mono text-xs text-inkMuted">
                      Course
                    </label>
                    <select
                      id="assign-course"
                      value={courseSlug}
                      onChange={(e) => setCourseSlug(e.target.value)}
                      className="w-full rounded-xl px-3 py-2.5 text-xs text-ink focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {COURSES.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="assign-level" className="mb-1 block font-mono text-xs text-inkMuted">
                      Difficulty
                    </label>
                    <select
                      id="assign-level"
                      value={level}
                      onChange={(e) => setLevel(e.target.value as SkillLevel)}
                      className="w-full rounded-xl px-3 py-2.5 text-xs text-ink focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="assign-due" className="mb-1 block font-mono text-xs text-inkMuted">
                      Deadline
                    </label>
                    <input
                      id="assign-due"
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full rounded-xl px-3 py-2 text-xs text-ink focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor="assign-score" className="mb-1 block font-mono text-xs text-inkMuted">
                      Max Score
                    </label>
                    <input
                      id="assign-score"
                      type="number"
                      value={maxScore}
                      onChange={(e) => setMaxScore(e.target.value)}
                      className="w-full rounded-xl px-3 py-2 text-xs text-ink focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor="assign-res" className="mb-1 block font-mono text-xs text-inkMuted">
                      Starter Pack Name
                    </label>
                    <input
                      id="assign-res"
                      type="text"
                      value={resourceTitle}
                      onChange={(e) => setResourceTitle(e.target.value)}
                      className="w-full rounded-xl px-3 py-2 text-xs text-ink focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="assign-instructions" className="mb-1 block font-mono text-xs text-inkMuted">
                    Detailed Instructions
                  </label>
                  <textarea
                    id="assign-instructions"
                    rows={4}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="Outline deliverable format, frame rate, audio loudness target, and creative constraints..."
                    className="w-full rounded-xl px-4 py-2.5 text-sm text-ink focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  />
                </div>

                {formError && (
                  <p role="alert" className="font-mono text-xs text-rose-400">
                    {formError}
                  </p>
                )}
                {formSaved && (
                  <p role="status" className="font-mono text-xs text-accent">
                    {formSaved}
                  </p>
                )}

                <div className="flex gap-2">
                  <ActionButton type="submit" showArrow>
                    {editingId ? 'Save Changes' : 'Create Assignment'}
                  </ActionButton>
                  {editingId && (
                    <ActionButton
                      variant="outline"
                      onClick={() => {
                        setEditingId(null);
                        setTitle('');
                        setInstructions('');
                      }}
                    >
                      Cancel Edit
                    </ActionButton>
                  )}
                </div>
              </form>
            </GlassPlate>

            {/* EXISTING ASSIGNMENTS LIST */}
            <div className="space-y-3 lg:col-span-6">
              {assignments.map((a) => (
                <GlassPlate key={a.id} className="flex items-start justify-between gap-4 p-5">
                  <div>
                    <span className="font-mono text-[10px] uppercase text-accent">
                      {a.software} · {a.level} · Max {a.maxScore}
                    </span>
                    <h3 className="mt-1 font-heading text-base font-bold text-ink">{a.title}</h3>
                    <p className="mt-1 text-xs text-inkMuted line-clamp-2">{a.instructions}</p>
                  </div>
                  <ActionButton
                    size="sm"
                    variant="outline"
                    onClick={() => startEdit(a.id)}
                    icon={<Edit3 className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    Edit
                  </ActionButton>
                </GlassPlate>
              ))}
            </div>
          </div>
        )}
      </div>
    </InstructorWorkspaceShell>
  );
}
