import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface ViceAmbientBackdropProps {
  className?: string;
}

interface AuroraCurtainSpec {
  id: string;
  sizeClass: string;
  colorClass: string;
  defaultW: number;
  defaultH: number;
  initXRatio: number;
  initYRatio: number;
  baseOpacity: number;
  opacitySwing: number;
  swaySpeedX: number;
  swaySpeedY: number;
  freqX: number;
  freqY: number;
  skewRange: number;
  baseSkew: number;
  phase: number;
  pointerWeight: number;
}

interface AuroraCurtainState {
  spec: AuroraCurtainSpec;
  hw: number;
  hh: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetVx: number;
  targetVy: number;
  nextWanderAt: number;
  phaseOffset: number;
  skewDeg: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
}

interface PointerState {
  active: boolean;
  x: number;
  y: number;
  clientX: number;
  clientY: number;
  hasClient: boolean;
}

const AURORA_CURTAINS: AuroraCurtainSpec[] = [
  {
    id: 'aurora-cobalt',
    sizeClass: 'w-[72%] h-[115%] min-w-[340px] min-h-[260px]',
    colorClass: 'vice-aurora-cobalt',
    defaultW: 540,
    defaultH: 420,
    initXRatio: 0.34,
    initYRatio: 0.62,
    baseOpacity: 0.85,
    opacitySwing: 0.16,
    swaySpeedX: 26,
    swaySpeedY: 12,
    freqX: 0.24,
    freqY: 0.31,
    skewRange: 14,
    baseSkew: -10,
    phase: 0.4,
    pointerWeight: 0.12,
  },
  {
    id: 'aurora-teal',
    sizeClass: 'w-[46%] h-[126%] min-w-[240px] min-h-[280px]',
    colorClass: 'vice-aurora-teal',
    defaultW: 360,
    defaultH: 460,
    initXRatio: 0.72,
    initYRatio: 0.56,
    baseOpacity: 0.88,
    opacitySwing: 0.22,
    swaySpeedX: 30,
    swaySpeedY: 14,
    freqX: 0.29,
    freqY: 0.37,
    skewRange: 18,
    baseSkew: 8,
    phase: 1.9,
    pointerWeight: 0.24,
  },
  {
    id: 'aurora-aqua',
    sizeClass: 'w-[60%] h-[108%] min-w-[290px] min-h-[240px]',
    colorClass: 'vice-aurora-aqua',
    defaultW: 460,
    defaultH: 380,
    initXRatio: 0.54,
    initYRatio: 0.48,
    baseOpacity: 0.78,
    opacitySwing: 0.2,
    swaySpeedX: 24,
    swaySpeedY: 11,
    freqX: 0.21,
    freqY: 0.27,
    skewRange: 16,
    baseSkew: -4,
    phase: 3.4,
    pointerWeight: 0.18,
  },
  {
    id: 'aurora-violet',
    sizeClass: 'w-[56%] h-[104%] min-w-[270px] min-h-[230px]',
    colorClass: 'vice-aurora-violet',
    defaultW: 420,
    defaultH: 360,
    initXRatio: 0.24,
    initYRatio: 0.46,
    baseOpacity: 0.72,
    opacitySwing: 0.18,
    swaySpeedX: 22,
    swaySpeedY: 10,
    freqX: 0.19,
    freqY: 0.33,
    skewRange: 15,
    baseSkew: 12,
    phase: 4.8,
    pointerWeight: 0.08,
  },
];

// 6 batched dot styles: [0..2] cool indigo/blue tiers, [3..5] bright aurora cyan/teal tiers
const DARK_DOT_PALETTE = [
  'rgba(147, 197, 253, 0.14)',
  'rgba(147, 197, 253, 0.28)',
  'rgba(147, 197, 253, 0.46)',
  'rgba(103, 232, 249, 0.22)',
  'rgba(103, 232, 249, 0.42)',
  'rgba(103, 232, 249, 0.62)',
] as const;

const LIGHT_DOT_PALETTE = [
  'rgba(99, 102, 241, 0.09)',
  'rgba(99, 102, 241, 0.16)',
  'rgba(99, 102, 241, 0.25)',
  'rgba(8, 145, 178, 0.12)',
  'rgba(8, 145, 178, 0.21)',
  'rgba(8, 145, 178, 0.3)',
] as const;

function createAuroraCurtains(width: number, height: number): AuroraCurtainState[] {
  return AURORA_CURTAINS.map((spec, idx) => {
    const jitter = (Math.random() - 0.5) * 0.08;
    const phaseOffset = Math.random() * Math.PI * 2;
    return {
      spec,
      hw: spec.defaultW / 2,
      hh: spec.defaultH / 2,
      x: width * (spec.initXRatio + jitter),
      y: height * (spec.initYRatio + jitter * 0.5),
      vx: 0,
      vy: 0,
      targetVx: (Math.random() - 0.5) * spec.swaySpeedX,
      targetVy: (Math.random() - 0.5) * spec.swaySpeedY,
      nextWanderAt: 1.5 + idx * 0.9 + Math.random() * 2.2,
      phaseOffset,
      skewDeg: spec.baseSkew,
      scaleX: 1,
      scaleY: 1,
      opacity: spec.baseOpacity,
    };
  });
}

function applyCurtainTransform(curtain: AuroraCurtainState, el: HTMLDivElement | null) {
  if (!el) return;
  const tx = (curtain.x - curtain.hw).toFixed(1);
  const ty = (curtain.y - curtain.hh).toFixed(1);
  el.style.transform = `translate3d(${tx}px, ${ty}px, 0) skewX(${curtain.skewDeg.toFixed(1)}deg) scale(${curtain.scaleX.toFixed(3)}, ${curtain.scaleY.toFixed(3)})`;
  el.style.opacity = curtain.opacity.toFixed(3);
}

function updateAuroraCurtain(
  curtain: AuroraCurtainState,
  width: number,
  height: number,
  dt: number,
  elapsed: number,
  pointer: PointerState
) {
  const { spec } = curtain;
  const p = spec.phase + curtain.phaseOffset;

  if (elapsed >= curtain.nextWanderAt) {
    curtain.targetVx = (Math.random() - 0.5) * spec.swaySpeedX * 1.4;
    curtain.targetVy = (Math.random() - 0.5) * spec.swaySpeedY * 1.3;
    curtain.nextWanderAt = elapsed + 2.4 + Math.random() * 3.4;
  }

  let desiredVx =
    curtain.targetVx +
    Math.sin(elapsed * spec.freqX + p) * spec.swaySpeedX +
    Math.cos(elapsed * spec.freqX * 0.61 + p * 1.3) * (spec.swaySpeedX * 0.45);

  let desiredVy =
    curtain.targetVy +
    Math.cos(elapsed * spec.freqY + p) * spec.swaySpeedY +
    Math.sin(elapsed * spec.freqY * 0.53 + p * 0.8) * (spec.swaySpeedY * 0.4);

  if (pointer.active) {
    desiredVx += (pointer.x - curtain.x) * spec.pointerWeight * 0.7;
    desiredVy += (pointer.y - curtain.y) * spec.pointerWeight * 0.45;
  }

  // Soft sky bounds keep curtains drifting across the card without leaving bare corners.
  const minX = width * 0.14;
  const maxX = width * 0.86;
  const minY = height * 0.28;
  const maxY = height * 0.78;

  if (curtain.x < minX) desiredVx += (minX - curtain.x) * 0.75;
  else if (curtain.x > maxX) desiredVx -= (curtain.x - maxX) * 0.75;

  if (curtain.y < minY) desiredVy += (minY - curtain.y) * 0.85;
  else if (curtain.y > maxY) desiredVy -= (curtain.y - maxY) * 0.85;

  const velBlend = 1 - Math.exp(-1.5 * dt);
  curtain.vx += (desiredVx - curtain.vx) * velBlend;
  curtain.vy += (desiredVy - curtain.vy) * velBlend;
  curtain.x += curtain.vx * dt;
  curtain.y += curtain.vy * dt;

  const targetSkew =
    spec.baseSkew +
    Math.sin(elapsed * 0.28 + p) * spec.skewRange +
    Math.max(-10, Math.min(10, curtain.vx * 0.25));
  const targetScaleX = 1 + Math.sin(elapsed * 0.22 + p * 0.7) * 0.16;
  const targetScaleY = 1 + Math.cos(elapsed * 0.26 + p * 1.1) * 0.14;
  const targetOpacity = Math.max(
    0.35,
    Math.min(
      1,
      spec.baseOpacity +
        Math.sin(elapsed * 0.42 + p) * spec.opacitySwing +
        Math.cos(elapsed * 0.19 + p * 1.6) * (spec.opacitySwing * 0.5)
    )
  );

  const shapeBlend = 1 - Math.exp(-1.8 * dt);
  curtain.skewDeg += (targetSkew - curtain.skewDeg) * shapeBlend;
  curtain.scaleX += (targetScaleX - curtain.scaleX) * shapeBlend;
  curtain.scaleY += (targetScaleY - curtain.scaleY) * shapeBlend;
  curtain.opacity += (targetOpacity - curtain.opacity) * shapeBlend;
}

function drawAuroraDotMesh(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  elapsed: number,
  curtains: AuroraCurtainState[],
  pointer: PointerState,
  buckets: number[][],
  isCoarsePointer: boolean,
  isDark: boolean
) {
  ctx.clearRect(0, 0, width, height);
  if (width <= 0 || height <= 0) return;

  for (let b = 0; b < buckets.length; b++) {
    buckets[b].length = 0;
  }

  const bandTop = height * 0.18;
  const bandHeight = height * 0.64;
  const cols = isCoarsePointer
    ? Math.min(28, Math.max(14, Math.round(width / 15)))
    : Math.min(82, Math.max(28, Math.round(width / 12)));
  const rows = isCoarsePointer
    ? Math.min(16, Math.max(8, Math.round(bandHeight / 14)))
    : Math.min(24, Math.max(10, Math.round(bandHeight / 11)));
  const dotSize = isDark ? 1.5 : 1.4;

  const tealCurtain = curtains[1];
  const aquaCurtain = curtains[2];
  const invTealW = 1 / Math.max(80, width * 0.26);
  const invTealH = 1 / Math.max(80, height * 0.42);
  const invAquaW = 1 / Math.max(90, width * 0.34);
  const invAquaH = 1 / Math.max(80, height * 0.38);

  for (let r = 0; r < rows; r++) {
    const v = rows > 1 ? r / (rows - 1) : 0.5;
    const rowFade = Math.sin(v * Math.PI);
    const baseY = bandTop + v * bandHeight;

    for (let c = 0; c < cols; c++) {
      const u = cols > 1 ? c / (cols - 1) : 0.5;
      const colFade = Math.sin(u * Math.PI);

      // Layered traveling waves gently bend the dot matrix like a drifting aurora ribbon.
      const wave1 = Math.sin(u * 6.2 + elapsed * 0.32 + v * 1.9) * (height * 0.055);
      const wave2 = Math.cos(u * 10.4 - elapsed * 0.21 + v * 2.8) * (height * 0.028);
      const waveX = Math.sin(v * 4.4 + elapsed * 0.27 + u * 3.1) * (width * 0.011);

      const x = width * (0.05 + u * 0.9) + waveX;
      const y = baseY + wave1 + wave2;

      const dTealSq = (x - tealCurtain.x) * invTealW;
      const dTealYSq = (y - tealCurtain.y) * invTealH;
      const dAquaSq = (x - aquaCurtain.x) * invAquaW;
      const dAquaYSq = (y - aquaCurtain.y) * invAquaH;

      const curtainGlow = Math.max(
        Math.exp(-(dTealSq * dTealSq + dTealYSq * dTealYSq) * 1.6),
        Math.exp(-(dAquaSq * dAquaSq + dAquaYSq * dAquaYSq) * 1.4) * 0.85
      );

      let pointerBoost = 0;
      if (pointer.active) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        pointerBoost = Math.exp(-(dx * dx + dy * dy) / (150 * 150)) * 0.32;
      }

      const foldShimmer = 0.5 + 0.5 * Math.sin(u * 8.4 + elapsed * 0.46 + v * 3.5);
      const intensity = rowFade * colFade * (0.08 + 0.54 * curtainGlow + 0.22 * foldShimmer + pointerBoost);
      if (intensity < 0.06) continue;

      const tier = intensity > 0.44 ? 2 : intensity > 0.22 ? 1 : 0;
      const isTeal = curtainGlow + pointerBoost * 0.5 > 0.44;
      buckets[(isTeal ? 3 : 0) + tier].push(x, y);
    }
  }

  const palette = isDark ? DARK_DOT_PALETTE : LIGHT_DOT_PALETTE;
  for (let b = 0; b < buckets.length; b++) {
    const pts = buckets[b];
    if (pts.length === 0) continue;
    ctx.fillStyle = palette[b];
    ctx.beginPath();
    for (let i = 0; i < pts.length; i += 2) {
      ctx.rect(pts[i], pts[i + 1], dotSize, dotSize);
    }
    ctx.fill();
  }
}

export const ViceAmbientBackdrop: React.FC<ViceAmbientBackdropProps> = ({ className = '' }) => {
  const shouldReduceMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const curtainRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const wrapperEl = wrapperRef.current;
    const parentTarget = wrapperEl?.parentElement;
    if (!wrapperEl || !parentTarget) return;

    const isCoarsePointer =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

    const getSize = () => ({
      width: parentTarget.clientWidth || 760,
      height: parentTarget.clientHeight || 400,
    });

    let { width, height } = getSize();
    const curtains = createAuroraCurtains(width, height);
    const activeCount = isCoarsePointer ? 3 : curtains.length;
    const dotBuckets: number[][] = [[], [], [], [], [], []];
    const ctx = canvasRef.current?.getContext('2d') ?? null;

    const syncCanvasSize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, isCoarsePointer ? 1 : 1.5);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    const refreshBounds = () => {
      for (let i = 0; i < curtains.length; i++) {
        const el = curtainRefs.current[i];
        if (el && el.offsetWidth > 0) {
          curtains[i].hw = el.offsetWidth / 2;
          curtains[i].hh = el.offsetHeight / 2;
        } else {
          curtains[i].hw = curtains[i].spec.defaultW / 2;
          curtains[i].hh = curtains[i].spec.defaultH / 2;
        }
      }
    };

    const pointer: PointerState = {
      active: false,
      x: width / 2,
      y: height / 2,
      clientX: 0,
      clientY: 0,
      hasClient: false,
    };

    const renderFrame = (elapsedNow: number) => {
      for (let i = 0; i < activeCount; i++) {
        applyCurtainTransform(curtains[i], curtainRefs.current[i] ?? null);
      }
      if (ctx) {
        const isDark = document.documentElement.classList.contains('dark');
        drawAuroraDotMesh(
          ctx,
          width,
          height,
          elapsedNow,
          curtains,
          pointer,
          dotBuckets,
          isCoarsePointer,
          isDark
        );
      }
    };

    syncCanvasSize();
    refreshBounds();
    renderFrame(0);

    if (shouldReduceMotion) {
      return;
    }

    let lastTouchAt = -Infinity;
    let isInView = true;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const handleResize = () => {
      const next = getSize();
      width = next.width;
      height = next.height;
      syncCanvasSize();
      refreshBounds();
      for (let i = 0; i < curtains.length; i++) {
        curtains[i].x = Math.min(width, Math.max(0, curtains[i].x));
        curtains[i].y = Math.min(height, Math.max(0, curtains[i].y));
      }
      renderFrame(elapsed);
    };

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(handleResize);
      observer.observe(parentTarget);
    }

    const updatePointerFromClient = (clientX: number, clientY: number) => {
      const rect = parentTarget.getBoundingClientRect();
      pointer.clientX = clientX;
      pointer.clientY = clientY;
      pointer.hasClient = true;
      pointer.x = clientX - rect.left;
      pointer.y = clientY - rect.top;
      pointer.active = true;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (performance.now() - lastTouchAt < 500) return;
      updatePointerFromClient(e.clientX, e.clientY);
    };

    const handlePointerClear = () => {
      pointer.active = false;
    };

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      lastTouchAt = performance.now();
      updatePointerFromClient(touch.clientX, touch.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      lastTouchAt = performance.now();
      const rect = parentTarget.getBoundingClientRect();
      const hasBox = rect.width > 0 && rect.height > 0;
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      if (!hasBox || (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height)) {
        updatePointerFromClient(touch.clientX, touch.clientY);
      } else {
        pointer.active = false;
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      lastTouchAt = performance.now();
      if (e.touches.length === 0) {
        pointer.active = false;
      }
    };

    const handleScroll = () => {
      if (!pointer.active || !pointer.hasClient) return;
      const rect = parentTarget.getBoundingClientRect();
      const x = pointer.clientX - rect.left;
      const y = pointer.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        pointer.x = x;
        pointer.y = y;
      } else {
        pointer.active = false;
      }
    };

    parentTarget.addEventListener('mousemove', handleMouseMove, { passive: true });
    parentTarget.addEventListener('mouseleave', handlePointerClear);
    parentTarget.addEventListener('touchstart', handleTouchStart, { passive: true });
    parentTarget.addEventListener('touchmove', handleTouchMove, { passive: true });
    parentTarget.addEventListener('touchend', handleTouchEnd, { passive: true });
    parentTarget.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    const step = (now: number) => {
      if (!isInView || document.hidden) {
        rafId = 0;
        return;
      }

      const rawDtMs = now - lastTime;
      // Throttle passive mobile aurora motion to ~24fps to protect GPU/battery while keeping touch tracking responsive.
      if (isCoarsePointer && !pointer.active && rawDtMs < 40) {
        rafId = window.requestAnimationFrame(step);
        return;
      }

      const dt = Math.min(rawDtMs / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      for (let i = 0; i < activeCount; i++) {
        updateAuroraCurtain(curtains[i], width, height, dt, elapsed, pointer);
      }

      renderFrame(elapsed);
      rafId = window.requestAnimationFrame(step);
    };

    const syncLoopState = () => {
      const shouldRun = isInView && !document.hidden;
      if (shouldRun && rafId === 0) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(step);
      } else if (!shouldRun && rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (entry) {
            isInView = entry.isIntersecting;
            syncLoopState();
          }
        },
        { rootMargin: '100px 0px' }
      );
      intersectionObserver.observe(parentTarget);
    }

    document.addEventListener('visibilitychange', syncLoopState);
    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener('visibilitychange', syncLoopState);
      parentTarget.removeEventListener('mousemove', handleMouseMove);
      parentTarget.removeEventListener('mouseleave', handlePointerClear);
      parentTarget.removeEventListener('touchstart', handleTouchStart);
      parentTarget.removeEventListener('touchmove', handleTouchMove);
      parentTarget.removeEventListener('touchend', handleTouchEnd);
      parentTarget.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [shouldReduceMotion]);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className}`}
    >
      {AURORA_CURTAINS.map((spec, idx) => (
        <div
          key={spec.id}
          ref={(el) => {
            curtainRefs.current[idx] = el;
          }}
          className={`absolute top-0 left-0 blur-[12px] sm:blur-[26px] ${spec.sizeClass} ${spec.colorClass}${idx >= 3 ? ' hidden sm:block' : ''}`}
          style={{ transformOrigin: 'center', willChange: 'transform, opacity' }}
        />
      ))}

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      />

      <div className="vice-aurora-vignette pointer-events-none absolute inset-0" />
    </div>
  );
};
