import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileCheck,
  Link2,
  UploadCloud,
} from 'lucide-react';
import {
  ALLOWED_ASSIGNMENT_EXTENSIONS,
  PortfolioUrlSchema,
  validateAssignmentUploadMeta,
} from '@2bhk/schemas';
import { useAssignmentsStore } from '../../hooks/useAssignmentsStore';
import { Container, HairlineRule, TimecodeBadge } from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { ActionButton } from '../../components/buttons/ActionButton';
import { SubmissionStatusBadge } from '../../components/assignments/StatusBadge';

export function AssignmentSubmitPage() {
  const { id } = useParams();
  const {
    assignments,
    submissions,
    currentStudentId,
    submitStudentWork,
  } = useAssignmentsStore();

  const assignment = assignments.find((a) => a.id === id);
  const existing = submissions.find(
    (s) => s.assignmentId === id && s.studentId === currentStudentId
  );

  const [portfolioUrl, setPortfolioUrl] = useState(existing?.portfolioUrl ?? '');
  const [studentNotes, setStudentNotes] = useState(existing?.studentNotes ?? '');
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    sizeLabel: string;
  } | null>(
    existing?.uploadedFileName
      ? {
          name: existing.uploadedFileName,
          sizeLabel: existing.uploadedFileSizeLabel ?? 'Validated',
        }
      : null
  );
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  if (!assignment) {
    return <Navigate to="/student/assignments" replace />;
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const check = validateAssignmentUploadMeta({
      name: file.name,
      size: file.size,
      type: file.type,
    });

    if (!check.ok) {
      setErrorMsg(check.error);
      setSelectedFile(null);
      return;
    }

    setErrorMsg('');
    const sizeMb = Math.max(0.1, file.size / (1024 * 1024)).toFixed(1);
    setSelectedFile({
      name: file.name,
      sizeLabel: `${sizeMb} MB`,
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    const cleanUrl = portfolioUrl.trim();

    if (cleanUrl) {
      const parsed = PortfolioUrlSchema.safeParse(cleanUrl);
      if (!parsed.success) {
        setErrorMsg(parsed.error.issues[0]?.message ?? 'Invalid submission URL');
        return;
      }
    }

    if (!cleanUrl && !selectedFile) {
      setErrorMsg('Upload a validated project file or enter an https:// review link before submitting.');
      return;
    }

    setErrorMsg('');
    submitStudentWork({
      assignmentId: assignment.id,
      portfolioUrl: cleanUrl || undefined,
      uploadedFileName: selectedFile?.name,
      uploadedFileSizeLabel: selectedFile?.sizeLabel,
      studentNotes: studentNotes.trim(),
    });
    setSuccessMsg(
      existing?.status === 'revision_requested'
        ? 'Revision submitted successfully. Status reset to Submitted for mentor re-review.'
        : 'Deliverable submitted successfully! Your mentor can now inspect it in the Review Queue.'
    );
  };

  return (
    <main className="py-12">
      <Container className="space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ActionButton
            to="/student/assignments"
            variant="outline"
            size="sm"
            icon={<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Back to My Assignments
          </ActionButton>
          <TimecodeBadge label={`${assignment.software} // MAX ${assignment.maxScore} PTS`} />
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* LEFT: Brief, Raw Footage & Rubric */}
          <div className="space-y-8 lg:col-span-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <TechnicalLabel>{assignment.courseTitle}</TechnicalLabel>
                <SubmissionStatusBadge status={existing?.status ?? 'not_started'} />
              </div>
              <h1 className="font-display text-[clamp(1.65rem,5.4vw,2.6rem)] font-extrabold uppercase leading-tight text-ink">
                {assignment.title}
              </h1>
              <p className="text-sm leading-relaxed text-inkMuted">
                {assignment.instructions}
              </p>
            </div>

            {/* Raw Footage & Assets */}
            <GlassPlate className="space-y-4 p-6">
              <h2 className="font-heading text-lg font-bold text-ink">
                Raw Footage & Starter Assets
              </h2>
              <div className="space-y-2.5">
                {assignment.resources.map((res) => (
                  <div
                    key={res.id}
                    className="flex items-center justify-between gap-3 rounded-xl p-3.5"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div>
                      <p className="font-heading text-sm font-bold text-ink">{res.title}</p>
                      <p className="font-mono text-[10px] text-inkSubtle">
                        {res.fileType} · {res.sizeLabel}
                      </p>
                    </div>
                    <ActionButton
                      size="sm"
                      variant={downloadedId === res.id ? 'glass' : 'outline'}
                      onClick={() => setDownloadedId(res.id)}
                      icon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
                    >
                      {downloadedId === res.id ? 'Prepared' : 'Download'}
                    </ActionButton>
                  </div>
                ))}
              </div>
              <p className="font-mono text-[10px] text-inkSubtle">
                Signed R2/S3 asset streaming URLs connect in Phase 9; downloads never expose raw storage credentials.
              </p>
            </GlassPlate>

            {/* Evaluation Criteria */}
            <GlassPlate className="space-y-4 p-6">
              <h2 className="font-heading text-lg font-bold text-ink">
                Evaluation Rubric ({assignment.maxScore} Marks)
              </h2>
              <div className="space-y-2">
                {assignment.criteria.map((crit) => {
                  const awarded = existing?.criteriaScores?.[crit.id];
                  return (
                    <div
                      key={crit.id}
                      className="flex items-center justify-between rounded-xl px-4 py-3 text-sm"
                      style={{ backgroundColor: 'var(--bg-canvas)' }}
                    >
                      <span className="text-ink">{crit.label}</span>
                      <span className="font-mono text-xs text-accent">
                        {awarded !== undefined ? `${awarded} / ` : ''}
                        {crit.weightPercent}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </GlassPlate>

            {/* Instructor Feedback Display */}
            {existing?.instructorFeedback && (
              <GlassPlate variant="chamfer" highlight className="space-y-3 p-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                    INSTRUCTOR EVALUATION
                  </span>
                  {existing.score !== null && (
                    <span className="font-display text-2xl font-extrabold text-ink">
                      {existing.score} / {assignment.maxScore}
                    </span>
                  )}
                </div>
                <p className="text-sm leading-relaxed text-inkMuted">
                  {existing.instructorFeedback}
                </p>
              </GlassPlate>
            )}
          </div>

          {/* RIGHT: Validated Uploader & Submission Form */}
          <div className="lg:col-span-6">
            <GlassPlate variant="chamfer" highlight className="space-y-6 p-6 sm:p-8">
              <div>
                <TechnicalLabel>DELIVERABLE UPLOAD</TechnicalLabel>
                <h2 className="mt-1 font-display text-2xl font-extrabold uppercase text-ink">
                  {existing?.status === 'revision_requested'
                    ? 'Submit Revised Cut'
                    : existing
                      ? 'Update Submission'
                      : 'Submit Your Project'}
                </h2>
              </div>

              <HairlineRule label="STRICT FORMAT VALIDATION" code="MAX 250 MB" />

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* File Drop / Picker */}
                <div>
                  <label
                    htmlFor="assignment-file-input"
                    className="flex cursor-pointer flex-col items-center justify-center rounded-2xl p-6 text-center transition-colors hover:bg-hoverSurface"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px dashed var(--border-strong)',
                    }}
                  >
                    <UploadCloud className="h-8 w-8 text-accent" aria-hidden="true" />
                    <span className="mt-2 font-heading text-sm font-bold text-ink">
                      {selectedFile ? selectedFile.name : 'Select or Replace Project / Render File'}
                    </span>
                    <span className="mt-1 font-mono text-[11px] text-inkSubtle">
                      {selectedFile
                        ? `Validated (${selectedFile.sizeLabel})`
                        : `Allowed: ${ALLOWED_ASSIGNMENT_EXTENSIONS.join(', ')}`}
                    </span>
                    <input
                      id="assignment-file-input"
                      type="file"
                      accept={ALLOWED_ASSIGNMENT_EXTENSIONS.join(',')}
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                  {selectedFile && (
                    <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs text-accent">
                      <FileCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      File validated cleanly: {selectedFile.name}
                    </p>
                  )}
                </div>

                {/* Portfolio / Video Review Link */}
                <div>
                  <label
                    htmlFor="assignment-url-input"
                    className="mb-1.5 block font-mono text-xs text-inkMuted"
                  >
                    Video / Frame.io / Portfolio Link (Optional if file uploaded)
                  </label>
                  <div className="relative flex items-center">
                    <Link2
                      className="pointer-events-none absolute left-3.5 h-4 w-4 text-accent"
                      aria-hidden="true"
                    />
                    <input
                      id="assignment-url-input"
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://frame.io/your-cut-review"
                      className="w-full rounded-xl py-3 pl-10 pr-4 text-sm text-ink placeholder:text-inkSubtle focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label
                    htmlFor="assignment-notes-input"
                    className="mb-1.5 block font-mono text-xs text-inkMuted"
                  >
                    Breakdown & Creator Notes
                  </label>
                  <textarea
                    id="assignment-notes-input"
                    rows={3}
                    value={studentNotes}
                    onChange={(e) => setStudentNotes(e.target.value)}
                    placeholder="Explain your pacing choices, LUT tree, or revision fixes..."
                    className="w-full rounded-xl px-4 py-3 text-sm text-ink placeholder:text-inkSubtle focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  />
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {successMsg && (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-xl p-3 text-xs text-accent"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-strong)',
                    }}
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{successMsg}</span>
                  </div>
                )}

                <ActionButton type="submit" size="lg" className="w-full" showArrow>
                  {existing?.status === 'revision_requested'
                    ? 'Submit Revision'
                    : 'Submit Deliverable'}
                </ActionButton>
              </form>
            </GlassPlate>
          </div>
        </div>
      </Container>
    </main>
  );
}
