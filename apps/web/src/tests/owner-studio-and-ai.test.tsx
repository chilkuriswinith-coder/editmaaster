import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ROLES } from '@2bhk/shared';
import { ThemeProvider } from '../app/providers/ThemeProvider';
import { AuthProvider } from '../app/providers/AuthProvider';
import { RequireAuth } from '../app/guards/RequireAuth';
import { LoginPage } from '../pages/auth/AuthPages';
import { AdminOverviewPage } from '../pages/admin/AdminOverviewAndOpsPages';
import { AdminThemeStudioPage } from '../pages/admin/AdminStudioPages';
import { StudentAiRoadmapHubPage } from '../pages/student/StudentWorkspacePages';

function renderProtectedAdminApp(initialEntry: string) {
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
              <Route
                path="/admin"
                element={
                  <RequireAuth allowedRoles={[ROLES.OWNER_ADMIN]}>
                    <AdminOverviewPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/admin/themes"
                element={
                  <RequireAuth allowedRoles={[ROLES.OWNER_ADMIN]}>
                    <AdminThemeStudioPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/student/ai"
                element={
                  <RequireAuth>
                    <StudentAiRoadmapHubPage />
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

describe('THE 2BHK VERSE — Phases 10–12 Owner Control Centre & Server AI UI', () => {
  it('blocks client-side localStorage owner_admin tampering without an API bearer token', () => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.localStorage.setItem(
      '2bhk_auth_session_v1',
      JSON.stringify({
        id: 'spoof-1',
        email: 'hacker@domain.com',
        fullName: 'Spoof User',
        username: 'spoof',
        role: ROLES.OWNER_ADMIN,
        emailVerified: true,
        skillLevel: 'Beginner',
        headline: 'Fake',
        bio: '',
        portfolioPublic: true,
      })
    );

    renderProtectedAdminApp('/admin');
    expect(screen.getByText(/403 · Role Access Restricted/i)).toBeInTheDocument();
  });

  it('prevents instructor role from accessing /admin/themes', () => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.localStorage.setItem(
      '2bhk_auth_session_v1',
      JSON.stringify({
        id: 'inst-1',
        email: 'sana@the2bhkverse.com',
        fullName: 'Sana',
        username: 'sana.motion',
        role: ROLES.INSTRUCTOR,
        emailVerified: true,
        skillLevel: 'Advanced',
        headline: 'Instructor',
        bio: '',
        portfolioPublic: true,
      })
    );

    renderProtectedAdminApp('/admin/themes');
    expect(screen.getByText(/403 · Role Access Restricted/i)).toBeInTheDocument();
  });

  it('renders Owner Control Centre & Theme Studio when verified API token & owner session exist', () => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.sessionStorage.setItem('2bhk_api_token_v1', 'verified.jwt.placeholder');
    window.localStorage.setItem(
      '2bhk_auth_session_v1',
      JSON.stringify({
        id: 'owner-1',
        email: 'owner@the2bhkverse.com',
        fullName: 'Studio Owner',
        username: 'owner.2bhk',
        role: ROLES.OWNER_ADMIN,
        isOwner: true,
        emailVerified: true,
        skillLevel: 'Advanced',
        headline: 'Sole Owner',
        bio: '',
        portfolioPublic: true,
      })
    );

    renderProtectedAdminApp('/admin/themes');
    expect(screen.getByRole('heading', { name: /Theme Studio\./i })).toBeInTheDocument();
    expect(screen.getByText(/cyber blue/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText(/chartreuse/i));
    expect(document.documentElement.dataset.theme).toBe('chartreuse');
  });

  it('displays AI integrity disclosure and never simulates fake AI responses offline', () => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.localStorage.setItem(
      '2bhk_auth_session_v1',
      JSON.stringify({
        id: 'stu-1',
        email: 'arjun@the2bhkverse.com',
        fullName: 'Arjun',
        username: 'arjun.edits',
        role: ROLES.STUDENT,
        emailVerified: true,
        skillLevel: 'Intermediate',
        headline: 'Editor',
        bio: '',
        portfolioPublic: true,
      })
    );

    renderProtectedAdminApp('/student/ai');
    expect(screen.getByText(/cannot inspect uploaded video frames/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Run AI Module/i }));
    expect(
      screen.getByText(/require an authenticated API session token/i)
    ).toBeInTheDocument();
  });
});
