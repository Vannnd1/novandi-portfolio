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

interface DotCell {
  bx: number;
  by: number;
  u: number;
  v: number;
  edgeFade: number;
  phase: number;
  speed: number;
  bias: number;
  hueBucket: 0 | 1 | 2;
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
    baseOpacity: 0.62,
    opacitySwing: 0.14,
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
    baseOpacity: 0.66,
    opacitySwing: 0.18,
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
    baseOpacity: 0.58,
    opacitySwing: 0.16,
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
    baseOpacity: 0.52,
    opacitySwing: 0.14,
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

// Batched circle fill styles:
// 0: resting base circles, 1..3: cobalt/cyan/teal medium glow, 4..6: cobalt/cyan/teal bright lit, 7..9: soft outer halos
const DARK_DOT_STYLES = [
  'rgba(148, 197, 255, 0.13)',
  'rgba(96, 165, 250, 0.42)',
  'rgba(56, 189, 248, 0.46)',
  'rgba(45, 212, 191, 0.46)',
  'rgba(147, 197, 253, 0.88)',
  'rgba(103, 232, 249, 0.94)',
  'rgba(94, 234, 212, 0.92)',
  'rgba(59, 130, 246, 0.2)',
  'rgba(0, 217, 255, 0.24)',
  'rgba(45, 212, 191, 0.22)',
] as const;

const LIGHT_DOT_STYLES = [
  'rgba(59, 130, 246, 0.1)',
  'rgba(37, 99, 235, 0.26)',
  'rgba(2, 132, 199, 0.28)',
  'rgba(13, 148, 136, 0.28)',
  'rgba(29, 78, 216, 0.56)',
  'rgba(8, 145, 178, 0.62)',
  'rgba(15, 118, 110, 0.6)',
  'rgba(37, 99, 235, 0.12)',
  'rgba(14, 165, 233, 0.15)',
  'rgba(20, 184, 166, 0.14)',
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

function createDotGrid(width: number, height: number, isCoarsePointer: boolean): DotCell[] {
  if (width <= 0 || height <= 0) return [];

  const spacing = isCoarsePointer ? 13 : 10;
  const padX = width * 0.04;
  const bandTop = height * 0.09;
  const bandHeight = height * 0.82;
  const cols = Math.min(isCoarsePointer ? 34 : 92, Math.max(12, Math.floor((width - padX * 2) / spacing)));
  const rows = Math.min(isCoarsePointer ? 30 : 40, Math.max(8, Math.floor(bandHeight / spacing)));
  const stepX = cols > 1 ? (width - padX * 2) / (cols - 1) : 0;
  const stepY = rows > 1 ? bandHeight / (rows - 1) : 0;

  const cells: DotCell[] = [];
  for (let r = 0; r < rows; r++) {
    const v = rows > 1 ? r / (rows - 1) : 0.5;
    const rowFade = Math.pow(Math.sin(v * Math.PI), 0.65);
    const stagger = (r % 2) * (stepX * 0.45);
    const by = bandTop + r * stepY;

    for (let c = 0; c < cols; c++) {
      const u = cols > 1 ? c / (cols - 1) : 0.5;
      const colFade = Math.pow(Math.sin(u * Math.PI), 0.65);
      const edgeFade = rowFade * colFade;
      if (edgeFade < 0.08) continue;

      const bx = padX + c * stepX + stagger * (1 - u * 0.3);
      const hueRoll = Math.random();
      const hueBucket: 0 | 1 | 2 = hueRoll < 0.34 ? 0 : hueRoll < 0.72 ? 1 : 2;

      cells.push({
        bx,
        by,
        u,
        v,
        edgeFade,
        phase: Math.random() * Math.PI * 2,
        speed: 0.75 + Math.random() * 1.55,
        bias: Math.random(),
        hueBucket,
      });
    }
  }
  return cells;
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
    0.28,
    Math.min(
      0.85,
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
  cells: DotCell[],
  curtains: AuroraCurtainState[],
  pointer: PointerState,
  buckets: number[][],
  isCoarsePointer: boolean,
  isDark: boolean
) {
  ctx.clearRect(0, 0, width, height);
  if (width <= 0 || height <= 0 || cells.length === 0) return;

  for (let b = 0; b < buckets.length; b++) {
    buckets[b].length = 0;
  }

  const tealCurtain = curtains[1];
  const aquaCurtain = curtains[2];
  const invTealW = 1 / Math.max(80, width * 0.28);
  const invTealH = 1 / Math.max(80, height * 0.42);
  const invAquaW = 1 / Math.max(90, width * 0.34);
  const invAquaH = 1 / Math.max(80, height * 0.38);

  const baseR = isCoarsePointer ? 1.85 : 1.95;
  const midR = isCoarsePointer ? 2.25 : 2.35;
  const litR = isCoarsePointer ? 2.75 : 2.9;
  const haloR = isCoarsePointer ? 5.2 : 6.0;
  const waveAmpY = height * 0.032;
  const waveAmpX = width * 0.008;

  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    const x = cell.bx + Math.sin(cell.v * 4.2 + elapsed * 0.35 + cell.u * 2.8) * waveAmpX;
    const y =
      cell.by +
      Math.sin(cell.u * 5.6 + elapsed * 0.32 + cell.v * 1.8) * waveAmpY +
      Math.cos(cell.u * 8.4 - elapsed * 0.22 + cell.v * 2.4) * (waveAmpY * 0.45);

    const dxTeal = (x - tealCurtain.x) * invTealW;
    const dyTeal = (y - tealCurtain.y) * invTealH;
    const dxAqua = (x - aquaCurtain.x) * invAquaW;
    const dyAqua = (y - aquaCurtain.y) * invAquaH;

    const curtainGlow = Math.max(
      Math.exp(-(dxTeal * dxTeal + dyTeal * dyTeal) * 1.5),
      Math.exp(-(dxAqua * dxAqua + dyAqua * dyAqua) * 1.35) * 0.85
    );

    let pointerBoost = 0;
    if (pointer.active) {
      const dx = x - pointer.x;
      const dy = y - pointer.y;
      pointerBoost = Math.exp(-(dx * dx + dy * dy) / (140 * 140)) * 0.45;
    }

    // Independent per-circle random pulse + aurora flare create organic random glowing dots.
    const rawTwinkle = Math.sin(elapsed * cell.speed + cell.phase);
    const sparkle = rawTwinkle > 0 ? rawTwinkle * rawTwinkle * rawTwinkle : 0;
    const secondaryPulse = 0.5 + 0.5 * Math.sin(elapsed * (cell.speed * 0.47) + cell.phase * 1.7);

    const energy =
      cell.edgeFade *
      (0.14 + sparkle * (0.44 + cell.bias * 0.42) + secondaryPulse * 0.14 + curtainGlow * 0.34 + pointerBoost);

    if (energy >= 0.58) {
      buckets[4 + cell.hueBucket].push(x, y);
      buckets[7 + cell.hueBucket].push(x, y);
    } else if (energy >= 0.32) {
      buckets[1 + cell.hueBucket].push(x, y);
    } else {
      buckets[0].push(x, y);
    }
  }

  const styles = isDark ? DARK_DOT_STYLES : LIGHT_DOT_STYLES;
  const radii = [baseR, midR, midR, midR, litR, litR, litR, haloR, haloR, haloR];

  // Draw soft outer halos first so crisp glowing circle cores sit cleanly on top.
  const drawOrder = [0, 7, 8, 9, 1, 2, 3, 4, 5, 6];
  for (let idx = 0; idx < drawOrder.length; idx++) {
    const b = drawOrder[idx];
    const pts = buckets[b];
    if (pts.length === 0) continue;

    const r = radii[b];
    ctx.fillStyle = styles[b];
    ctx.beginPath();
    for (let i = 0; i < pts.length; i += 2) {
      const cx = pts[i];
      const cy = pts[i + 1];
      ctx.moveTo(cx + r, cy);
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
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
    let dotCells = createDotGrid(width, height, isCoarsePointer);
    const activeCount = isCoarsePointer ? 3 : curtains.length;
    const dotBuckets: number[][] = [[], [], [], [], [], [], [], [], [], []];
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
          dotCells,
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
      dotCells = createDotGrid(width, height, isCoarsePointer);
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
