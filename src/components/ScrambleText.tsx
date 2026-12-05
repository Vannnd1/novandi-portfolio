import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';

// Width-matched pools prevent narrow glyphs (like i/l/t) from expanding words into neighboring slots
const LOWER_TIERS = [
  'ijl',
  'fijlrt',
  'cfijklrstvxyz',
  'abcdefghijklnopqrstuvxyz',
  'abcdefghijklmnopqrstuvwxyz',
] as const;

const UPPER_TIERS = [
  'IJL',
  'EFIJLPSTZ',
  'ABCDEFGHIJKLNOPQRSTUVXYZ',
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
] as const;

const DIGIT_NARROW = '147';
const DIGITS = '0123456789';
const TICK_MS = 40;
const TOKEN_SPLIT_RE = /(\s+|—|[^\s—]+?[-/])/;
const ALNUM_RE = /[A-Za-z0-9]/;

function poolForChar(char: string): string {
  if (char >= 'a' && char <= 'z') {
    for (const tier of LOWER_TIERS) {
      if (tier.includes(char)) return tier;
    }
  }
  if (char >= 'A' && char <= 'Z') {
    for (const tier of UPPER_TIERS) {
      if (tier.includes(char)) return tier;
    }
  }
  if (char === '1') return DIGIT_NARROW;
  if (char >= '0' && char <= '9') return DIGITS;
  return '';
}

function randomCharFor(char: string): string {
  const pool = poolForChar(char);
  if (pool.length <= 1) return char;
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

function tokenizeText(text: string) {
  const out: { token: string; start: number; end: number; isWord: boolean }[] = [];
  let cursor = 0;
  for (const token of text.split(TOKEN_SPLIT_RE)) {
    if (!token) continue;
    const start = cursor;
    cursor += token.length;
    out.push({ token, start, end: cursor, isWord: ALNUM_RE.test(token) });
  }
  return out;
}

export interface ScrambleTextProps {
  text: string;
  delay?: number;
  duration?: number;
  className?: string;
  triggerOnView?: boolean;
}

/** Displays random characters on mount that progressively decode into `text` without layout shift. */
export const ScrambleText: React.FC<ScrambleTextProps> = ({
  text,
  delay = 0,
  duration = 650,
  className = '',
  triggerOnView = false,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const isCoarsePointer =
    typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  const skipScramble = shouldReduceMotion || isCoarsePointer;
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const shouldStart = !triggerOnView || isInView;

  const [prevText, setPrevText] = useState(text);
  const [display, setDisplay] = useState(() =>
    skipScramble ? text : scrambleString(text, 0)
  );

  if (prevText !== text) {
    setPrevText(text);
    setDisplay(skipScramble ? text : scrambleString(text, 0));
  }

  useEffect(() => {
    if (skipScramble || !text || !shouldStart) return;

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
  }, [text, delay, duration, skipScramble, shouldStart]);

  const visibleText = skipScramble
    ? text
    : display.length === text.length
      ? display
      : scrambleString(text, 0);
  const isSettled = skipScramble || visibleText === text;
  const hasTextClip = /\b(aurora-gradient-text|vice-sunset-text|bg-clip-text)\b/.test(className);

  const tokens = useMemo(() => (isSettled ? [] : tokenizeText(text)), [isSettled, text]);

  if (isSettled) {
    return (
      <>
        <span className="sr-only">{text}</span>
        <span ref={ref} className={className || undefined} aria-hidden="true">
          {text}
        </span>
      </>
    );
  }

  return (
    <>
      <span className="sr-only">{text}</span>
      <span
        ref={ref}
        className={!hasTextClip && className ? className : undefined}
        aria-hidden="true"
      >
        {tokens.map(({ token, start, end, isWord }, idx) => {
          const scrambledToken = visibleText.slice(start, end);

          if (!isWord) {
            return <React.Fragment key={idx}>{scrambledToken}</React.Fragment>;
          }

          return (
            <span key={idx} className="scramble-word" data-word={token}>
              <span
                className={
                  hasTextClip && className
                    ? `scramble-word-text ${className}`
                    : 'scramble-word-text'
                }
              >
                {scrambledToken}
              </span>
            </span>
          );
        })}
      </span>
    </>
  );
};
