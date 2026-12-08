import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider } from '../context/ThemeContext';
import { LanguageProvider } from '../context/LanguageContext';
import { NovandiPortfolio } from '../components/NovandiPortfolio';
import { projectsDataId } from '../data/projects';

describe('NovandiPortfolio full-focus per-segment scroll', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('focuses one segment and one project per scroll, then unlocks free view at the bottom', async () => {
    let now = 1000;
    vi.spyOn(Date, 'now').mockImplementation(() => now);
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    render(
      <ThemeProvider>
        <LanguageProvider>
          <NovandiPortfolio />
        </LanguageProvider>
      </ThemeProvider>
    );

    const scrollBtn = () =>
      screen.getByRole('button', { name: /Scroll kebawah ke segmen berikutnya/i });

    // Simple navigation: only "scroll kebawah", no numbers
    expect(scrollBtn()).toHaveTextContent('scroll kebawah');
    expect(scrollBtn().textContent?.trim()).toBe('scroll kebawah');
    expect(screen.queryByText('@novandi ahmad ramdhan')).not.toBeInTheDocument();

    // Segment 1: TechnicalMetrics (Asymmetric Bento Grid)
    fireEvent.wheel(window, { deltaY: 120 });
    await waitFor(
      () => {
        expect(screen.getByLabelText('Playground & Utilitas Interaktif')).toBeInTheDocument();
        expect(screen.getByText('Code Typing Test · 15d')).toBeInTheDocument();
      },
      { timeout: 4000 }
    );

    // Segment 2: GithubHeatmap
    now += 700;
    fireEvent.wheel(window, { deltaY: 120 });
    await waitFor(() => {
      expect(screen.getByLabelText('Kalender kontribusi GitHub')).toBeInTheDocument();
    });

    // Each project counts as 1 focused segment
    for (let i = 0; i < projectsDataId.length; i++) {
      now += 700;
      fireEvent.click(scrollBtn());
      await waitFor(() => {
        expect(screen.getByText(projectsDataId[i].title)).toBeInTheDocument();
      });
      const otherProject = projectsDataId[(i + 1) % projectsDataId.length];
      expect(screen.queryByText(otherProject.title)).not.toBeInTheDocument();
    }

    // Next step: Tech Loadout
    now += 700;
    fireEvent.click(scrollBtn());
    await waitFor(() => {
      expect(screen.getByLabelText('Tech Stack')).toBeInTheDocument();
    });

    // Final step: reaches bottom and unlocks all segments freely
    now += 700;
    fireEvent.click(scrollBtn());

    await waitFor(() => {
      expect(screen.getByText('@novandi ahmad ramdhan')).toBeInTheDocument();
      expect(screen.queryByText('scroll kebawah')).not.toBeInTheDocument();
    });
    for (const project of projectsDataId) {
      expect(screen.getByText(project.title)).toBeInTheDocument();
    }
  }, 15000);
});
