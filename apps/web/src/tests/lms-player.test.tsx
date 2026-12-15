import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from '../app/providers/ThemeProvider';
import { VideoLearningPage } from '../pages/lms/VideoLearningPage';

function renderPlayer() {
  window.localStorage.clear();
  return render(
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <MemoryRouter
          initialEntries={['/learn/after-effects-kinetic-masterclass']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/learn/:slug" element={<VideoLearningPage />} />
          </Routes>
        </MemoryRouter>
      </MotionConfig>
    </ThemeProvider>
  );
}

describe('THE 2BHK VERSE — Phase 5 Course Video Learning System', () => {
  it('renders collapsible curriculum, updates completion progress, and advances lessons', () => {
    renderPlayer();
    expect(screen.getByText(/0% completed/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Text Animations — Motion Graphics Class 1/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Complete and Continue/i }));
    expect(screen.getByText(/20% completed/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Speed Graphs & Physical Inertia Curves/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Collapse curriculum sidebar/i }));
    expect(screen.queryByLabelText(/Course curriculum navigation/i)).not.toBeInTheDocument();
  });

  it('supports adding timestamped notes, bookmarks, and downloadable resources', () => {
    renderPlayer();
    fireEvent.click(screen.getByRole('button', { name: /Forward 10 seconds/i }));

    fireEvent.click(screen.getByRole('tab', { name: /Notes/i }));
    const noteInput = screen.getByLabelText(/Write timestamped lesson note/i);
    fireEvent.change(noteInput, { target: { value: 'Check peak graph curve here' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Note/i }));
    expect(screen.getByText('Check peak graph curve here')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '00:10' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Bookmarks/i }));
    const bmInput = screen.getByLabelText(/Bookmark label/i);
    fireEvent.change(bmInput, { target: { value: 'Key Easing Point' } });
    fireEvent.click(screen.getByRole('button', { name: /Bookmark Frame/i }));
    expect(screen.getByText('Key Easing Point')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Resources/i }));
    const dlButtons = screen.getAllByRole('button', { name: /Download/i });
    fireEvent.click(dlButtons[0]);
    expect(screen.getByRole('button', { name: /Prepared/i })).toBeInTheDocument();
  });

  it('opens Discuss drawer, filters hashtags, and posts new comments', () => {
    renderPlayer();
    fireEvent.click(screen.getByRole('button', { name: /Discuss \(2\)/i }));
    const dialog = screen.getByRole('dialog', { name: /Lesson discussions drawer/i });
    expect(dialog).toBeInTheDocument();

    const commentBox = screen.getByLabelText(/Write a discussion comment/i);
    fireEvent.change(commentBox, { target: { value: 'Testing #motioncurve workflow!' } });
    fireEvent.click(screen.getByRole('button', { name: /^Post$/i }));
    expect(screen.getByText(/Testing #motioncurve workflow!/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /#motioncurve · 1/i })).toBeInTheDocument();
  });

  it('handles playback settings, simulated error recovery, and live recording view', () => {
    renderPlayer();
    fireEvent.click(screen.getByRole('button', { name: /Playback speed and quality settings/i }));
    fireEvent.click(screen.getByRole('button', { name: '1.5x' }));
    expect(screen.getByRole('button', { name: /Playback speed and quality settings/i })).toHaveTextContent('1.5x');

    fireEvent.click(screen.getByRole('button', { name: /Test Playback Error Fallback/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Stream Playback Interrupted/i);
    fireEvent.click(screen.getByRole('button', { name: /Retry Signed Playback/i }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    // Switch to live recording lesson
    fireEvent.click(screen.getByRole('button', { name: /Weekend Live Critique/i }));
    expect(screen.getByText(/Live class ended · Recording ready/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /View recording/i }));
    expect(screen.queryByText(/Live class ended · Recording ready/i)).not.toBeInTheDocument();
  });
});
