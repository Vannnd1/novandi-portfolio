import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '../context/ThemeContext';
import { LanguageProvider } from '../context/LanguageContext';
import { TechnicalMetrics } from '../components/portfolio/TechnicalMetrics';
import { CommandPalette } from '../components/CommandPalette';

describe('Code Typing Test Bento & CommandPalette', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('tracks accuracy, completes on full snippet, and saves best WPM', () => {
    render(
      <ThemeProvider>
        <LanguageProvider>
          <TechnicalMetrics />
        </LanguageProvider>
      </ThemeProvider>
    );

    const input = screen.getByLabelText('Ketik cuplikan kode di sini');
    fireEvent.change(input, {
      target: { value: "const guard = (role: string) => role !== 'creator' && canApprove(role);" },
    });

    expect(screen.getByText('Selesai! Tekan reset untuk ulang')).toBeInTheDocument();
    expect(screen.getByText(/100%/)).toBeInTheDocument();
    expect(Number(localStorage.getItem('novan_typing_best_wpm'))).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: 'PY' }));
    expect(screen.getByText('Klik kotak kode lalu ketik untuk mulai')).toBeInTheDocument();
  });

  it('opens CommandPalette from the launcher button', () => {
    const onOpenCommandPalette = vi.fn();

    render(
      <ThemeProvider>
        <LanguageProvider>
          <TechnicalMetrics onOpenCommandPalette={onOpenCommandPalette} />
        </LanguageProvider>
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Buka Command Palette/i }));
    expect(onOpenCommandPalette).toHaveBeenCalledTimes(1);
  });

  it('filters commands and opens a project from CommandPalette', () => {
    const onSelectProject = vi.fn();
    const onClose = vi.fn();
    const onNavigateSection = vi.fn();

    render(
      <ThemeProvider>
        <LanguageProvider>
          <CommandPalette
            isOpen={true}
            onClose={onClose}
            onSelectProject={onSelectProject}
            onNavigateSection={onNavigateSection}
          />
        </LanguageProvider>
      </ThemeProvider>
    );

    const searchInput = screen.getByPlaceholderText(/Ketik nama proyek/i);
    fireEvent.change(searchInput, { target: { value: 'RetailInsight' } });

    const match = screen.getByRole('button', { name: /RetailInsight AI/i });
    fireEvent.click(match);

    expect(onSelectProject).toHaveBeenCalledWith('retailinsight-ai');
    expect(onClose).toHaveBeenCalled();
  });
});
