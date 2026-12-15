import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ROLES } from '@2bhk/shared';
import { ThemeProvider } from '../app/providers/ThemeProvider';
import { AuthProvider } from '../app/providers/AuthProvider';
import { RequireAuth } from '../app/guards/RequireAuth';
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  VerifyEmailPage,
} from '../pages/auth/AuthPages';
import {
  StudentDashboardPage,
  StudentMyCoursesPage,
  StudentProfilePage,
} from '../pages/student/StudentWorkspacePages';
import { InstructorDashboardPage } from '../pages/instructor/InstructorWorkspacePages';

function renderAuthApp(initialEntry: string) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <MotionConfig reducedMotion="user">
          <MemoryRouter
            initialEntries={[initialEntry]}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route
                path="/student"
                element={
                  <RequireAuth>
                    <StudentDashboardPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/student/courses"
                element={
                  <RequireAuth>
                    <StudentMyCoursesPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/student/profile"
                element={
                  <RequireAuth>
                    <StudentProfilePage />
                  </RequireAuth>
                }
              />
              <Route
                path="/instructor"
                element={
                  <RequireAuth allowedRoles={[ROLES.INSTRUCTOR, ROLES.OWNER_ADMIN]}>
                    <InstructorDashboardPage />
                  </RequireAuth>
                }
              />
            </Routes>
          </MemoryRouter>
        </MotionConfig>
      </AuthProvider>
    </ThemeProvider>
  );
}

describe('THE 2BHK VERSE — Phase 8 Authentication & Role Dashboards', () => {
  it('blocks unauthenticated access to /student and routes cleanly after student preview login', () => {
    window.localStorage.clear();
    renderAuthApp('/student');
    expect(screen.getByRole('heading', { name: /Welcome Back\./i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Preview as Student/i }));
    expect(screen.getByText(/Arjun Deshmukh's Studio\./i)).toBeInTheDocument();
  });

  it('prevents students from accessing Instructor Portal (403 Role Access Restricted)', () => {
    window.localStorage.clear();
    window.localStorage.setItem(
      '2bhk_auth_session_v1',
      JSON.stringify({
        id: 'student-1',
        email: 'student@the2bhkverse.com',
        fullName: 'Student Tester',
        username: 'tester',
        role: 'student',
        emailVerified: true,
        skillLevel: 'Beginner',
        headline: 'Editor',
        bio: 'Learning',
        portfolioPublic: true,
      })
    );

    renderAuthApp('/instructor');
    expect(screen.getByText(/403 · Role Access Restricted/i)).toBeInTheDocument();
  });

  it('registers strictly as student, enforces password complexity, and verifies 6-digit email code', async () => {
    window.localStorage.clear();
    renderAuthApp('/register');

    expect(screen.getByText(/always provisions a Student role only/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Role/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Riya Sen' } });
    fireEvent.change(screen.getByLabelText(/Creator Handle/i), { target: { value: 'riyasen' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'riya@example.com' } });
    fireEvent.change(screen.getByLabelText(/Password \(8\+ chars/i), { target: { value: 'StrongPass9' } });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), { target: { value: 'StrongPass9' } });
    fireEvent.click(screen.getByRole('button', { name: /Create Student Account/i }));

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: /Verify Your Email\./i })).toBeInTheDocument()
    );
    fireEvent.change(screen.getByLabelText(/6-digit verification code/i), { target: { value: '284910' } });
    fireEvent.click(screen.getByRole('button', { name: /Verify & Enter Student Hub/i }));

    await waitFor(() =>
      expect(screen.getByText(/Riya Sen's Studio\./i)).toBeInTheDocument()
    );
  });

  it('supports Active/Archived tabs and chapter search in StudentMyCoursesPage and profile updates', () => {
    window.localStorage.clear();
    window.localStorage.setItem(
      '2bhk_auth_session_v1',
      JSON.stringify({
        id: 'student-1',
        email: 'student@the2bhkverse.com',
        fullName: 'Arjun Deshmukh',
        username: 'arjun.edits',
        role: 'student',
        emailVerified: true,
        skillLevel: 'Intermediate',
        headline: 'Editor',
        bio: 'Learning',
        portfolioPublic: true,
      })
    );

    renderAuthApp('/student/courses');
    const search = screen.getByLabelText(/Search enrolled courses and chapters/i);
    fireEvent.change(search, { target: { value: 'Speed Graph' } });
    expect(screen.getByText(/After Effects Motion & Kinetic Masterclass/i)).toBeInTheDocument();
    expect(screen.queryByText(/Premiere Pro: Commercial Pacing/i)).not.toBeInTheDocument();

    fireEvent.change(search, { target: { value: '' } });
    const archiveBtns = screen.getAllByRole('button', { name: /Archive course/i });
    fireEvent.click(archiveBtns[0]);
    fireEvent.click(screen.getByRole('button', { name: /^archived$/i }));
    expect(screen.getByText(/After Effects Motion & Kinetic Masterclass/i)).toBeInTheDocument();
  });

  it('updates Student Profile settings cleanly', () => {
    window.localStorage.clear();
    window.localStorage.setItem(
      '2bhk_auth_session_v1',
      JSON.stringify({
        id: 'student-1',
        email: 'student@the2bhkverse.com',
        fullName: 'Arjun Deshmukh',
        username: 'arjun.edits',
        role: 'student',
        emailVerified: true,
        skillLevel: 'Intermediate',
        headline: 'Editor',
        bio: 'Learning',
        portfolioPublic: true,
      })
    );

    renderAuthApp('/student/profile');
    fireEvent.change(screen.getByLabelText(/Display Name/i), { target: { value: 'Arjun D.' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Profile Settings/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Profile updated cleanly/i);
  });

  it('validates Password Recovery email and displays queued status', () => {
    window.localStorage.clear();
    renderAuthApp('/forgot-password');
    fireEvent.change(screen.getByLabelText(/Account Email/i), { target: { value: 'arjun@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Send Recovery Link/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/recovery link has been queued/i);
  });
});
