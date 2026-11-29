import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { ScrambleText } from '../components/ScrambleText';
import { HeroSection } from '../components/portfolio/HeroSection';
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

    const { container } = render(<ScrambleText text="Novandi" lockWidth />);
    const visual = container.querySelector('[aria-hidden="true"] span:last-child')!;
    expect(visual.textContent).toBe('Novandi');
  });

  it('keeps HeroSection heading accessible immediately on initial render', () => {
    render(
      <LanguageProvider>
        <HeroSection onExploreWorks={() => {}} />
      </LanguageProvider>
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Novandi Ahmad Ramdhan' })
    ).toBeInTheDocument();
  });
});
