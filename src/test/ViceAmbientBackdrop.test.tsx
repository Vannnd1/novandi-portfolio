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

  it('renders multiple lava lamp blobs that rise and sink with thermal convection', () => {
    const { stepFrames } = installMockRaf();

    const { container } = render(
      <div style={{ width: 640, height: 340, position: 'relative' }}>
        <ViceAmbientBackdrop />
      </div>
    );

    const parent = container.firstChild as HTMLElement;
    const backdrop = parent.firstChild as HTMLElement;

    expect(backdrop).toHaveAttribute('aria-hidden', 'true');
    expect(backdrop.children.length).toBe(6);
    expect(backdrop.querySelector('.vice-tricolor-blob')).toBeInTheDocument();
    expect(backdrop.querySelector('.vice-lava-pink')).toBeInTheDocument();
    expect(backdrop.querySelector('.vice-lava-cyan')).toBeInTheDocument();

    const pinkNode = backdrop.children[1] as HTMLElement;
    const cyanNode = backdrop.children[2] as HTMLElement;
    const initialPink = parseTranslate3d(pinkNode.style.transform);
    const initialCyan = parseTranslate3d(cyanNode.style.transform);

    stepFrames(30, 40);

    const movedPink = parseTranslate3d(pinkNode.style.transform);
    const movedCyan = parseTranslate3d(cyanNode.style.transform);

    // Pink starts warm near bottom -> rises (y decreases); Cyan starts cool near top -> sinks (y increases).
    expect(movedPink.y).toBeLessThan(initialPink.y);
    expect(movedCyan.y).toBeGreaterThan(initialCyan.y);
  });

  it('tracks mouse hover move/leave cleanly without losing multi-blob presence', () => {
    const { stepFrames } = installMockRaf();

    const { container } = render(
      <div style={{ width: 640, height: 340, position: 'relative' }}>
        <ViceAmbientBackdrop />
      </div>
    );

    const parent = container.firstChild as HTMLElement;
    const backdrop = parent.firstChild as HTMLElement;
    const leadNode = backdrop.children[0] as HTMLElement;

    fireEvent.mouseMove(parent, { clientX: 520, clientY: 90 });
    stepFrames(25, 30);

    // Lead blob center (x - hw=150, y - hh=160) should converge to (520 - 150, 90 - 160) = (370, -70)
    const hoveredLead = parseTranslate3d(leadNode.style.transform);
    expect(Math.abs(hoveredLead.x - 370)).toBeLessThan(5);
    expect(Math.abs(hoveredLead.y - -70)).toBeLessThan(5);

    fireEvent.mouseLeave(parent);
    stepFrames(20, 40);

    // After mouse leaves, lead blob drifts back toward natural thermal motion
    const releasedLead = parseTranslate3d(leadNode.style.transform);
    expect(releasedLead.y).not.toBe(hoveredLead.y);
  });

  it('preserves touch start/move/end gestures cleanly', () => {
    const { stepFrames } = installMockRaf();

    const { container } = render(
      <div style={{ width: 640, height: 340, position: 'relative' }}>
        <ViceAmbientBackdrop />
      </div>
    );

    const parent = container.firstChild as HTMLElement;
    const backdrop = parent.firstChild as HTMLElement;
    const leadNode = backdrop.children[0] as HTMLElement;

    fireEvent.touchStart(parent, {
      touches: [{ clientX: 180, clientY: 210 }],
    });
    fireEvent.touchMove(parent, {
      touches: [{ clientX: 200, clientY: 220 }],
    });
    stepFrames(25, 30);

    const touchedLead = parseTranslate3d(leadNode.style.transform);
    expect(Math.abs(touchedLead.x - (200 - 150))).toBeLessThan(5);
    expect(Math.abs(touchedLead.y - (220 - 160))).toBeLessThan(5);

    fireEvent.touchEnd(parent, { touches: [] });
    stepFrames(15, 40);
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

      const pinkNode = (container.firstChild as HTMLElement).firstChild!.children[1] as HTMLElement;
      triggerInView?.([{ isIntersecting: false } as IntersectionObserverEntry]);
      const pausedBefore = pinkNode.style.transform;
      stepFrames(10, 40);
      expect(pinkNode.style.transform).toBe(pausedBefore);

      triggerInView?.([{ isIntersecting: true } as IntersectionObserverEntry]);
      stepFrames(10, 40);
      expect(pinkNode.style.transform).not.toBe(pausedBefore);
    } finally {
      globalThis.IntersectionObserver = OriginalIO;
    }
  });
});
