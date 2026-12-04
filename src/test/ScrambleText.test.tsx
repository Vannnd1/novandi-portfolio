import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { ScrambleText } from '../components/ScrambleText';
import { HeroSection } from '../components/portfolio/HeroSection';
import { TimelineSection } from '../components/portfolio/TimelineSection';
import { LanguageProvider } from '../context/LanguageContext';

let mockReducedMotion = false;
let mockInView = true;

vi.mock('motion/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('motion/react')>();
  return {
    ...actual,
    useReducedMotion: () => mockReducedMotion,
    useInView: () => mockInView,
  };
});

describe('ScrambleText', () => {
  afterEach(() => {
    mockReducedMotion = false;
    mockInView = true;
    vi.useRealTimers();
  });

  it('starts with scrambled letters preserving punctuation and settles to target text', () => {
    vi.useFakeTimers();

    const { container } = render(<ScrambleText text="novan.arm" duration={400} />);

    expect(screen.getByText('novan.arm')).toHaveClass('sr-only');

    const visual = container.querySelector('[aria-hidden="true"]')!;
    const initial = visual.textContent ?? '';
    expect(initial).toHaveLength('novan.arm'.length);
    expect(initial[5]).toBe('.');
    expect(initial).not.toBe('novan.arm');

    act(() => {
      vi.advanceTimersByTime(600);
    });

    expect(visual.textContent).toBe('novan.arm');
  });

  it('waits until in view before decoding when triggerOnView is enabled', () => {
    vi.useFakeTimers();
    mockInView = false;

    const { container, rerender } = render(
      <ScrambleText text="novan" duration={400} triggerOnView />
    );

    const visual = container.querySelector('[aria-hidden="true"]')!;
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(visual.textContent).not.toBe('novan');

    mockInView = true;
    rerender(<ScrambleText text="novan" duration={400} triggerOnView />);

    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(visual.textContent).toBe('novan');
  });

  it('renders target text immediately when reduced motion is preferred', () => {
    mockReducedMotion = true;

    const { container } = render(<ScrambleText text="halo, saya" />);
    const visual = container.querySelector('[aria-hidden="true"]')!;
    expect(visual.textContent).toBe('halo, saya');
  });

  it('skips scramble loop on coarse pointer touch devices to save mobile CPU', () => {
    const matchSpy = vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: query === '(pointer: coarse)',
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }));

    try {
      const { container } = render(<ScrambleText text="halo mobile" duration={400} />);
      const visual = container.querySelector('[aria-hidden="true"]')!;
      expect(visual.textContent).toBe('halo mobile');
      expect(container.querySelectorAll('.scramble-word')).toHaveLength(0);
    } finally {
      matchSpy.mockRestore();
    }
  });

  it('locks word boxes and keeps narrow letters width-safe while scrambling', () => {
    vi.useFakeTimers();

    const { container } = render(
      <ScrambleText text="Ili—uji" className="vice-sunset-text" duration={400} />
    );

    const wordBoxes = container.querySelectorAll('.scramble-word');
    expect(wordBoxes).toHaveLength(2);
    expect(wordBoxes[0]).toHaveAttribute('data-word', 'Ili');
    expect(wordBoxes[1]).toHaveAttribute('data-word', 'uji');
    expect(wordBoxes[0].querySelector('.scramble-word-text')).toHaveClass('vice-sunset-text');

    const visual = container.querySelector('[aria-hidden="true"]')!;
    const scrambled = visual.textContent ?? '';
    expect(scrambled).toHaveLength('Ili—uji'.length);
    expect(scrambled[3]).toBe('—');
    expect('IJL').toContain(scrambled[0]);
    expect('ijl').toContain(scrambled[1]);
    expect('ijl').toContain(scrambled[2]);
    expect('ijl').toContain(scrambled[5]);
    expect('ijl').toContain(scrambled[6]);

    act(() => {
      vi.advanceTimersByTime(600);
    });

    expect(container.querySelectorAll('.scramble-word')).toHaveLength(0);
    expect(visual.textContent).toBe('Ili—uji');
    expect(visual).toHaveClass('vice-sunset-text');
  });

  it('keeps HeroSection heading and bio text accessible immediately on initial render', () => {
    render(
      <LanguageProvider>
        <HeroSection onExploreWorks={() => {}} />
      </LanguageProvider>
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /Novandi.*Ahmad.*Ramdhan/
    );
    expect(screen.getByText(/seorang software engineer/i)).toBeInTheDocument();
  });

  it('applies ScrambleText to experience and education tabs while preserving accessible text', () => {
    vi.useFakeTimers();

    const { container: expContainer } = render(
      <LanguageProvider>
        <TimelineSection type="experience" />
      </LanguageProvider>
    );

    expect(screen.getByText(/Terpilih dalam program beasiswa talenta digital/i)).toHaveClass(
      'sr-only'
    );
    expect(expContainer.querySelectorAll('.scramble-word').length).toBeGreaterThan(0);

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(expContainer.querySelectorAll('.scramble-word')).toHaveLength(0);

    const { container: eduContainer } = render(
      <LanguageProvider>
        <TimelineSection type="education" />
      </LanguageProvider>
    );

    expect(screen.getByText(/Kurikulum sarjana komprehensif/i)).toHaveClass('sr-only');
    expect(eduContainer.querySelectorAll('.scramble-word').length).toBeGreaterThan(0);

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(eduContainer.querySelectorAll('.scramble-word')).toHaveLength(0);
  });
});
