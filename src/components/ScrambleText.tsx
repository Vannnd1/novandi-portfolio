import React, { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';
const TICK_MS = 40;

function randomCharFor(char: string): string {
  const pool =
    char >= 'A' && char <= 'Z'
      ? UPPER
      : char >= 'a' && char <= 'z'
        ? LOWER
        : char >= '0' && char <= '9'
          ? DIGITS
          : '';
  if (!pool) return char;
  const idx = Math.floor(Math.random() * (pool.length - 1));
  const candidate = pool[idx];
  return candidate === char ? pool[pool.length - 1] : candidate;
}

function scrambleString(target: string, revealedCount: number): string {
  let out = '';
  for (let i = 0; i < target.length; i++) {
    out += i < revealedCount ? target[i] : randomCharFor(target[i]);
  }
  return out;
}

export interface ScrambleTextProps {
  text: string;
  delay?: number;
  duration?: number;
  className?: string;
  lockWidth?: boolean;
  triggerOnView?: boolean;
}

/** Displays random characters on mount that progressively decode into `text`. */
export const ScrambleText: React.FC<ScrambleTextProps> = ({
  text,
  delay = 0,
  duration = 650,
  className = '',
  lockWidth = false,
  triggerOnView = false,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const shouldStart = !triggerOnView || isInView;

  const [display, setDisplay] = useState(() =>
    shouldReduceMotion ? text : scrambleString(text, 0)
  );

  useEffect(() => {
    if (shouldReduceMotion || !text || !shouldStart) return;

    let rafId = 0;
    let startTime: number | null = null;
    let lastTick = -Infinity;

    const step = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;

      if (elapsed >= delay + duration) {
        setDisplay(text);
        return;
      }

      if (elapsed - lastTick >= TICK_MS) {
        lastTick = elapsed;
        const progress = elapsed <= delay ? 0 : (elapsed - delay) / duration;
        setDisplay(scrambleString(text, Math.floor(progress * text.length)));
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [text, delay, duration, shouldReduceMotion, shouldStart]);

  const visibleText = shouldReduceMotion ? text : display;

  return (
    <>
      <span className="sr-only">{text}</span>
      {lockWidth ? (
        <span ref={ref} className={`relative inline-block ${className}`} aria-hidden="true">
          <span className="invisible whitespace-nowrap">{text}</span>
          <span className="absolute left-0 top-0 whitespace-nowrap">{visibleText}</span>
        </span>
      ) : (
        <span ref={ref} className={className || undefined} aria-hidden="true">
          {visibleText}
        </span>
      )}
    </>
  );
};
