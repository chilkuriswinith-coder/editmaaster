import { useCallback, useEffect, useState } from 'react';
import {
  CURRENT_PREVIEW_STUDENT,
  INITIAL_ASSIGNMENTS,
  INITIAL_SUBMISSIONS,
  type AssignmentRecord,
  type SubmissionRecord,
  type SubmissionStatus,
} from '../data/assignmentsData';

const STORAGE_KEY = '2bhk_assignments_store_v1';

interface AssignmentsStoreState {
  assignments: AssignmentRecord[];
  submissions: SubmissionRecord[];
}

export function useAssignmentsStore() {
  const [state, setState] = useState<AssignmentsStoreState>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return {
          assignments: INITIAL_ASSIGNMENTS,
          submissions: INITIAL_SUBMISSIONS,
        };
      }
      const parsed = JSON.parse(raw) as Partial<AssignmentsStoreState>;
      return {
        assignments: parsed.assignments?.length ? parsed.assignments : INITIAL_ASSIGNMENTS,
        submissions: parsed.submissions?.length ? parsed.submissions : INITIAL_SUBMISSIONS,
      };
    } catch {
      return {
        assignments: INITIAL_ASSIGNMENTS,
        submissions: INITIAL_SUBMISSIONS,
      };
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage failures
    }
  }, [state]);

  const submitStudentWork = useCallback(
    (payload: {
      assignmentId: string;
      portfolioUrl?: string;
      uploadedFileName?: string;
      uploadedFileSizeLabel?: string;
      studentNotes: string;
    }) => {
      setState((prev) => {
        const existingIndex = prev.submissions.findIndex(
          (s) =>
            s.assignmentId === payload.assignmentId &&
            s.studentId === CURRENT_PREVIEW_STUDENT.id
        );

        const nextRecord: SubmissionRecord = {
          id: existingIndex >= 0 ? prev.submissions[existingIndex].id : `sub-${Date.now()}`,
          assignmentId: payload.assignmentId,
          studentId: CURRENT_PREVIEW_STUDENT.id,
          studentName: CURRENT_PREVIEW_STUDENT.name,
          studentHandle: CURRENT_PREVIEW_STUDENT.handle,
          portfolioUrl: payload.portfolioUrl,
          uploadedFileName: payload.uploadedFileName,
          uploadedFileSizeLabel: payload.uploadedFileSizeLabel,
          studentNotes: payload.studentNotes,
          status: 'submitted',
          score: null,
          submittedAtIso: new Date().toISOString(),
        };

        if (existingIndex >= 0) {
          const updated = [...prev.submissions];
          updated[existingIndex] = nextRecord;
          return { ...prev, submissions: updated };
        }
        return { ...prev, submissions: [nextRecord, ...prev.submissions] };
      });
    },
    []
  );

  const createAssignment = useCallback((record: Omit<AssignmentRecord, 'id'>) => {
    const created: AssignmentRecord = {
      ...record,
      id: `assign-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      assignments: [created, ...prev.assignments],
    }));
  }, []);

  const updateAssignment = useCallback(
    (id: string, patch: Partial<Omit<AssignmentRecord, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        assignments: prev.assignments.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      }));
    },
    []
  );

  const reviewSubmission = useCallback(
    (payload: {
      submissionId: string;
      status: Extract<SubmissionStatus, 'in_review' | 'revision_requested' | 'graded'>;
      score: number | null;
      instructorFeedback: string;
      criteriaScores?: Record<string, number>;
    }) => {
      setState((prev) => ({
        ...prev,
        submissions: prev.submissions.map((sub) =>
          sub.id === payload.submissionId
            ? {
                ...sub,
                status: payload.status,
                score: payload.score,
                instructorFeedback: payload.instructorFeedback,
                criteriaScores: payload.criteriaScores,
                reviewedAtIso: new Date().toISOString(),
              }
            : sub
        ),
      }));
    },
    []
  );

  return {
    assignments: state.assignments,
    submissions: state.submissions,
    currentStudentId: CURRENT_PREVIEW_STUDENT.id,
    submitStudentWork,
    createAssignment,
    updateAssignment,
    reviewSubmission,
  };
}
