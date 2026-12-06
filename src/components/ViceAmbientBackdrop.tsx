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

interface HexCell {
  bx: number;
  by: number;
  u: number;
  v: number;
  softMask: number;
  organicDrift: number;
}

interface HexGrid {
  cells: HexCell[];
  pitchR: number;
}

const SQRT3 = Math.sqrt(3);
const SQRT3_HALF = SQRT3 / 2;

const AURORA_CURTAINS: AuroraCurtainSpec[] = [
  {
    id: 'aurora-cobalt',
    sizeClass: 'w-[76%] h-[120%] min-w-[340px] min-h-[260px]',
    colorClass: 'vice-aurora-cobalt',
    defaultW: 540,
    defaultH: 420,
    initXRatio: 0.34,
    initYRatio: 0.62,
    baseOpacity: 0.56,
    opacitySwing: 0.1,
    swaySpeedX: 13,
    swaySpeedY: 6,
    freqX: 0.13,
    freqY: 0.17,
    skewRange: 10,
    baseSkew: -8,
    phase: 0.4,
    pointerWeight: 0.08,
  },
  {
    id: 'aurora-teal',
    sizeClass: 'w-[48%] h-[128%] min-w-[240px] min-h-[280px]',
    colorClass: 'vice-aurora-teal',
    defaultW: 360,
    defaultH: 460,
    initXRatio: 0.72,
    initYRatio: 0.56,
    baseOpacity: 0.6,
    opacitySwing: 0.12,
    swaySpeedX: 15,
    swaySpeedY: 7,
    freqX: 0.15,
    freqY: 0.19,
    skewRange: 12,
    baseSkew: 6,
    phase: 1.9,
    pointerWeight: 0.14,
  },
  {
    id: 'aurora-aqua',
    sizeClass: 'w-[64%] h-[112%] min-w-[290px] min-h-[240px]',
    colorClass: 'vice-aurora-aqua',
    defaultW: 460,
    defaultH: 380,
    initXRatio: 0.52,
    initYRatio: 0.48,
    baseOpacity: 0.52,
    opacitySwing: 0.1,
    swaySpeedX: 12,
    swaySpeedY: 5,
    freqX: 0.11,
    freqY: 0.15,
    skewRange: 10,
    baseSkew: -4,
    phase: 3.4,
    pointerWeight: 0.1,
  },
  {
    id: 'aurora-violet',
    sizeClass: 'w-[58%] h-[108%] min-w-[270px] min-h-[230px]',
    colorClass: 'vice-aurora-violet',
    defaultW: 420,
    defaultH: 360,
    initXRatio: 0.24,
    initYRatio: 0.48,
    baseOpacity: 0.46,
    opacitySwing: 0.1,
    swaySpeedX: 11,
    swaySpeedY: 5,
    freqX: 0.1,
    freqY: 0.16,
    skewRange: 9,
    baseSkew: 9,
    phase: 4.8,
    pointerWeight: 0.05,
  },
];

// Tightly packed honeycomb hexagon aurora palette:
// [0]: subtle resting full-card hexagons
// [1..2]: soft cobalt/blue aurora wave tiers
// [3..4]: calm teal/cyan aurora wave tiers
const DARK_HEX_STYLES = [
  'rgba(125, 175, 235, 0.065)',
  'rgba(96, 165, 250, 0.14)',
  'rgba(125, 211, 252, 0.23)',
  'rgba(45, 212, 191, 0.17)',
  'rgba(103, 232, 249, 0.27)',
] as const;

const LIGHT_HEX_STYLES = [
  'rgba(37, 99, 235, 0.045)',
  'rgba(37, 99, 235, 0.1)',
  'rgba(2, 132, 199, 0.17)',
  'rgba(13, 148, 136, 0.12)',
  'rgba(8, 145, 178, 0.2)',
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
      nextWanderAt: 2.5 + idx * 1.1 + Math.random() * 3.0,
      phaseOffset,
      skewDeg: spec.baseSkew,
      scaleX: 1,
      scaleY: 1,
      opacity: spec.baseOpacity,
    };
  });
}

function createHexGrid(width: number, height: number, isCoarsePointer: boolean): HexGrid {
  if (width <= 0 || height <= 0) return { cells: [], pitchR: 0 };

  const minPitch = isCoarsePointer ? 8.2 : 6.4;
  const maxCells = isCoarsePointer ? 1500 : 5200;
  const areaPerHex = 1.5 * SQRT3 * minPitch * minPitch;
  const pitchR =
    width * height <= areaPerHex * maxCells
      ? minPitch
      : Math.sqrt((width * height) / (1.5 * SQRT3 * maxCells));

  const stepX = SQRT3 * pitchR;
  const stepY = 1.5 * pitchR;
  const cols = Math.ceil(width / stepX) + 2;
  const rows = Math.ceil(height / stepY) + 1;

  const cells: HexCell[] = [];
  for (let r = 0; r < rows; r++) {
    const by = r * stepY;
    const v = Math.min(1, Math.max(0, by / height));
    // Softly calm the upper sky edge while keeping dense hexagons full edge-to-edge across the box.
    const topCalm = 0.52 + 0.48 * Math.min(1, v / 0.25);
    const stagger = r % 2 === 1 ? -stepX * 0.5 : 0;

    for (let c = 0; c < cols; c++) {
      const bx = c * stepX + stagger;
      const u = Math.min(1, Math.max(0, bx / width));
      cells.push({
        bx,
        by,
        u,
        v,
        softMask: topCalm,
        organicDrift: Math.random() * Math.PI * 2,
      });
    }
  }
  return { cells, pitchR };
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
    curtain.targetVx = (Math.random() - 0.5) * spec.swaySpeedX * 1.3;
    curtain.targetVy = (Math.random() - 0.5) * spec.swaySpeedY * 1.2;
    curtain.nextWanderAt = elapsed + 3.6 + Math.random() * 4.4;
  }

  let desiredVx =
    curtain.targetVx +
    Math.sin(elapsed * spec.freqX + p) * spec.swaySpeedX +
    Math.cos(elapsed * spec.freqX * 0.61 + p * 1.3) * (spec.swaySpeedX * 0.4);

  let desiredVy =
    curtain.targetVy +
    Math.cos(elapsed * spec.freqY + p) * spec.swaySpeedY +
    Math.sin(elapsed * spec.freqY * 0.53 + p * 0.8) * (spec.swaySpeedY * 0.35);

  if (pointer.active) {
    desiredVx += (pointer.x - curtain.x) * spec.pointerWeight * 0.5;
    desiredVy += (pointer.y - curtain.y) * spec.pointerWeight * 0.35;
  }

  // Soft sky bounds keep curtains drifting calmly across the card.
  const minX = width * 0.14;
  const maxX = width * 0.86;
  const minY = height * 0.28;
  const maxY = height * 0.78;

  if (curtain.x < minX) desiredVx += (minX - curtain.x) * 0.55;
  else if (curtain.x > maxX) desiredVx -= (curtain.x - maxX) * 0.55;

  if (curtain.y < minY) desiredVy += (minY - curtain.y) * 0.65;
  else if (curtain.y > maxY) desiredVy -= (curtain.y - maxY) * 0.65;

  const velBlend = 1 - Math.exp(-0.9 * dt);
  curtain.vx += (desiredVx - curtain.vx) * velBlend;
  curtain.vy += (desiredVy - curtain.vy) * velBlend;
  curtain.x += curtain.vx * dt;
  curtain.y += curtain.vy * dt;

  const targetSkew =
    spec.baseSkew +
    Math.sin(elapsed * 0.14 + p) * spec.skewRange +
    Math.max(-6, Math.min(6, curtain.vx * 0.18));
  const targetScaleX = 1 + Math.sin(elapsed * 0.12 + p * 0.7) * 0.12;
  const targetScaleY = 1 + Math.cos(elapsed * 0.14 + p * 1.1) * 0.1;
  const targetOpacity = Math.max(
    0.26,
    Math.min(
      0.74,
      spec.baseOpacity +
        Math.sin(elapsed * 0.22 + p) * spec.opacitySwing +
        Math.cos(elapsed * 0.11 + p * 1.6) * (spec.opacitySwing * 0.5)
    )
  );

  const shapeBlend = 1 - Math.exp(-1.1 * dt);
  curtain.skewDeg += (targetSkew - curtain.skewDeg) * shapeBlend;
  curtain.scaleX += (targetScaleX - curtain.scaleX) * shapeBlend;
  curtain.scaleY += (targetScaleY - curtain.scaleY) * shapeBlend;
  curtain.opacity += (targetOpacity - curtain.opacity) * shapeBlend;
}

function drawAuroraHexMesh(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  elapsed: number,
  hexGrid: HexGrid,
  curtains: AuroraCurtainState[],
  pointer: PointerState,
  buckets: number[][],
  isDark: boolean
) {
  ctx.clearRect(0, 0, width, height);
  const { cells, pitchR } = hexGrid;
  if (width <= 0 || height <= 0 || cells.length === 0 || pitchR <= 0) return;

  for (let b = 0; b < buckets.length; b++) {
    buckets[b].length = 0;
  }

  const cobaltCurtain = curtains[0];
  const tealCurtain = curtains[1];
  const aquaCurtain = curtains[2];

  const invCobaltW = 1 / Math.max(100, width * 0.34);
  const invCobaltH = 1 / Math.max(80, height * 0.42);
  const invTealW = 1 / Math.max(90, width * 0.24);
  const invTealH = 1 / Math.max(90, height * 0.48);
  const invAquaW = 1 / Math.max(100, width * 0.32);
  const invAquaH = 1 / Math.max(80, height * 0.4);

  // Tight honeycomb insets (~0.7px - 1.0px seam between adjacent hex edges) so tiles stay crisp without overlapping.
  const baseR = pitchR - 0.6;
  const midR = pitchR - 0.5;
  const peakR = pitchR - 0.4;

  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    const x = cell.bx;
    const y = cell.by;

    const dxCobalt = (x - cobaltCurtain.x) * invCobaltW;
    const dyCobalt = (y - cobaltCurtain.y) * invCobaltH;
    const dxTeal = (x - tealCurtain.x) * invTealW;
    const dyTeal = (y - tealCurtain.y) * invTealH;
    const dxAqua = (x - aquaCurtain.x) * invAquaW;
    const dyAqua = (y - aquaCurtain.y) * invAquaH;

    const cobaltGlow = Math.exp(-(dxCobalt * dxCobalt + dyCobalt * dyCobalt) * 1.35);
    const tealGlow = Math.max(
      Math.exp(-(dxTeal * dxTeal + dyTeal * dyTeal) * 1.65),
      Math.exp(-(dxAqua * dxAqua + dyAqua * dyAqua) * 1.4) * 0.78
    );

    // Broad calm drifting mist modulation so patches of hexagons gently swell and fade together.
    const mistWave =
      0.5 +
      0.5 *
        Math.sin(
          cell.u * 3.8 - elapsed * 0.14 + Math.cos(cell.v * 3.1 + elapsed * 0.11) + cell.organicDrift * 0.12
        );

    let pointerSoftGlow = 0;
    if (pointer.active) {
      const dx = x - pointer.x;
      const dy = y - pointer.y;
      pointerSoftGlow = Math.exp(-(dx * dx + dy * dy) / (155 * 155)) * 0.24;
    }

    const combined =
      cell.softMask * (Math.max(cobaltGlow * 0.78, tealGlow) * 0.72 + mistWave * 0.24 + pointerSoftGlow);

    if (combined < 0.27) {
      buckets[0].push(x, y);
    } else if (tealGlow + pointerSoftGlow * 0.6 > cobaltGlow * 0.85) {
      buckets[combined >= 0.56 ? 4 : 3].push(x, y);
    } else {
      buckets[combined >= 0.52 ? 2 : 1].push(x, y);
    }
  }

  const styles = isDark ? DARK_HEX_STYLES : LIGHT_HEX_STYLES;
  const radii = [baseR, midR, peakR, midR, peakR];

  for (let b = 0; b < buckets.length; b++) {
    const pts = buckets[b];
    if (pts.length === 0) continue;

    const r = radii[b];
    const dx = r * SQRT3_HALF;
    const dy = r * 0.5;
    ctx.fillStyle = styles[b];
    ctx.beginPath();
    for (let i = 0; i < pts.length; i += 2) {
      const cx = pts[i];
      const cy = pts[i + 1];
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + dx, cy - dy);
      ctx.lineTo(cx + dx, cy + dy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - dx, cy + dy);
      ctx.lineTo(cx - dx, cy - dy);
      ctx.closePath();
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
    let hexGrid = createHexGrid(width, height, isCoarsePointer);
    const activeCount = isCoarsePointer ? 3 : curtains.length;
    const hexBuckets: number[][] = [[], [], [], [], []];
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
        drawAuroraHexMesh(
          ctx,
          width,
          height,
          elapsedNow,
          hexGrid,
          curtains,
          pointer,
          hexBuckets,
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
      hexGrid = createHexGrid(width, height, isCoarsePointer);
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
