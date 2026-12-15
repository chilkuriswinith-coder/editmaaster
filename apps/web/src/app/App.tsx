import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { ROLES } from '@2bhk/shared';
import { ThemeProvider } from './providers/ThemeProvider';
import { AuthProvider } from './providers/AuthProvider';
import { RequireAuth } from './guards/RequireAuth';
import { GridBackdrop } from '../components/common/GridBackdrop';
import { PromoAnnouncementBar } from '../components/home/PromoAnnouncementBar';
import { FloatingNavbar } from '../components/navigation/FloatingNavbar';
import { SiteFooter } from '../components/navigation/SiteFooter';
import { MotionScrollBar, PageTransition } from '../animations/MotionPrimitives';
import { HomePage } from '../pages/public/HomePage';

const ExploreCoursesPage = lazy(() =>
  import('../pages/public/ExploreCoursesPage').then((m) => ({ default: m.ExploreCoursesPage }))
);
const SoftwareCategoriesPage = lazy(() =>
  import('../pages/public/SoftwareCategoriesPage').then((m) => ({
    default: m.SoftwareCategoriesPage,
  }))
);
const SoftwareDetailPage = lazy(() =>
  import('../pages/public/SoftwareDetailPage').then((m) => ({
    default: m.SoftwareDetailPage,
  }))
);
const CourseDetailsPage = lazy(() =>
  import('../pages/public/CourseDetailsPage').then((m) => ({ default: m.CourseDetailsPage }))
);
const VideoLearningPage = lazy(() =>
  import('../pages/lms/VideoLearningPage').then((m) => ({ default: m.VideoLearningPage }))
);
const InstructorsPage = lazy(() =>
  import('../pages/public/InstructorsPage').then((m) => ({ default: m.InstructorsPage }))
);
const AssignmentsPublicPage = lazy(() =>
  import('../pages/public/PublicShowcaseHubs').then((m) => ({
    default: m.AssignmentsPublicPage,
  }))
);
const GiveawaysPage = lazy(() =>
  import('../pages/giveaways/GiveawaysPage').then((m) => ({
    default: m.GiveawaysPage,
  }))
);
const ChallengesPage = lazy(() =>
  import('../pages/challenges/ChallengesPage').then((m) => ({
    default: m.ChallengesPage,
  }))
);
const CommunityPage = lazy(() =>
  import('../pages/community/CommunityAndCreatorsPages').then((m) => ({
    default: m.CommunityPage,
  }))
);
const CreatorProfilePage = lazy(() =>
  import('../pages/community/CommunityAndCreatorsPages').then((m) => ({
    default: m.CreatorProfilePage,
  }))
);
const AboutPage = lazy(() =>
  import('../pages/public/AboutAndContactPages').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('../pages/public/AboutAndContactPages').then((m) => ({ default: m.ContactPage }))
);

// Phase 8 Auth Pages
const LoginPage = lazy(() =>
  import('../pages/auth/AuthPages').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('../pages/auth/AuthPages').then((m) => ({ default: m.RegisterPage }))
);
const VerifyEmailPage = lazy(() =>
  import('../pages/auth/AuthPages').then((m) => ({ default: m.VerifyEmailPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('../pages/auth/AuthPages').then((m) => ({ default: m.ForgotPasswordPage }))
);

// Phase 6-8 Student Workspace Pages
const StudentDashboardPage = lazy(() =>
  import('../pages/student/StudentWorkspacePages').then((m) => ({
    default: m.StudentDashboardPage,
  }))
);
const StudentMyCoursesPage = lazy(() =>
  import('../pages/student/StudentWorkspacePages').then((m) => ({
    default: m.StudentMyCoursesPage,
  }))
);
const StudentProgressPage = lazy(() =>
  import('../pages/student/StudentWorkspacePages').then((m) => ({
    default: m.StudentProgressPage,
  }))
);
const StudentSavedAndNotesPage = lazy(() =>
  import('../pages/student/StudentWorkspacePages').then((m) => ({
    default: m.StudentSavedAndNotesPage,
  }))
);
const StudentCertificatesPage = lazy(() =>
  import('../pages/student/StudentWorkspacePages').then((m) => ({
    default: m.StudentCertificatesPage,
  }))
);
const StudentAiRoadmapHubPage = lazy(() =>
  import('../pages/student/StudentWorkspacePages').then((m) => ({
    default: m.StudentAiRoadmapHubPage,
  }))
);
const StudentNotificationsPage = lazy(() =>
  import('../pages/student/StudentWorkspacePages').then((m) => ({
    default: m.StudentNotificationsPage,
  }))
);
const StudentProfilePage = lazy(() =>
  import('../pages/student/StudentWorkspacePages').then((m) => ({
    default: m.StudentProfilePage,
  }))
);
const StudentAssignmentsPage = lazy(() =>
  import('../pages/student/StudentAssignmentsPage').then((m) => ({
    default: m.StudentAssignmentsPage,
  }))
);
const AssignmentSubmitPage = lazy(() =>
  import('../pages/student/AssignmentSubmitPage').then((m) => ({
    default: m.AssignmentSubmitPage,
  }))
);
const StudentGiveawaysPage = lazy(() =>
  import('../pages/student/StudentGiveawaysPage').then((m) => ({
    default: m.StudentGiveawaysPage,
  }))
);

// Phase 6-8 Instructor Workspace Pages
const InstructorDashboardPage = lazy(() =>
  import('../pages/instructor/InstructorWorkspacePages').then((m) => ({
    default: m.InstructorDashboardPage,
  }))
);
const InstructorCoursesPage = lazy(() =>
  import('../pages/instructor/InstructorWorkspacePages').then((m) => ({
    default: m.InstructorCoursesPage,
  }))
);
const InstructorAnalyticsPage = lazy(() =>
  import('../pages/instructor/InstructorWorkspacePages').then((m) => ({
    default: m.InstructorAnalyticsPage,
  }))
);
const InstructorProfilePage = lazy(() =>
  import('../pages/instructor/InstructorWorkspacePages').then((m) => ({
    default: m.InstructorProfilePage,
  }))
);
const InstructorAssignmentsPage = lazy(() =>
  import('../pages/instructor/InstructorAssignmentsPage').then((m) => ({
    default: m.InstructorAssignmentsPage,
  }))
);
const AdminOverviewPage = lazy(() =>
  import('../pages/admin/AdminOverviewAndOpsPages').then((m) => ({
    default: m.AdminOverviewPage,
  }))
);
const AdminAnalyticsPage = lazy(() =>
  import('../pages/admin/AdminOverviewAndOpsPages').then((m) => ({
    default: m.AdminAnalyticsPage,
  }))
);
const AdminUsersPage = lazy(() =>
  import('../pages/admin/AdminOverviewAndOpsPages').then((m) => ({
    default: m.AdminUsersPage,
  }))
);
const AdminCoursesPage = lazy(() =>
  import('../pages/admin/AdminOverviewAndOpsPages').then((m) => ({
    default: m.AdminCoursesPage,
  }))
);
const AdminGiveawaysPage = lazy(() =>
  import('../pages/admin/AdminOverviewAndOpsPages').then((m) => ({
    default: m.AdminGiveawaysPage,
  }))
);
const AdminModerationPage = lazy(() =>
  import('../pages/admin/AdminOverviewAndOpsPages').then((m) => ({
    default: m.AdminModerationPage,
  }))
);
const AdminThemeStudioPage = lazy(() =>
  import('../pages/admin/AdminStudioPages').then((m) => ({
    default: m.AdminThemeStudioPage,
  }))
);
const AdminAppearanceStudioPage = lazy(() =>
  import('../pages/admin/AdminStudioPages').then((m) => ({
    default: m.AdminAppearanceStudioPage,
  }))
);
const AdminHomepageBuilderPage = lazy(() =>
  import('../pages/admin/AdminStudioPages').then((m) => ({
    default: m.AdminHomepageBuilderPage,
  }))
);
const AdminAssetsPage = lazy(() =>
  import('../pages/admin/AdminStudioPages').then((m) => ({
    default: m.AdminAssetsPage,
  }))
);
const AdminAiStudioPage = lazy(() =>
  import('../pages/admin/AdminIntelligenceAndSecurityPages').then((m) => ({
    default: m.AdminAiStudioPage,
  }))
);
const AdminSecurityAndAuditPage = lazy(() =>
  import('../pages/admin/AdminIntelligenceAndSecurityPages').then((m) => ({
    default: m.AdminSecurityAndAuditPage,
  }))
);

function RouteLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center font-mono text-xs uppercase tracking-[0.2em] text-accent">
      LOADING STAGE...
    </div>
  );
}

function AppShell() {
  const location = useLocation();
  const isTheatreRoute = location.pathname.startsWith('/learn/');

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      <MotionScrollBar />
      <GridBackdrop />
      {!isTheatreRoute && <PromoAnnouncementBar />}
      {!isTheatreRoute && <FloatingNavbar />}
      <div className="flex-1">
        <AnimatePresence mode="wait">
          <PageTransition key={location.pathname}>
            <Suspense fallback={<RouteLoader />}>
              <Routes location={location}>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/explore" element={<ExploreCoursesPage />} />
                <Route path="/courses" element={<ExploreCoursesPage />} />
                <Route path="/courses/:slug" element={<CourseDetailsPage />} />
                <Route path="/learn/:slug" element={<VideoLearningPage />} />
                <Route path="/software" element={<SoftwareCategoriesPage />} />
                <Route path="/software/:slug" element={<SoftwareDetailPage />} />
                <Route path="/instructors" element={<InstructorsPage />} />
                <Route path="/instructors/:slug" element={<InstructorsPage />} />
                <Route path="/assignments" element={<AssignmentsPublicPage />} />
                <Route path="/giveaways" element={<GiveawaysPage />} />
                <Route path="/challenges" element={<ChallengesPage />} />
                <Route path="/community" element={<CommunityPage />} />
                <Route path="/creators/:username" element={<CreatorProfilePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />

                {/* Authentication Routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/verify-email" element={<VerifyEmailPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />

                {/* Protected Student Workspace */}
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
                  path="/student/progress"
                  element={
                    <RequireAuth>
                      <StudentProgressPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/student/assignments"
                  element={
                    <RequireAuth>
                      <StudentAssignmentsPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/student/assignments/:id/submit"
                  element={
                    <RequireAuth>
                      <AssignmentSubmitPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/student/giveaways"
                  element={
                    <RequireAuth>
                      <StudentGiveawaysPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/student/certificates"
                  element={
                    <RequireAuth>
                      <StudentCertificatesPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/student/saved"
                  element={
                    <RequireAuth>
                      <StudentSavedAndNotesPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/student/bookmarks"
                  element={
                    <RequireAuth>
                      <StudentSavedAndNotesPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/student/notes"
                  element={
                    <RequireAuth>
                      <StudentSavedAndNotesPage />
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
                <Route
                  path="/student/roadmap"
                  element={
                    <RequireAuth>
                      <StudentAiRoadmapHubPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/student/quizzes"
                  element={
                    <RequireAuth>
                      <StudentAiRoadmapHubPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/student/notifications"
                  element={
                    <RequireAuth>
                      <StudentNotificationsPage />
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

                {/* Protected Instructor Workspace */}
                <Route
                  path="/instructor"
                  element={
                    <RequireAuth allowedRoles={[ROLES.INSTRUCTOR, ROLES.OWNER_ADMIN]}>
                      <InstructorDashboardPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/instructor/courses"
                  element={
                    <RequireAuth allowedRoles={[ROLES.INSTRUCTOR, ROLES.OWNER_ADMIN]}>
                      <InstructorCoursesPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/instructor/lessons"
                  element={
                    <RequireAuth allowedRoles={[ROLES.INSTRUCTOR, ROLES.OWNER_ADMIN]}>
                      <InstructorCoursesPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/instructor/assignments"
                  element={
                    <RequireAuth allowedRoles={[ROLES.INSTRUCTOR, ROLES.OWNER_ADMIN]}>
                      <InstructorAssignmentsPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/instructor/submissions"
                  element={
                    <RequireAuth allowedRoles={[ROLES.INSTRUCTOR, ROLES.OWNER_ADMIN]}>
                      <InstructorAssignmentsPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/instructor/analytics"
                  element={
                    <RequireAuth allowedRoles={[ROLES.INSTRUCTOR, ROLES.OWNER_ADMIN]}>
                      <InstructorAnalyticsPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/instructor/profile"
                  element={
                    <RequireAuth allowedRoles={[ROLES.INSTRUCTOR, ROLES.OWNER_ADMIN]}>
                      <InstructorProfilePage />
                    </RequireAuth>
                  }
                />

                {/* Owner-Only Control Centre Routes */}
                <Route
                  path="/admin"
                  element={
                    <RequireAuth allowedRoles={[ROLES.OWNER_ADMIN]}>
                      <AdminOverviewPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/admin/analytics"
                  element={
                    <RequireAuth allowedRoles={[ROLES.OWNER_ADMIN]}>
                      <AdminAnalyticsPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <RequireAuth allowedRoles={[ROLES.OWNER_ADMIN]}>
                      <AdminUsersPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/admin/courses"
                  element={
                    <RequireAuth allowedRoles={[ROLES.OWNER_ADMIN]}>
                      <AdminCoursesPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/admin/giveaways"
                  element={
                    <RequireAuth allowedRoles={[ROLES.OWNER_ADMIN]}>
                      <AdminGiveawaysPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/admin/moderation"
                  element={
                    <RequireAuth allowedRoles={[ROLES.OWNER_ADMIN]}>
                      <AdminModerationPage />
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
                  path="/admin/appearance"
                  element={
                    <RequireAuth allowedRoles={[ROLES.OWNER_ADMIN]}>
                      <AdminAppearanceStudioPage defaultTab="typography" />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/admin/motion"
                  element={
                    <RequireAuth allowedRoles={[ROLES.OWNER_ADMIN]}>
                      <AdminAppearanceStudioPage defaultTab="motion" />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/admin/homepage"
                  element={
                    <RequireAuth allowedRoles={[ROLES.OWNER_ADMIN]}>
                      <AdminHomepageBuilderPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/admin/assets"
                  element={
                    <RequireAuth allowedRoles={[ROLES.OWNER_ADMIN]}>
                      <AdminAssetsPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/admin/ai"
                  element={
                    <RequireAuth allowedRoles={[ROLES.OWNER_ADMIN]}>
                      <AdminAiStudioPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/admin/security"
                  element={
                    <RequireAuth allowedRoles={[ROLES.OWNER_ADMIN]}>
                      <AdminSecurityAndAuditPage mode="security" />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/admin/audit"
                  element={
                    <RequireAuth allowedRoles={[ROLES.OWNER_ADMIN]}>
                      <AdminSecurityAndAuditPage mode="audit" />
                    </RequireAuth>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </PageTransition>
        </AnimatePresence>
      </div>
      {!isTheatreRoute && <SiteFooter />}
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MotionConfig reducedMotion="user">
          <BrowserRouter
            future={{
              v7_startTransition: true,
              v7_relativeSplatPath: true,
            }}
          >
            <AppShell />
          </BrowserRouter>
        </MotionConfig>
      </AuthProvider>
    </ThemeProvider>
  );
}
