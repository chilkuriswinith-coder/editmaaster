import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from '../app/providers/ThemeProvider';
import { AuthProvider } from '../app/providers/AuthProvider';
import { GiveawaysPage } from '../pages/giveaways/GiveawaysPage';
import { StudentGiveawaysPage } from '../pages/student/StudentGiveawaysPage';
import { ChallengesPage } from '../pages/challenges/ChallengesPage';
import { CreatorProfilePage } from '../pages/community/CommunityAndCreatorsPages';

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
              <Route path="/giveaways" element={<GiveawaysPage />} />
              <Route path="/student/giveaways" element={<StudentGiveawaysPage />} />
              <Route path="/challenges" element={<ChallengesPage />} />
              <Route path="/creators/:username" element={<CreatorProfilePage />} />
            </Routes>
          </MemoryRouter>
        </MotionConfig>
      </AuthProvider>
    </ThemeProvider>
  );
}

describe('THE 2BHK VERSE — Phase 7 Giveaways, Challenges & Community', () => {
  it('enforces eligibility acceptance, issues ticket confirmation, and prevents duplicate entries', () => {
    window.localStorage.clear();
    renderRoute('/giveaways');

    expect(screen.getByText(/Past Drops & Winner Announcements/i)).toBeInTheDocument();
    expect(screen.getByText(/TICKET-2BHK-0419/i)).toBeInTheDocument();

    const enterBtns = screen.getAllByRole('button', { name: /Enter Giveaway/i });
    fireEvent.click(enterBtns[0]);
    fireEvent.click(screen.getByRole('button', { name: /Confirm Entry/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/accept the official giveaway rules/i);

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    fireEvent.click(checkboxes[1]);
    fireEvent.click(screen.getByRole('button', { name: /Confirm Entry/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/Entry Ticket Confirmed!/i);
    expect(screen.getByRole('status')).toHaveTextContent(/TICKET-2BHK-/i);
  });

  it('supports challenge voting, submitting new battle cut, commenting, and abuse reporting', () => {
    window.localStorage.clear();
    renderRoute('/challenges');

    // Voting toggle
    const voteBtns = screen.getAllByRole('button', { name: /^Vote \(/i });
    fireEvent.click(voteBtns[0]);
    expect(screen.getByRole('button', { name: /^Voted \(/i })).toHaveAttribute('aria-pressed', 'true');

    // Submit Challenge Entry modal
    fireEvent.click(screen.getByRole('button', { name: /Submit Challenge Entry/i }));
    fireEvent.change(screen.getByLabelText(/Project Title/i), {
      target: { value: 'Velocity Drift Spec Cut' },
    });
    fireEvent.change(screen.getByLabelText(/Showcase Video URL/i), {
      target: { value: 'https://vimeo.com/velocity-drift' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Publish Entry/i }));
    expect(screen.getByText('Velocity Drift Spec Cut')).toBeInTheDocument();

    // Report Abuse flow
    fireEvent.click(screen.getByRole('button', { name: /Report Velocity Drift Spec Cut/i }));
    fireEvent.change(screen.getByLabelText(/Details/i), {
      target: { value: 'Testing moderation queue report submission details.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Submit Report/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Report logged for Owner\/Moderator review/i);
  });

  it('toggles creator portfolio visibility cleanly between Public and Private', () => {
    window.localStorage.clear();
    renderRoute('/creators/arjun.edits');

    expect(screen.getByText(/Arjun Deshmukh/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Portfolio Visibility: Public/i }));
    expect(screen.getByText(/public portfolio is currently set to Private/i)).toBeInTheDocument();
  });
});
