import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface ViceAmbientBackdropProps {
  className?: string;
}

interface LavaBlobSpec {
  id: string;
  isLead?: boolean;
  sizeClass: string;
  blurClass: string;
  colorClass: string;
  morphDuration: string;
  morphDelay: string;
  hw: number;
  hh: number;
  initXRatio: number;
  initYRatio: number;
  initHeat: number;
  riseSpeed: number;
  sinkSpeed: number;
  heatRate: number;
  coolRate: number;
  swaySpeed: number;
  swayFreq: number;
  phase: number;
  baseScale: number;
  attractWeight: number;
  hoverRadius: number;
  hoverAngle: number;
}

interface LavaBlobState {
  spec: LavaBlobSpec;
  hw: number;
  hh: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  heat: number;
  driftBias: number;
  nextBiasAt: number;
  rotDeg: number;
  scaleX: number;
  scaleY: number;
}

interface PointerState {
  active: boolean;
  locked: boolean;
  x: number;
  y: number;
  clientX: number;
  clientY: number;
  hasClient: boolean;
}

const LAVA_BLOB_SPECS: LavaBlobSpec[] = [
  {
    id: 'lava-lead',
    isLead: true,
    sizeClass: 'w-[200px] h-[210px] sm:w-[300px] sm:h-[320px]',
    blurClass: 'blur-[22px] sm:blur-[44px]',
    colorClass: 'vice-tricolor-blob',
    morphDuration: '8.5s',
    morphDelay: '0s',
    hw: 150,
    hh: 160,
    initXRatio: 0.52,
    initYRatio: 0.48,
    initHeat: 0.48,
    riseSpeed: 44,
    sinkSpeed: 36,
    heatRate: 0.55,
    coolRate: 0.5,
    swaySpeed: 28,
    swayFreq: 0.58,
    phase: 0.4,
    baseScale: 1,
    attractWeight: 1,
    hoverRadius: 0,
    hoverAngle: 0,
  },
  {
    id: 'lava-pink',
    sizeClass: 'w-[145px] h-[185px] sm:w-[200px] sm:h-[260px]',
    blurClass: 'blur-[18px] sm:blur-[34px]',
    colorClass: 'vice-lava-pink',
    morphDuration: '9.4s',
    morphDelay: '-2.1s',
    hw: 100,
    hh: 130,
    initXRatio: 0.18,
    initYRatio: 0.76,
    initHeat: 0.72,
    riseSpeed: 48,
    sinkSpeed: 38,
    heatRate: 0.62,
    coolRate: 0.54,
    swaySpeed: 24,
    swayFreq: 0.48,
    phase: 1.5,
    baseScale: 1,
    attractWeight: 0.36,
    hoverRadius: 96,
    hoverAngle: 0.5,
  },
  {
    id: 'lava-cyan',
    sizeClass: 'w-[135px] h-[175px] sm:w-[190px] sm:h-[244px]',
    blurClass: 'blur-[18px] sm:blur-[34px]',
    colorClass: 'vice-lava-cyan',
    morphDuration: '10.6s',
    morphDelay: '-4.8s',
    hw: 95,
    hh: 122,
    initXRatio: 0.82,
    initYRatio: 0.24,
    initHeat: -0.68,
    riseSpeed: 42,
    sinkSpeed: 36,
    heatRate: 0.52,
    coolRate: 0.58,
    swaySpeed: 22,
    swayFreq: 0.44,
    phase: 2.9,
    baseScale: 1,
    attractWeight: 0.14,
    hoverRadius: 120,
    hoverAngle: 2.4,
  },
  {
    id: 'lava-sunset',
    sizeClass: 'w-[125px] h-[160px] sm:w-[170px] sm:h-[220px]',
    blurClass: 'blur-[20px] sm:blur-[30px]',
    colorClass: 'vice-lava-sunset',
    morphDuration: '8.8s',
    morphDelay: '-6.2s',
    hw: 85,
    hh: 110,
    initXRatio: 0.34,
    initYRatio: 0.26,
    initHeat: -0.46,
    riseSpeed: 50,
    sinkSpeed: 42,
    heatRate: 0.58,
    coolRate: 0.52,
    swaySpeed: 26,
    swayFreq: 0.62,
    phase: 4.1,
    baseScale: 1,
    attractWeight: 0.1,
    hoverRadius: 142,
    hoverAngle: 4.1,
  },
  {
    id: 'lava-violet',
    sizeClass: 'w-[115px] h-[145px] sm:w-[156px] sm:h-[196px]',
    blurClass: 'blur-[18px] sm:blur-[28px]',
    colorClass: 'vice-lava-violet',
    morphDuration: '11.2s',
    morphDelay: '-3.5s',
    hw: 78,
    hh: 98,
    initXRatio: 0.74,
    initYRatio: 0.78,
    initHeat: 0.56,
    riseSpeed: 54,
    sinkSpeed: 44,
    heatRate: 0.64,
    coolRate: 0.56,
    swaySpeed: 24,
    swayFreq: 0.54,
    phase: 5.2,
    baseScale: 1,
    attractWeight: 0.08,
    hoverRadius: 158,
    hoverAngle: 5.4,
  },
  {
    id: 'lava-amber',
    sizeClass: 'w-[90px] h-[115px] sm:w-[120px] sm:h-[156px]',
    blurClass: 'blur-[16px] sm:blur-[24px]',
    colorClass: 'vice-lava-amber',
    morphDuration: '7.4s',
    morphDelay: '-1.3s',
    hw: 60,
    hh: 78,
    initXRatio: 0.58,
    initYRatio: 0.62,
    initHeat: 0.86,
    riseSpeed: 64,
    sinkSpeed: 52,
    heatRate: 0.74,
    coolRate: 0.68,
    swaySpeed: 30,
    swayFreq: 0.72,
    phase: 0.9,
    baseScale: 1,
    attractWeight: 0.44,
    hoverRadius: 72,
    hoverAngle: 1.5,
  },
];

function randomDriftBias(): number {
  return (Math.random() - 0.5) * 2;
}

function randomBiasDelay(elapsed: number): number {
  return elapsed + 1.4 + Math.random() * 2.2;
}

function createLavaBlobs(width: number, height: number): LavaBlobState[] {
  return LAVA_BLOB_SPECS.map((spec, idx) => ({
    spec,
    hw: spec.hw,
    hh: spec.hh,
    x: width * spec.initXRatio,
    y: height * spec.initYRatio,
    vx: Math.sin(spec.phase) * 14,
    vy: spec.initHeat >= 0 ? -spec.riseSpeed * 0.5 : spec.sinkSpeed * 0.5,
    heat: spec.initHeat,
    driftBias: (idx % 2 === 0 ? 1 : -1) * 0.45,
    nextBiasAt: 1.2 + idx * 0.45,
    rotDeg: spec.isLead ? 18 : 0,
    scaleX: 1,
    scaleY: 1,
  }));
}

function applyBlobTransform(
  blob: LavaBlobState,
  pos: HTMLDivElement | null,
  rot: HTMLDivElement | null
) {
  if (pos) {
    // Position layer: translate only so blob center stays pinned to (blob.x, blob.y).
    pos.style.transform = `translate3d(${(blob.x - blob.hw).toFixed(1)}px, ${(blob.y - blob.hh).toFixed(1)}px, 0)`;
  }
  if (rot) {
    rot.style.transform = `rotate(${blob.rotDeg.toFixed(1)}deg) scale(${blob.scaleX.toFixed(3)}, ${blob.scaleY.toFixed(3)})`;
  }
}

function updateThermalConvection(
  blob: LavaBlobState,
  width: number,
  height: number,
  dt: number,
  elapsed: number
) {
  const { spec } = blob;

  if (elapsed >= blob.nextBiasAt) {
    blob.driftBias = randomDriftBias();
    blob.nextBiasAt = randomBiasDelay(elapsed);
  }

  // Bottom heater zone warms wax upward; top cool zone cools wax downward.
  const normY = height > 0 ? blob.y / height : 0.5;
  if (normY > 0.7) {
    blob.heat += spec.heatRate * dt;
  } else if (normY < 0.3) {
    blob.heat -= spec.coolRate * dt;
  } else {
    blob.heat += Math.sin(elapsed * 0.65 + spec.phase) * 0.14 * dt;
    if (Math.abs(blob.heat) < 0.18) {
      blob.heat += Math.sign(blob.heat || Math.cos(spec.phase) || 1) * 0.25 * dt;
    }
  }
  blob.heat = Math.max(-1, Math.min(1, blob.heat));

  let targetVx =
    Math.sin(elapsed * spec.swayFreq + spec.phase) * spec.swaySpeed +
    Math.cos(elapsed * spec.swayFreq * 0.53 + spec.phase * 1.7) * (spec.swaySpeed * 0.5) +
    blob.driftBias * 24;
  let targetVy = blob.heat >= 0 ? -blob.heat * spec.riseSpeed : -blob.heat * spec.sinkSpeed;

  const padX = Math.max(40, width * 0.12);
  const padY = Math.max(36, height * 0.14);

  if (blob.x < padX) targetVx += ((padX - blob.x) / padX) * 90;
  else if (blob.x > width - padX) targetVx -= ((blob.x - (width - padX)) / padX) * 90;

  if (blob.y < padY) targetVy += ((padY - blob.y) / padY) * 85;
  else if (blob.y > height - padY) targetVy -= ((blob.y - (height - padY)) / padY) * 85;

  const blend = Math.min(1, dt * 2.4);
  blob.vx += (targetVx - blob.vx) * blend;
  blob.vy += (targetVy - blob.vy) * blend;
  blob.x += blob.vx * dt;
  blob.y += blob.vy * dt;
}

function applyPointerInfluence(
  blob: LavaBlobState,
  idx: number,
  pointer: PointerState,
  width: number,
  height: number,
  dt: number,
  elapsed: number
) {
  const { spec } = blob;

  if (spec.isLead) {
    const prevX = blob.x;
    const prevY = blob.y;
    const dist = Math.hypot(pointer.x - blob.x, pointer.y - blob.y);

    if (pointer.locked || dist < 4) {
      pointer.locked = true;
      blob.x = pointer.x;
      blob.y = pointer.y;
    } else {
      const glideAlpha = 1 - Math.exp(-20 * dt);
      blob.x += (pointer.x - blob.x) * glideAlpha;
      blob.y += (pointer.y - blob.y) * glideAlpha;
    }

    if (dt > 0) {
      blob.vx = (blob.x - prevX) / dt;
      blob.vy = (blob.y - prevY) / dt;
    }
    return;
  }

  // Keep buoyant convection alive while drawing neighboring blobs into a loose halo around the pointer.
  updateThermalConvection(blob, width, height, dt, elapsed);

  const dir = idx % 2 === 0 ? 1 : -1;
  const orbitAngle = spec.hoverAngle + elapsed * 0.42 * dir;
  const targetX = pointer.x + Math.cos(orbitAngle) * spec.hoverRadius;
  const targetY = pointer.y + Math.sin(orbitAngle) * spec.hoverRadius;
  const pullAlpha = 1 - Math.exp(-spec.attractWeight * 4.2 * dt);

  blob.x += (targetX - blob.x) * pullAlpha;
  blob.y += (targetY - blob.y) * pullAlpha;
}

function updateBlobDeformation(blob: LavaBlobState, dt: number, elapsed: number) {
  const { spec } = blob;
  const scaleBlend = Math.min(1, dt * 3.2);

  if (spec.isLead) {
    blob.rotDeg = (blob.rotDeg + 16 * dt) % 360;
    const breath = Math.sin(elapsed * 1.35 + spec.phase) * 0.12;
    const wobble = Math.sin(elapsed * 1.9) * 0.08;
    const desiredX = Math.max(0.78, Math.min(1.38, spec.baseScale + breath + wobble));
    const desiredY = Math.max(0.78, Math.min(1.38, spec.baseScale + breath - wobble));
    blob.scaleX += (desiredX - blob.scaleX) * scaleBlend;
    blob.scaleY += (desiredY - blob.scaleY) * scaleBlend;
    return;
  }

  // Rising/falling wax elongates vertically; cooling/heating turnaround wax pools wider.
  const speedRatio = Math.min(1, Math.abs(blob.vy) / 52);
  const elong = speedRatio * 0.18;
  const pool = (1 - speedRatio) * 0.1;
  const breath = Math.sin(elapsed * 1.15 + spec.phase) * 0.06;

  const desiredX = Math.max(0.76, Math.min(1.32, spec.baseScale * (1 - elong * 0.55 + pool + breath)));
  const desiredY = Math.max(0.76, Math.min(1.36, spec.baseScale * (1 + elong - pool * 0.5 - breath * 0.5)));
  const targetTilt =
    Math.max(-22, Math.min(22, blob.vx * 0.38)) + Math.sin(elapsed * 0.6 + spec.phase) * 6;

  blob.scaleX += (desiredX - blob.scaleX) * scaleBlend;
  blob.scaleY += (desiredY - blob.scaleY) * scaleBlend;
  blob.rotDeg += (targetTilt - blob.rotDeg) * Math.min(1, dt * 2.6);
}

export const ViceAmbientBackdrop: React.FC<ViceAmbientBackdropProps> = ({ className = '' }) => {
  const shouldReduceMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const posRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rotRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const wrapperEl = wrapperRef.current;
    const parentTarget = wrapperEl?.parentElement;
    if (!wrapperEl || !parentTarget) return;

    const getSize = () => ({
      width: parentTarget.clientWidth || 760,
      height: parentTarget.clientHeight || 400,
    });

    let { width, height } = getSize();
    const blobs = createLavaBlobs(width, height);
    const isCoarsePointer =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

    const refreshBlobBounds = () => {
      for (let i = 0; i < blobs.length; i++) {
        const rot = rotRefs.current[i];
        if (rot && rot.offsetWidth > 0) {
          blobs[i].hw = rot.offsetWidth / 2;
          blobs[i].hh = rot.offsetHeight / 2;
        } else {
          blobs[i].hw = blobs[i].spec.hw;
          blobs[i].hh = blobs[i].spec.hh;
        }
      }
    };

    const syncDom = () => {
      const activeCount = isCoarsePointer ? 3 : blobs.length;
      for (let i = 0; i < activeCount; i++) {
        applyBlobTransform(blobs[i], posRefs.current[i] ?? null, rotRefs.current[i] ?? null);
      }
    };

    refreshBlobBounds();
    syncDom();

    if (shouldReduceMotion) {
      return;
    }

    const pointer: PointerState = {
      active: false,
      locked: false,
      x: width / 2,
      y: height / 2,
      clientX: 0,
      clientY: 0,
      hasClient: false,
    };

    let lastTouchAt = -Infinity;
    let isInView = true;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const handleResize = () => {
      const next = getSize();
      width = next.width;
      height = next.height;
      refreshBlobBounds();
      for (let i = 0; i < blobs.length; i++) {
        blobs[i].x = Math.min(width, Math.max(0, blobs[i].x));
        blobs[i].y = Math.min(height, Math.max(0, blobs[i].y));
      }
      syncDom();
    };

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(handleResize);
      observer.observe(parentTarget);
    }

    const updatePointerFromClient = (clientX: number, clientY: number, lockLead: boolean) => {
      const rect = parentTarget.getBoundingClientRect();
      pointer.clientX = clientX;
      pointer.clientY = clientY;
      pointer.hasClient = true;
      pointer.x = clientX - rect.left;
      pointer.y = clientY - rect.top;
      pointer.active = true;
      if (lockLead && pointer.locked) {
        blobs[0].x = pointer.x;
        blobs[0].y = pointer.y;
        applyBlobTransform(blobs[0], posRefs.current[0] ?? null, rotRefs.current[0] ?? null);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (performance.now() - lastTouchAt < 500) return;
      updatePointerFromClient(e.clientX, e.clientY, true);
    };

    const handleMouseLeave = () => {
      pointer.active = false;
      pointer.locked = false;
    };

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      lastTouchAt = performance.now();
      pointer.locked = false;
      updatePointerFromClient(touch.clientX, touch.clientY, false);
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
        updatePointerFromClient(touch.clientX, touch.clientY, true);
      } else {
        pointer.active = false;
        pointer.locked = false;
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      lastTouchAt = performance.now();
      if (e.touches.length === 0) {
        pointer.active = false;
        pointer.locked = false;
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
        if (pointer.locked) {
          blobs[0].x = x;
          blobs[0].y = y;
          applyBlobTransform(blobs[0], posRefs.current[0] ?? null, rotRefs.current[0] ?? null);
        }
      } else {
        pointer.active = false;
        pointer.locked = false;
      }
    };

    parentTarget.addEventListener('mousemove', handleMouseMove, { passive: true });
    parentTarget.addEventListener('mouseleave', handleMouseLeave);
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
      // Throttle passive mobile ambient motion to ~24fps to protect GPU/battery while keeping touch tracking crisp
      if (isCoarsePointer && !pointer.active && rawDtMs < 40) {
        rafId = window.requestAnimationFrame(step);
        return;
      }

      const dt = Math.min(rawDtMs / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const activeCount = isCoarsePointer ? 3 : blobs.length;
      for (let i = 0; i < activeCount; i++) {
        const blob = blobs[i];
        if (pointer.active) {
          applyPointerInfluence(blob, i, pointer, width, height, dt, elapsed);
        } else {
          updateThermalConvection(blob, width, height, dt, elapsed);
        }
        updateBlobDeformation(blob, dt, elapsed);
      }

      syncDom();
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
      parentTarget.removeEventListener('mouseleave', handleMouseLeave);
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
      {LAVA_BLOB_SPECS.map((spec, idx) => (
        <div
          key={spec.id}
          ref={(el) => {
            posRefs.current[idx] = el;
          }}
          className={`absolute top-0 left-0${idx >= 3 ? ' hidden sm:block' : ''}`}
          style={{ willChange: 'transform' }}
        >
          <div
            ref={(el) => {
              rotRefs.current[idx] = el;
            }}
            style={{ transformOrigin: 'center' }}
            className={spec.sizeClass}
          >
            <span
              style={{
                animationDuration: spec.morphDuration,
                animationDelay: spec.morphDelay,
              }}
              className={`block w-full h-full ${spec.blurClass} animate-vice-blob ${spec.colorClass}`}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
