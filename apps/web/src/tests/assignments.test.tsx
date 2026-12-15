import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { validateAssignmentUploadMeta } from '@2bhk/schemas';
import { ThemeProvider } from '../app/providers/ThemeProvider';
import { AuthProvider } from '../app/providers/AuthProvider';
import { StudentAssignmentsPage } from '../pages/student/StudentAssignmentsPage';
import { AssignmentSubmitPage } from '../pages/student/AssignmentSubmitPage';
import { InstructorAssignmentsPage } from '../pages/instructor/InstructorAssignmentsPage';

function renderRoute(initialEntry: string) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <MotionConfig reducedMotion="user">
          <MemoryRouter
            initialEntries={[initialEntry]}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <Routes>
              <Route path="/student/assignments" element={<StudentAssignmentsPage />} />
              <Route path="/student/assignments/:id/submit" element={<AssignmentSubmitPage />} />
              <Route path="/instructor/assignments" element={<InstructorAssignmentsPage />} />
            </Routes>
          </MemoryRouter>
        </MotionConfig>
      </AuthProvider>
    </ThemeProvider>
  );
}

describe('THE 2BHK VERSE — Phase 6 Assignments & Submissions', () => {
  it('enforces strict file extension and size upload limits', () => {
    expect(
      validateAssignmentUploadMeta({ name: 'malware.exe', size: 1024 }).ok
    ).toBe(false);
    expect(
      validateAssignmentUploadMeta({ name: 'huge_render.mp4', size: 300 * 1024 * 1024 }).ok
    ).toBe(false);
    expect(
      validateAssignmentUploadMeta({ name: 'final_cut.mp4', size: 42 * 1024 * 1024 }).ok
    ).toBe(true);
  });

  it('rejects invalid submission files & unsafe URLs, and submits validated revisions', () => {
    window.localStorage.clear();
    renderRoute('/student/assignments/assign-ae-01/submit');

    expect(screen.getByText(/Submit Revised Cut/i)).toBeInTheDocument();

    const fileInput = document.getElementById('assignment-file-input') as HTMLInputElement;
    const badFile = new File(['alert(1)'], 'script.js', { type: 'text/javascript' });
    fireEvent.change(fileInput, { target: { files: [badFile] } });
    expect(screen.getByRole('alert')).toHaveTextContent(/Unsupported file type/i);

    const urlInput = screen.getByLabelText(/Video \/ Frame\.io \/ Portfolio Link/i);
    fireEvent.change(urlInput, { target: { value: 'javascript:alert(1)' } });
    fireEvent.click(screen.getByRole('button', { name: /Submit Revision/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/http:\/\/ and https:\/\//i);

    const validFile = new File(['video-bytes'], 'Cold_Open_V2.aep', { type: 'application/octet-stream' });
    fireEvent.change(fileInput, { target: { files: [validFile] } });
    fireEvent.change(urlInput, { target: { value: 'https://frame.io/cold-open-v2' } });
    fireEvent.click(screen.getByRole('button', { name: /Submit Revision/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/Revision submitted successfully/i);
  });

  it('allows instructors to grade submissions and create new assignments', () => {
    window.localStorage.clear();
    renderRoute('/instructor/assignments');

    const scoreInput = screen.getByLabelText(/Marks Awarded/i);
    const feedbackInput = screen.getByLabelText(/Constructive Feedback/i);
    fireEvent.change(scoreInput, { target: { value: '96' } });
    fireEvent.change(feedbackInput, { target: { value: 'Outstanding audio pacing and graph control.' } });
    fireEvent.click(screen.getByRole('button', { name: /Award Marks & Publish/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Grade \(96\/100\) published cleanly/i);

    fireEvent.click(screen.getByRole('button', { name: /Create & Edit Assignments/i }));
    fireEvent.change(screen.getByLabelText(/Assignment Title/i), {
      target: { value: '3D Title Reveal Capstone' },
    });
    fireEvent.change(screen.getByLabelText(/Detailed Instructions/i), {
      target: { value: 'Build a 12-second glossy title reveal with volumetric rim lighting and crisp easing.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Assignment/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Created "3D Title Reveal Capstone" cleanly/i);
  });

  it('filters StudentAssignmentsPage by revision status cleanly', () => {
    window.localStorage.clear();
    renderRoute('/student/assignments');

    expect(screen.getByText(/Privacy Isolation Active/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Revision Needed/i }));
    expect(screen.getByText(/60s Documentary Cold Open/i)).toBeInTheDocument();
    expect(screen.queryByText(/3D Glass Headphones Turntable Reveal/i)).not.toBeInTheDocument();
  });
});
