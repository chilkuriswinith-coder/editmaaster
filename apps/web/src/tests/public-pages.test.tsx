import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from '../app/providers/ThemeProvider';
import { ExploreCoursesPage } from '../pages/public/ExploreCoursesPage';
import { SoftwareDetailPage } from '../pages/public/SoftwareDetailPage';
import { CourseDetailsPage } from '../pages/public/CourseDetailsPage';
import { ContactPage } from '../pages/public/AboutAndContactPages';
import { GiveawaysPage } from '../pages/giveaways/GiveawaysPage';
import { CommunityPage } from '../pages/community/CommunityAndCreatorsPages';

function withProviders(node: React.ReactNode, initialEntries: string[] = ['/']) {
  return render(
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <MemoryRouter
          initialEntries={initialEntries}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          {node}
        </MemoryRouter>
      </MotionConfig>
    </ThemeProvider>
  );
}

describe('THE 2BHK VERSE — Phase 4 Public Website Pages', () => {
  it('filters courses by query and resets empty states on ExploreCoursesPage', () => {
    withProviders(<ExploreCoursesPage />);
    const search = screen.getByLabelText(/Search courses/i);
    fireEvent.change(search, { target: { value: 'DaVinci' } });
    expect(screen.getByText(/DaVinci Resolve: ACES Color Grading/i)).toBeInTheDocument();

    fireEvent.change(search, { target: { value: 'nonexistent-xyz-course' } });
    expect(screen.getByText(/No courses match your active filter combination/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Clear All Filters/i }));
    expect(screen.getByText(/After Effects Motion & Kinetic Masterclass/i)).toBeInTheDocument();
  });

  it('renders SoftwareDetailPage learning path and related courses', () => {
    withProviders(
      <Routes>
        <Route path="/software/:slug" element={<SoftwareDetailPage />} />
      </Routes>,
      ['/software/davinci-resolve']
    );

    expect(screen.getByRole('heading', { name: /^DaVinci Resolve$/i, level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/Recommended Learning Path/i)).toBeInTheDocument();
    expect(screen.getByText(/ACEScct Look Development/i)).toBeInTheDocument();
  });

  it('toggles curriculum modules and posts a preview review on CourseDetailsPage', () => {
    withProviders(
      <Routes>
        <Route path="/courses/:slug" element={<CourseDetailsPage />} />
      </Routes>,
      ['/courses/after-effects-kinetic-masterclass']
    );

    expect(screen.getByText(/Introduction to Motion Inertia/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /3D Cameras, Null Objects/i }));
    expect(screen.getByText(/Two-Node Camera Rig Architecture/i)).toBeInTheDocument();

    const input = screen.getByLabelText(/Add a Course Review/i);
    fireEvent.change(input, { target: { value: 'Incredible speed graph lessons and workflow clarity.' } });
    fireEvent.click(screen.getByRole('button', { name: /Post Review/i }));
    expect(screen.getByText(/Preview review added locally/i)).toBeInTheDocument();
  });

  it('opens giveaway eligibility modal and validates contact inquiries', () => {
    window.localStorage.clear();
    withProviders(<GiveawaysPage />);
    const entryBtns = screen.getAllByRole('button', { name: /Enter Giveaway/i });
    fireEvent.click(entryBtns[0]);
    expect(screen.getByRole('dialog', { name: /Giveaway entry registration/i })).toBeInTheDocument();

    withProviders(<ContactPage />);
    fireEvent.click(screen.getByRole('button', { name: /Send Message/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Please enter your name/i);
  });

  it('toggles likes on CommunityPage', () => {
    window.localStorage.clear();
    withProviders(<CommunityPage />);
    const likeBtns = screen.getAllByRole('button');
    fireEvent.click(likeBtns[0]);
    expect(likeBtns[0]).toHaveAttribute('aria-pressed', 'true');
  });
});
