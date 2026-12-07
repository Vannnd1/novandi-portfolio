import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { ViceAmbientBackdrop } from '../components/ViceAmbientBackdrop';

function parseTranslate3d(transform: string): { x: number; y: number } {
  const match = transform.match(/translate3d\(([-\d.]+)px,\s*([-\d.]+)px,\s*0(?:px)?\)/);
  if (!match) {
    throw new Error(`Expected translate3d transform, received "${transform}"`);
  }
  return { x: parseFloat(match[1]), y: parseFloat(match[2]) };
}

function installMockRaf() {
  let fakeNow = 1000;
  const callbacks = new Map<number, FrameRequestCallback>();
  let nextId = 1;

  vi.spyOn(performance, 'now').mockImplementation(() => fakeNow);
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
    const id = nextId++;
    callbacks.set(id, cb);
    return id;
  });
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
    callbacks.delete(id);
  });

  const stepFrames = (frames: number, stepMs = 40) => {
    for (let i = 0; i < frames; i++) {
      fakeNow += stepMs;
      const batch = Array.from(callbacks.values());
      callbacks.clear();
      batch.forEach((cb) => cb(fakeNow));
    }
  };

  return { stepFrames };
}

describe('ViceAmbientBackdrop', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders aurora curtains, dot-wave canvas, and vignette without lava blobs and drifts organically', () => {
    const { stepFrames } = installMockRaf();

    const { container } = render(
      <div style={{ width: 760, height: 400, position: 'relative' }}>
        <ViceAmbientBackdrop />
      </div>
    );

    const parent = container.firstChild as HTMLElement;
    const backdrop = parent.firstChild as HTMLElement;

    expect(backdrop).toHaveAttribute('aria-hidden', 'true');
    expect(backdrop.querySelector('.vice-aurora-cobalt')).toBeInTheDocument();
    expect(backdrop.querySelector('.vice-aurora-teal')).toBeInTheDocument();
    expect(backdrop.querySelector('.vice-aurora-aqua')).toBeInTheDocument();
    expect(backdrop.querySelector('.vice-aurora-violet')).toBeInTheDocument();
    expect(backdrop.querySelector('.vice-aurora-vignette')).toBeInTheDocument();
    expect(backdrop.querySelector('canvas')).toBeInTheDocument();
    expect(backdrop.querySelector('.vice-tricolor-blob')).not.toBeInTheDocument();
    expect(backdrop.querySelector('.vice-lava-pink')).not.toBeInTheDocument();

    const cobaltNode = backdrop.children[0] as HTMLElement;
    const tealNode = backdrop.children[1] as HTMLElement;
    const initialCobalt = parseTranslate3d(cobaltNode.style.transform);
    const initialTeal = parseTranslate3d(tealNode.style.transform);

    stepFrames(40, 45);

    const movedCobalt = parseTranslate3d(cobaltNode.style.transform);
    const movedTeal = parseTranslate3d(tealNode.style.transform);

    expect(movedCobalt.x !== initialCobalt.x || movedCobalt.y !== initialCobalt.y).toBe(true);
    expect(movedTeal.x !== initialTeal.x || movedTeal.y !== initialTeal.y).toBe(true);
    expect(tealNode.style.transform).toContain('skewX(');
  });

  it('draws a micro-packed honeycomb of tiny hexagons onto the canvas when 2D context is available', () => {
    const { stepFrames } = installMockRaf();
    const arcSpy = vi.fn();
    const moveToSpy = vi.fn();
    const lineToSpy = vi.fn();
    const closePathSpy = vi.fn();
    const fillSpy = vi.fn();
    const fillRectSpy = vi.fn();
    const clearRectSpy = vi.fn();
    const setTransformSpy = vi.fn();
    const createPatternSpy = vi.fn(() => ({}) as CanvasPattern);
    const mockGradient = () => ({ addColorStop: vi.fn() }) as unknown as CanvasGradient;

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
      () =>
        ({
          clearRect: clearRectSpy,
          beginPath: vi.fn(),
          moveTo: moveToSpy,
          lineTo: lineToSpy,
          closePath: closePathSpy,
          arc: arcSpy,
          fill: fillSpy,
          fillRect: fillRectSpy,
          save: vi.fn(),
          restore: vi.fn(),
          translate: vi.fn(),
          scale: vi.fn(),
          createPattern: createPatternSpy,
          createRadialGradient: vi.fn(mockGradient),
          createLinearGradient: vi.fn(mockGradient),
          setTransform: setTransformSpy,
          globalCompositeOperation: 'source-over',
          fillStyle: '',
        }) as unknown as CanvasRenderingContext2D
    );

    render(
      <div style={{ width: 760, height: 400, position: 'relative' }}>
        <ViceAmbientBackdrop />
      </div>
    );

    expect(setTransformSpy).toHaveBeenCalled();
    expect(clearRectSpy).toHaveBeenCalled();
    expect(arcSpy).not.toHaveBeenCalled();
    expect(createPatternSpy).toHaveBeenCalledTimes(1);
    expect(moveToSpy.mock.calls.length).toBeGreaterThan(100);
    // Each hexagon in the tile pattern has 1 moveTo + 5 lineTo + 1 closePath
    expect(lineToSpy.mock.calls.length).toBe(moveToSpy.mock.calls.length * 5);
    expect(closePathSpy.mock.calls.length).toBe(moveToSpy.mock.calls.length);
    // Verify micro-hexagon height (2 * r < 5px)
    const firstMoveY = moveToSpy.mock.calls[0][1] as number;
    const fourthVertexY = lineToSpy.mock.calls[2][1] as number;
    expect(fourthVertexY - firstMoveY).toBeLessThan(5);
    expect(fourthVertexY - firstMoveY).toBeGreaterThan(3.5);
    expect(fillSpy).toHaveBeenCalled();
    expect(fillRectSpy).toHaveBeenCalled();

    const fillRectsBefore = fillRectSpy.mock.calls.length;
    stepFrames(5, 40);
    expect(fillRectSpy.mock.calls.length).toBeGreaterThan(fillRectsBefore);
  });

  it('ignores mouse and touch pointer events so aurora drifts autonomously', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const { stepFrames } = installMockRaf();

    const firstRender = render(
      <div style={{ width: 640, height: 340, position: 'relative' }}>
        <ViceAmbientBackdrop />
      </div>
    );
    const firstTeal = firstRender.container.firstChild!.firstChild!.children[1] as HTMLElement;
    stepFrames(25, 40);
    const baselineTransform = firstTeal.style.transform;
    firstRender.unmount();
    vi.restoreAllMocks();

    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const secondRaf = installMockRaf();
    const secondRender = render(
      <div style={{ width: 640, height: 340, position: 'relative' }}>
        <ViceAmbientBackdrop />
      </div>
    );
    const parent = secondRender.container.firstChild as HTMLElement;
    const secondTeal = parent.firstChild!.children[1] as HTMLElement;

    fireEvent.mouseMove(parent, { clientX: 520, clientY: 90 });
    fireEvent.touchStart(parent, { touches: [{ clientX: 180, clientY: 210 }] });
    fireEvent.touchMove(parent, { touches: [{ clientX: 220, clientY: 180 }] });
    secondRaf.stepFrames(25, 40);

    expect(secondTeal.style.transform).toBe(baselineTransform);
  });

  it('pauses animation frames when offscreen and resumes when back in view', () => {
    const { stepFrames } = installMockRaf();
    let triggerInView: ((entries: IntersectionObserverEntry[]) => void) | null = null;
    const OriginalIO = globalThis.IntersectionObserver;

    globalThis.IntersectionObserver = class MockIO {
      constructor(cb: IntersectionObserverCallback) {
        triggerInView = (entries) => cb(entries, this as unknown as IntersectionObserver);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
      root = null;
      rootMargin = '';
      thresholds = [];
    } as unknown as typeof IntersectionObserver;

    try {
      const { container } = render(
        <div style={{ width: 640, height: 340, position: 'relative' }}>
          <ViceAmbientBackdrop />
        </div>
      );

      const tealNode = (container.firstChild as HTMLElement).firstChild!.children[1] as HTMLElement;
      triggerInView?.([{ isIntersecting: false } as IntersectionObserverEntry]);
      const pausedBefore = tealNode.style.transform;
      stepFrames(10, 40);
      expect(tealNode.style.transform).toBe(pausedBefore);

      triggerInView?.([{ isIntersecting: true } as IntersectionObserverEntry]);
      stepFrames(10, 40);
      expect(tealNode.style.transform).not.toBe(pausedBefore);
    } finally {
      globalThis.IntersectionObserver = OriginalIO;
    }
  });
});
