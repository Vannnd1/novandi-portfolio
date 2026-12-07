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

const SQRT3 = Math.sqrt(3);
const SQRT3_HALF = SQRT3 / 2;

// Micro-honeycomb tile geometry: ~4.3px wide x 5.0px tall hexagons with ~0.55px seams.
const HEX_PITCH_R = 2.5;
const HEX_DRAW_R = HEX_PITCH_R - 0.32;
const HEX_TILE_COLS = 12;
const HEX_TILE_ROWS = 16; // Even row count keeps staggered honeycomb seamless vertically.
const HEX_TILE_W = Math.round(HEX_TILE_COLS * SQRT3 * HEX_PITCH_R);
const HEX_TILE_H = Math.round(HEX_TILE_ROWS * 1.5 * HEX_PITCH_R);

const AURORA_CURTAINS: AuroraCurtainSpec[] = [
  {
    id: 'aurora-cobalt',
    sizeClass: 'w-[76%] h-[120%] min-w-[340px] min-h-[260px]',
    colorClass: 'vice-aurora-cobalt',
    defaultW: 540,
    defaultH: 420,
    initXRatio: 0.18,
    initYRatio: 0.34,
    baseOpacity: 0.56,
    opacitySwing: 0.1,
    swaySpeedX: 13,
    swaySpeedY: 6,
    freqX: 0.13,
    freqY: 0.17,
    skewRange: 10,
    baseSkew: -8,
    phase: 0.4,
  },
  {
    id: 'aurora-teal',
    sizeClass: 'w-[48%] h-[128%] min-w-[240px] min-h-[280px]',
    colorClass: 'vice-aurora-teal',
    defaultW: 360,
    defaultH: 460,
    initXRatio: 0.82,
    initYRatio: 0.38,
    baseOpacity: 0.6,
    opacitySwing: 0.12,
    swaySpeedX: 15,
    swaySpeedY: 7,
    freqX: 0.15,
    freqY: 0.19,
    skewRange: 12,
    baseSkew: 6,
    phase: 1.9,
  },
  {
    id: 'aurora-aqua',
    sizeClass: 'w-[64%] h-[112%] min-w-[290px] min-h-[240px]',
    colorClass: 'vice-aurora-aqua',
    defaultW: 460,
    defaultH: 380,
    initXRatio: 0.52,
    initYRatio: 0.68,
    baseOpacity: 0.52,
    opacitySwing: 0.1,
    swaySpeedX: 12,
    swaySpeedY: 5,
    freqX: 0.11,
    freqY: 0.15,
    skewRange: 10,
    baseSkew: -4,
    phase: 3.4,
  },
  {
    id: 'aurora-violet',
    sizeClass: 'w-[58%] h-[108%] min-w-[270px] min-h-[230px]',
    colorClass: 'vice-aurora-violet',
    defaultW: 420,
    defaultH: 360,
    initXRatio: 0.28,
    initYRatio: 0.64,
    baseOpacity: 0.46,
    opacitySwing: 0.1,
    swaySpeedX: 11,
    swaySpeedY: 5,
    freqX: 0.1,
    freqY: 0.16,
    skewRange: 9,
    baseSkew: 9,
    phase: 4.8,
  },
];

interface AuroraFieldPalette {
  base: string;
  cobalt: string;
  teal: string;
  aqua: string;
  mist: string;
}

const DARK_FIELD_PALETTE: AuroraFieldPalette = {
  base: 'rgba(125, 175, 235, 0.075)',
  cobalt: 'rgba(96, 165, 250, 0.24)',
  teal: 'rgba(45, 212, 191, 0.26)',
  aqua: 'rgba(103, 232, 249, 0.23)',
  mist: 'rgba(125, 211, 252, 0.1)',
};

const LIGHT_FIELD_PALETTE: AuroraFieldPalette = {
  base: 'rgba(37, 99, 235, 0.05)',
  cobalt: 'rgba(37, 99, 235, 0.16)',
  teal: 'rgba(13, 148, 136, 0.18)',
  aqua: 'rgba(8, 145, 178, 0.16)',
  mist: 'rgba(2, 132, 199, 0.07)',
};

function getScaledSpeeds(spec: AuroraCurtainSpec, width: number, height: number) {
  return {
    speedX: Math.max(spec.swaySpeedX, width * 0.036),
    speedY: Math.max(spec.swaySpeedY, height * 0.045),
  };
}

function createAuroraCurtains(width: number, height: number): AuroraCurtainState[] {
  return AURORA_CURTAINS.map((spec, idx) => {
    const jitter = (Math.random() - 0.5) * 0.08;
    const phaseOffset = Math.random() * Math.PI * 2;
    const { speedX, speedY } = getScaledSpeeds(spec, width, height);
    return {
      spec,
      hw: spec.defaultW / 2,
      hh: spec.defaultH / 2,
      x: width * (spec.initXRatio + jitter),
      y: height * (spec.initYRatio + jitter * 0.5),
      vx: 0,
      vy: 0,
      targetVx: (Math.random() - 0.5) * speedX,
      targetVy: (Math.random() - 0.5) * speedY,
      nextWanderAt: 2.5 + idx * 1.1 + Math.random() * 3.0,
      phaseOffset,
      skewDeg: spec.baseSkew,
      scaleX: 1,
      scaleY: 1,
      opacity: spec.baseOpacity,
    };
  });
}

function createHexPattern(ctx: CanvasRenderingContext2D, dpr: number): CanvasPattern | null {
  const tileCanvas = document.createElement('canvas');
  tileCanvas.width = Math.max(1, Math.round(HEX_TILE_W * dpr));
  tileCanvas.height = Math.max(1, Math.round(HEX_TILE_H * dpr));

  const tileCtx = tileCanvas.getContext('2d');
  if (!tileCtx) return null;

  const scaleX = tileCanvas.width / HEX_TILE_W;
  const scaleY = tileCanvas.height / HEX_TILE_H;
  tileCtx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

  const stepX = HEX_TILE_W / HEX_TILE_COLS;
  const stepY = HEX_TILE_H / HEX_TILE_ROWS;
  const dx = HEX_DRAW_R * SQRT3_HALF;
  const dy = HEX_DRAW_R * 0.5;

  tileCtx.fillStyle = '#000';
  tileCtx.beginPath();
  for (let r = -1; r <= HEX_TILE_ROWS; r++) {
    const cy = r * stepY;
    const stagger = (r & 1) === 1 ? -stepX * 0.5 : 0;
    for (let c = -1; c <= HEX_TILE_COLS + 1; c++) {
      const cx = c * stepX + stagger;
      tileCtx.moveTo(cx, cy - HEX_DRAW_R);
      tileCtx.lineTo(cx + dx, cy - dy);
      tileCtx.lineTo(cx + dx, cy + dy);
      tileCtx.lineTo(cx, cy + HEX_DRAW_R);
      tileCtx.lineTo(cx - dx, cy + dy);
      tileCtx.lineTo(cx - dx, cy - dy);
      tileCtx.closePath();
    }
  }
  tileCtx.fill();

  const pattern = ctx.createPattern(tileCanvas, 'repeat');
  if (pattern && typeof DOMMatrix !== 'undefined' && typeof pattern.setTransform === 'function') {
    pattern.setTransform(new DOMMatrix().scale(1 / scaleX, 1 / scaleY));
  }
  return pattern;
}

function drawEllipticalGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(rx, ry);
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  grad.addColorStop(0, color);
  grad.addColorStop(0.6, color.replace(/[\d.]+\)$/, (m) => `${(parseFloat(m) * 0.35).toFixed(3)})`));
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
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
  elapsed: number
) {
  const { spec } = curtain;
  const p = spec.phase + curtain.phaseOffset;
  const { speedX, speedY } = getScaledSpeeds(spec, width, height);

  if (elapsed >= curtain.nextWanderAt) {
    curtain.targetVx = (Math.random() - 0.5) * speedX * 1.3;
    curtain.targetVy = (Math.random() - 0.5) * speedY * 1.2;
    curtain.nextWanderAt = elapsed + 3.6 + Math.random() * 4.4;
  }

  let desiredVx =
    curtain.targetVx +
    Math.sin(elapsed * spec.freqX + p) * speedX +
    Math.cos(elapsed * spec.freqX * 0.61 + p * 1.3) * (speedX * 0.4);

  let desiredVy =
    curtain.targetVy +
    Math.cos(elapsed * spec.freqY + p) * speedY +
    Math.sin(elapsed * spec.freqY * 0.53 + p * 0.8) * (speedY * 0.35);

  // Broad sky bounds keep curtains sweeping evenly across the full surface.
  const minX = width * 0.06;
  const maxX = width * 0.94;
  const minY = height * 0.14;
  const maxY = height * 0.86;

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
  hexPattern: CanvasPattern | null,
  curtains: AuroraCurtainState[],
  isDark: boolean
) {
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, width, height);
  if (width <= 0 || height <= 0 || !hexPattern) return;

  const palette = isDark ? DARK_FIELD_PALETTE : LIGHT_FIELD_PALETTE;
  ctx.fillStyle = palette.base;
  ctx.fillRect(0, 0, width, height);

  const cobaltCurtain = curtains[0];
  const tealCurtain = curtains[1];
  const aquaCurtain = curtains[2];
  const violetCurtain = curtains[3];

  drawEllipticalGlow(
    ctx,
    cobaltCurtain.x,
    cobaltCurtain.y,
    Math.max(120, width * 0.38),
    Math.max(95, height * 0.46),
    palette.cobalt
  );
  drawEllipticalGlow(
    ctx,
    tealCurtain.x,
    tealCurtain.y,
    Math.max(105, width * 0.28),
    Math.max(105, height * 0.52),
    palette.teal
  );
  drawEllipticalGlow(
    ctx,
    aquaCurtain.x,
    aquaCurtain.y,
    Math.max(115, width * 0.34),
    Math.max(95, height * 0.42),
    palette.aqua
  );
  if (violetCurtain) {
    drawEllipticalGlow(
      ctx,
      violetCurtain.x,
      violetCurtain.y,
      Math.max(110, width * 0.32),
      Math.max(95, height * 0.44),
      palette.cobalt
    );
  }

  // Broad opposing mist waves so subtle shimmer sweeps across all corners evenly.
  const mistX = width * (0.5 + 0.42 * Math.sin(elapsed * 0.16));
  const mistY = height * (0.5 + 0.34 * Math.cos(elapsed * 0.12));
  drawEllipticalGlow(ctx, mistX, mistY, width * 0.38, height * 0.44, palette.mist);

  const mist2X = width * (0.5 - 0.42 * Math.cos(elapsed * 0.13));
  const mist2Y = height * (0.5 + 0.32 * Math.sin(elapsed * 0.15));
  drawEllipticalGlow(ctx, mist2X, mist2Y, width * 0.36, height * 0.42, palette.mist);

  // Softly calm the upper edge, then mask everything through the micro-honeycomb pattern.
  ctx.globalCompositeOperation = 'destination-in';
  const topCalmMask = ctx.createLinearGradient(0, 0, 0, height);
  topCalmMask.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
  topCalmMask.addColorStop(0.22, 'rgba(0, 0, 0, 1)');
  topCalmMask.addColorStop(1, 'rgba(0, 0, 0, 1)');
  ctx.fillStyle = topCalmMask;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = hexPattern;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'source-over';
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
    const ctx = canvasRef.current?.getContext('2d') ?? null;
    let hexPattern: CanvasPattern | null = null;
    let patternDpr = 0;

    const syncCanvasSize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (!hexPattern || patternDpr !== dpr) {
          hexPattern = createHexPattern(ctx, dpr);
          patternDpr = dpr;
        }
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
          hexPattern,
          curtains,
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

    const step = (now: number) => {
      if (!isInView || document.hidden) {
        rafId = 0;
        return;
      }

      const rawDtMs = now - lastTime;
      // Throttle passive mobile aurora motion to ~24fps to protect GPU/battery.
      if (isCoarsePointer && rawDtMs < 40) {
        rafId = window.requestAnimationFrame(step);
        return;
      }

      const dt = Math.min(rawDtMs / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      for (let i = 0; i < activeCount; i++) {
        updateAuroraCurtain(curtains[i], width, height, dt, elapsed);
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
