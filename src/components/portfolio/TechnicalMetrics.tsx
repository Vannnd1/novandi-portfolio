import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Command,
  Disc3,
  Keyboard,
  MapPin,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { useLanguage } from '../../context/useLanguage';
import { RevealOnScroll } from '../RevealOnScroll';

interface TechnicalMetricsProps {
  onOpenCommandPalette?: () => void;
}

type AudioPreset = 'aurora' | 'deep';
type SnippetKey = 'ts' | 'py' | 'sql';
type TypingStatus = 'idle' | 'running' | 'done';

const TYPING_DURATION_SEC = 15;
const BEST_WPM_STORAGE_KEY = 'novan_typing_best_wpm';

const CODE_SNIPPETS: { key: SnippetKey; label: string; code: string }[] = [
  {
    key: 'ts',
    label: 'TS',
    code: "const guard = (role: string) => role !== 'creator' && canApprove(role);",
  },
  {
    key: 'py',
    label: 'PY',
    code: 'fx = (r * lam * x / (1.0 + lam * (1.0 - x) ** 2)) % 1.0',
  },
  {
    key: 'sql',
    label: 'SQL',
    code: 'SELECT sku, SUM(qty) FROM ledger WHERE qty >= 0 GROUP BY sku;',
  },
];

const PRESET_FREQUENCIES: Record<AudioPreset, number[]> = {
  aurora: [220, 277.18, 329.63, 440],
  deep: [146.83, 220, 261.63, 329.63],
};

function loadBestWpm(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(BEST_WPM_STORAGE_KEY);
    const num = Number(raw);
    return Number.isFinite(num) && num > 0 ? num : 0;
  } catch {
    return 0;
  }
}

function saveBestWpm(wpm: number) {
  try {
    localStorage.setItem(BEST_WPM_STORAGE_KEY, String(wpm));
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

function computeWpm(correctChars: number, elapsedMs: number): number {
  if (correctChars === 0 || elapsedMs <= 0) return 0;
  const minutes = Math.max(elapsedMs / 60000, 1 / 60);
  return Math.round(correctChars / 5 / minutes);
}

function getWibClockParts(date: Date): { time: string; hour: number } {
  try {
    const time = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
    const hour = Number(time.slice(0, 2)) || 0;
    return { time, hour };
  } catch {
    return { time: '--:--:--', hour: 12 };
  }
}

export const TechnicalMetrics: React.FC<TechnicalMetricsProps> = ({ onOpenCommandPalette }) => {
  const { t } = useLanguage();

  // Tile 1: Mini Code Typing Test (15 Seconds)
  const [snippetKey, setSnippetKey] = useState<SnippetKey>('ts');
  const [typed, setTyped] = useState('');
  const [status, setStatus] = useState<TypingStatus>('idle');
  const [timeLeft, setTimeLeft] = useState(TYPING_DURATION_SEC);
  const [bestWpm, setBestWpm] = useState<number>(loadBestWpm);
  const [finalWpm, setFinalWpm] = useState<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const typingInputRef = useRef<HTMLInputElement | null>(null);

  const activeSnippet = useMemo(
    () => CODE_SNIPPETS.find((s) => s.key === snippetKey) ?? CODE_SNIPPETS[0],
    [snippetKey]
  );

  const correctChars = useMemo(() => {
    let count = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === activeSnippet.code[i]) count++;
    }
    return count;
  }, [typed, activeSnippet.code]);

  const accuracy = typed.length === 0 ? 100 : Math.round((correctChars / typed.length) * 100);

  const liveWpm = useMemo(() => {
    if (finalWpm !== null) return finalWpm;
    if (status === 'idle') return 0;
    const elapsedSec = Math.max(1, TYPING_DURATION_SEC - timeLeft);
    return computeWpm(correctChars, elapsedSec * 1000);
  }, [finalWpm, status, timeLeft, correctChars]);

  useEffect(() => {
    if (status !== 'running') return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setStatus('done');
          const elapsedMs = startTimeRef.current
            ? Date.now() - startTimeRef.current
            : TYPING_DURATION_SEC * 1000;
          const computed = computeWpm(correctChars, elapsedMs);
          setFinalWpm(computed);
          setBestWpm((prevBest) => {
            const nextBest = Math.max(prevBest, computed);
            if (nextBest > prevBest) saveBestWpm(nextBest);
            return nextBest;
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [status, correctChars]);

  const resetTypingTest = (nextSnippetKey?: SnippetKey, focusInput = true) => {
    if (nextSnippetKey) {
      setSnippetKey(nextSnippetKey);
    }
    setTyped('');
    setStatus('idle');
    setTimeLeft(TYPING_DURATION_SEC);
    setFinalWpm(null);
    startTimeRef.current = null;
    if (focusInput) {
      window.setTimeout(() => typingInputRef.current?.focus(), 0);
    }
  };

  const handleTypingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (status === 'done') return;

    const nextValue = e.target.value.slice(0, activeSnippet.code.length);
    const nowMs = Date.now();

    if (status === 'idle' && nextValue.length > 0) {
      setStatus('running');
      startTimeRef.current = nowMs;
    }

    setTyped(nextValue);

    if (nextValue.length >= activeSnippet.code.length) {
      let nextCorrect = 0;
      for (let i = 0; i < nextValue.length; i++) {
        if (nextValue[i] === activeSnippet.code[i]) nextCorrect++;
      }
      const elapsedMs = startTimeRef.current ? Math.max(500, nowMs - startTimeRef.current) : 1000;
      const computed = computeWpm(nextCorrect, elapsedMs);
      setStatus('done');
      setFinalWpm(computed);
      setBestWpm((prevBest) => {
        const nextBest = Math.max(prevBest, computed);
        if (nextBest > prevBest) saveBestWpm(nextBest);
        return nextBest;
      });
    }
  };

  // Tile 2: Live Bogor WIB Clock & Solar Phase
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const { time: wibTime, hour: wibHour } = getWibClockParts(now);

  const solarPhase =
    wibHour >= 5 && wibHour < 11
      ? { label: t.bento.location.morning, Icon: Sunrise }
      : wibHour >= 11 && wibHour < 15
        ? { label: t.bento.location.afternoon, Icon: Sun }
        : wibHour >= 15 && wibHour < 18
          ? { label: t.bento.location.evening, Icon: Sunset }
          : { label: t.bento.location.night, Icon: Moon };

  const SolarIcon = solarPhase.Icon;

  // Tile 3: Pure Web Audio API Ambient Focus Synth
  const [isPlaying, setIsPlaying] = useState(false);
  const [preset, setPreset] = useState<AudioPreset>('aurora');
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);

  const stopAmbientAudio = () => {
    const ctx = audioCtxRef.current;
    const gain = masterGainRef.current;
    if (ctx && gain) {
      try {
        gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      } catch {
        // Ignore audio scheduling errors during teardown
      }
    }
    window.setTimeout(() => {
      oscNodesRef.current.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore already-stopped oscillators
        }
      });
      oscNodesRef.current = [];
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      masterGainRef.current = null;
    }, 180);
  };

  const startAmbientAudio = (selectedPreset: AudioPreset) => {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 540;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;

      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      const freqs = PRESET_FREQUENCIES[selectedPreset];
      const oscs = freqs.map((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        osc.detune.value = (idx - 1.5) * 4;
        osc.connect(filter);
        osc.start();
        return osc;
      });

      masterGain.gain.setTargetAtTime(0.032, ctx.currentTime, 0.35);

      audioCtxRef.current = ctx;
      masterGainRef.current = masterGain;
      oscNodesRef.current = oscs;
    } catch {
      // Gracefully fall back to visual-only animation if audio context is blocked
    }
  };

  useEffect(() => {
    return () => {
      oscNodesRef.current.forEach((osc) => {
        try {
          osc.stop();
        } catch {
          // Ignore cleanup errors
        }
      });
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handleToggleAudio = () => {
    if (isPlaying) {
      stopAmbientAudio();
      setIsPlaying(false);
    } else {
      startAmbientAudio(preset);
      setIsPlaying(true);
    }
  };

  const handlePresetChange = (nextPreset: AudioPreset) => {
    setPreset(nextPreset);
    if (isPlaying) {
      stopAmbientAudio();
      window.setTimeout(() => startAmbientAudio(nextPreset), 200);
    }
  };

  return (
    <RevealOnScroll delay={30} distance={16} className="w-full">
      <section aria-label={t.bento.ariaLabel} className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* ── TILE 1 (Wide): Mini Code Typing Test (15s) ── */}
        <div className="lg:col-span-7 relative flex flex-col justify-between p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white/90 dark:bg-[#0a1222] border border-[#dceaf8] dark:border-[#162744] shadow-[0_4px_24px_rgba(14,165,233,0.05)] overflow-hidden transition-colors">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-gradient-to-bl from-[#00d9ff]/15 via-[#2563eb]/10 to-transparent blur-2xl"
          />

          <div className="relative z-10 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#0ea5e9]/12 text-[#0284c7] dark:bg-[#38bdf8]/15 dark:text-[#38bdf8]">
                  <Keyboard className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="font-space text-[11px] font-bold uppercase tracking-wider text-[#577399] dark:text-[#8fb0d8]">
                  {t.bento.typing.badge}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {CODE_SNIPPETS.map((snippet) => (
                  <button
                    key={snippet.key}
                    type="button"
                    onClick={() => resetTypingTest(snippet.key, true)}
                    className={`px-2 py-0.5 rounded-md font-space text-[11px] font-bold transition-colors cursor-pointer ${
                      snippetKey === snippet.key
                        ? 'bg-[#0ea5e9]/15 text-[#0284c7] dark:bg-[#38bdf8]/20 dark:text-[#38bdf8]'
                        : 'text-[#6c87ab] dark:text-[#7896bd] hover:text-[#0c192c] dark:hover:text-white'
                    }`}
                  >
                    {snippet.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => resetTypingTest(undefined, true)}
                  aria-label={t.bento.typing.restartAria}
                  className="ml-1 inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#f4f9ff] dark:bg-[#11203a] hover:bg-[#e5f1ff] dark:hover:bg-[#192e52] text-[#577399] dark:text-[#8fb0d8] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Interactive Code Display + Overlay Input */}
            <div
              onClick={() => typingInputRef.current?.focus()}
              className="relative p-4 rounded-xl bg-[#f7fbff] dark:bg-[#070d1a] border border-[#dceaf8] dark:border-[#162744] focus-within:border-[#0284c7] dark:focus-within:border-[#38bdf8] transition-colors cursor-text"
            >
              <input
                ref={typingInputRef}
                type="text"
                value={typed}
                onChange={handleTypingChange}
                aria-label={t.bento.typing.inputAria}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                className="sr-only"
              />
              <p
                aria-hidden="true"
                className="font-mono text-[13px] sm:text-sm leading-relaxed break-all select-none m-0"
              >
                {activeSnippet.code.split('').map((char, idx) => {
                  const typedChar = typed[idx];
                  const isCurrent = idx === typed.length && status !== 'done';

                  let charClass = 'text-[#7a96ba] dark:text-[#5d7ca6]';
                  if (typedChar !== undefined) {
                    charClass =
                      typedChar === char
                        ? 'text-[#0284c7] dark:text-[#38bdf8]'
                        : 'text-rose-600 dark:text-rose-400 bg-rose-500/15 rounded-[2px]';
                  }

                  return (
                    <span
                      key={idx}
                      className={`${charClass} ${
                        isCurrent ? 'border-b-2 border-[#0284c7] dark:border-[#38bdf8]' : ''
                      }`}
                    >
                      {char}
                    </span>
                  );
                })}
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-3.5 pt-3 border-t border-[#e5f0fb] dark:border-[#152540] flex flex-wrap items-center justify-between gap-2 font-space text-xs">
            <span className="text-[#6c87ab] dark:text-[#7896bd]">
              {status === 'done'
                ? t.bento.typing.doneHint
                : status === 'running'
                  ? `${timeLeft}s`
                  : t.bento.typing.idleHint}
            </span>

            <div className="flex items-center gap-3.5 tabular-nums">
              <span className="font-bold text-[#0c192c] dark:text-[#f0f7ff]">
                {liveWpm} <span className="font-normal text-[#577399] dark:text-[#8fb0d8]">{t.bento.typing.wpmLabel}</span>
              </span>
              <span className="font-bold text-[#0c192c] dark:text-[#f0f7ff]">
                {accuracy}% <span className="font-normal text-[#577399] dark:text-[#8fb0d8]">{t.bento.typing.accLabel}</span>
              </span>
              {bestWpm > 0 && (
                <span className="font-bold text-[#0d9488] dark:text-[#2dd4bf]">
                  {t.bento.typing.bestLabel}: {bestWpm}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── TILE 2 (Compact): Bogor WIB Live Clock & Solar Phase ── */}
        <div className="lg:col-span-5 relative flex flex-col justify-between p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white/90 dark:bg-[#0a1222] border border-[#dceaf8] dark:border-[#162744] shadow-[0_4px_24px_rgba(14,165,233,0.05)] overflow-hidden transition-colors">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 w-44 h-44 rounded-full border border-[#0ea5e9]/15 dark:border-[#38bdf8]/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-3 -top-3 w-28 h-28 rounded-full border border-[#14b8a6]/20 dark:border-[#2dd4bf]/20"
          />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-space text-[11px] font-bold uppercase tracking-wider text-[#577399] dark:text-[#8fb0d8]">
              <MapPin className="w-3.5 h-3.5 text-[#0284c7] dark:text-[#38bdf8]" aria-hidden="true" />
              <span>{t.bento.location.badge}</span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#eaf4ff] dark:bg-[#11203a] text-[#0369a1] dark:text-[#38bdf8] font-space text-[11px] font-semibold">
              <SolarIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{solarPhase.label}</span>
            </span>
          </div>

          <div className="relative z-10 my-4 space-y-1.5">
            <div className="font-dm-sans font-bold text-3xl sm:text-[36px] tracking-tight tabular-nums text-[#0c192c] dark:text-[#f0f7ff] leading-none">
              {wibTime}
            </div>
            <div className="font-space text-xs text-[#577399] dark:text-[#8fb0d8]">
              {t.bento.location.timezone}
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between gap-2 pt-3 border-t border-[#e5f0fb] dark:border-[#152540] font-space text-xs text-[#476080] dark:text-[#9ab4d6]">
            <span className="font-semibold text-[#243b57] dark:text-[#cfe2f8]">
              {t.bento.location.city}
            </span>
            <span>{t.bento.location.coords}</span>
          </div>
        </div>

        {/* ── TILE 3 (Compact): Ambient Focus Vinyl Synth ── */}
        <div className="lg:col-span-5 flex flex-col justify-between p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white/90 dark:bg-[#0a1222] border border-[#dceaf8] dark:border-[#162744] shadow-[0_4px_24px_rgba(14,165,233,0.05)] transition-colors">
          <div className="flex items-center justify-between gap-2">
            <span className="font-space text-[11px] font-bold uppercase tracking-wider text-[#577399] dark:text-[#8fb0d8]">
              {t.bento.audio.badge}
            </span>
            <div className="flex items-center gap-1">
              {t.bento.audio.presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePresetChange(p.id)}
                  className={`px-2 py-0.5 rounded-md font-space text-[10px] font-semibold transition-colors cursor-pointer ${
                    preset === p.id
                      ? 'bg-[#0ea5e9]/15 text-[#0284c7] dark:bg-[#38bdf8]/20 dark:text-[#38bdf8]'
                      : 'text-[#6c87ab] dark:text-[#7896bd] hover:text-[#0c192c] dark:hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 my-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`relative flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-tr from-[#0c192c] via-[#1e3a5f] to-[#0284c7] dark:from-[#0f172a] dark:via-[#1e293b] dark:to-[#0ea5e9] shadow-sm shrink-0 ${
                  isPlaying ? 'animate-spin' : ''
                }`}
                style={isPlaying ? { animationDuration: '4s' } : undefined}
              >
                <Disc3 className="w-6 h-6 text-white/90" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="font-dm-sans font-bold text-base text-[#0c192c] dark:text-[#f0f7ff] truncate">
                  {t.bento.audio.title}
                </div>
                <div className="flex items-center gap-2 font-space text-xs text-[#577399] dark:text-[#8fb0d8]">
                  <span>{isPlaying ? t.bento.audio.playing : t.bento.audio.paused}</span>
                  <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
                    {[60, 100, 45, 85].map((heightPct, i) => (
                      <span
                        key={i}
                        className={`w-0.5 rounded-full bg-[#0284c7] dark:bg-[#38bdf8] transition-all duration-300 ${
                          isPlaying ? 'animate-pulse' : 'opacity-40'
                        }`}
                        style={{ height: isPlaying ? `${heightPct}%` : '30%' }}
                      />
                    ))}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleAudio}
              aria-label={isPlaying ? t.bento.audio.pauseAria : t.bento.audio.playAria}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-r from-[#2563eb] to-[#0891b2] text-white shadow-sm hover:opacity-90 transition-opacity shrink-0 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* ── TILE 4 (Wide): Keyboard Shortcuts & Command Palette Trigger ── */}
        <div className="lg:col-span-7 flex flex-col justify-between p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white/90 dark:bg-[#0a1222] border border-[#dceaf8] dark:border-[#162744] shadow-[0_4px_24px_rgba(14,165,233,0.05)] transition-colors">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#0d9488]/12 text-[#0d9488] dark:bg-[#2dd4bf]/15 dark:text-[#2dd4bf]">
                <Command className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="font-space text-[11px] font-bold uppercase tracking-wider text-[#577399] dark:text-[#8fb0d8]">
                {t.bento.command.badge}
              </span>
            </div>
            <span className="font-dm-sans text-xs text-[#577399] dark:text-[#8fb0d8]">
              {t.bento.command.subtitle}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="my-3 w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#f4f9ff] dark:bg-[#070d1a] hover:bg-[#eaf4ff] dark:hover:bg-[#0f1a30] border border-[#d6e6f7] dark:border-[#1c3257] text-left transition-colors cursor-pointer group"
          >
            <span className="flex items-center gap-2.5 text-sm font-dm-sans text-[#577399] dark:text-[#8fb0d8] group-hover:text-[#0c192c] dark:group-hover:text-white transition-colors truncate">
              <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.bento.command.triggerLabel}</span>
            </span>
            <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md bg-white dark:bg-[#11203a] border border-[#cfe2f5] dark:border-[#243d66] font-space text-[11px] font-bold text-[#355070] dark:text-[#9fc2eb] shrink-0">
              {t.bento.command.shortcutHint}
            </kbd>
          </button>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-space text-xs text-[#577399] dark:text-[#8fb0d8]">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-[#f4f9ff] dark:bg-[#0f1a30] border border-[#d6e6f7] dark:border-[#1c3257] text-[11px] font-bold text-[#243b57] dark:text-[#cfe2f8]">
                ↑ / ↓
              </kbd>
              <span>{t.bento.command.stepHint}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-[#f4f9ff] dark:bg-[#0f1a30] border border-[#d6e6f7] dark:border-[#1c3257] text-[11px] font-bold text-[#243b57] dark:text-[#cfe2f8]">
                Ctrl + K
              </kbd>
              <span>{t.bento.command.paletteHint}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-[#f4f9ff] dark:bg-[#0f1a30] border border-[#d6e6f7] dark:border-[#1c3257] text-[11px] font-bold text-[#243b57] dark:text-[#cfe2f8]">
                Esc
              </kbd>
              <span>{t.bento.command.escHint}</span>
            </span>
          </div>
        </div>
      </section>
    </RevealOnScroll>
  );
};
