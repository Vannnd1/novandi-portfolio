import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '../context/useLanguage';
import { ScrollProgress } from './ScrollProgress';
import { ThemeToggle } from './ThemeToggle';
import { HeroSection } from './portfolio/HeroSection';
import { TechnicalMetrics } from './portfolio/TechnicalMetrics';
import { ProjectShowcase } from './portfolio/ProjectShowcase';
import { GithubHeatmap } from './GithubHeatmap';
import { RevealOnScroll } from './RevealOnScroll';
import { getMailtoUrl, handleSmartEmailClick } from '../utils/email';
import { CommandPalette, type PortfolioSectionTarget } from './CommandPalette';

const TimelineSection = lazy(() =>
  import('./portfolio/TimelineSection').then((m) => ({ default: m.TimelineSection }))
);
const ViceLoadoutCard = lazy(() =>
  import('./portfolio/ViceLoadoutCard').then((m) => ({ default: m.ViceLoadoutCard }))
);
const CaseStudyModal = lazy(() =>
  import('./CaseStudyModal').then((m) => ({ default: m.CaseStudyModal }))
);

type TabType = 'works' | 'experience' | 'education';

const SEGMENT_EASE = [0.16, 1, 0.3, 1] as const;

const isNearBottom = () => {
  const doc = document.documentElement;
  return window.scrollY + window.innerHeight >= doc.scrollHeight - 28;
};

const scrollInstantTo = (top: number) => {
  const html = document.documentElement;
  const prev = html.style.scrollBehavior;
  html.style.scrollBehavior = 'auto';
  window.scrollTo({ top, behavior: 'instant' as ScrollBehavior });
  html.style.scrollBehavior = prev;
};

export const NovandiPortfolio: React.FC = () => {
  const { language, setLanguage, t, profile, projects } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabType>('works');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [activeSegment, setActiveSegment] = useState(0);
  const [isFreeView, setIsFreeView] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const lastStepAtRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);
  const justUnlockedFreeViewRef = useRef(false);

  const activeProject = projects.find((p) => p.id === selectedProjectId) ?? null;

  // Segment map: 0 Hero, 1 Metrics, 2 Heatmap, 3..3+N-1 each Work (or active tab), 3+N Tech Loadout, 4+N Bottom/Free View
  const workSegmentCount = activeTab === 'works' ? projects.length : 1;
  const techSegmentIndex = 3 + workSegmentCount;
  const bottomSegmentIndex = techSegmentIndex + 1;

  const unlockFreeViewAtBottom = useCallback(() => {
    justUnlockedFreeViewRef.current = true;
    setIsFreeView(true);
  }, []);

  useLayoutEffect(() => {
    if (!isFreeView || !justUnlockedFreeViewRef.current) return;
    justUnlockedFreeViewRef.current = false;

    scrollInstantTo(document.documentElement.scrollHeight);
  }, [isFreeView]);

  const stepSegment = useCallback(
    (direction: 1 | -1) => {
      if (isFreeView) return;
      if (selectedProjectId || isCommandOpen || document.querySelector('[role="dialog"]')) return;

      const now = Date.now();
      if (now - lastStepAtRef.current < 600) return;
      lastStepAtRef.current = now;

      if (direction === 1) {
        if (activeSegment + 1 >= bottomSegmentIndex) {
          unlockFreeViewAtBottom();
          return;
        }
        setActiveSegment((prev) => prev + 1);
        scrollInstantTo(0);
      } else if (activeSegment > 0) {
        setActiveSegment((prev) => prev - 1);
        scrollInstantTo(0);
      }
    },
    [isFreeView, selectedProjectId, isCommandOpen, activeSegment, bottomSegmentIndex, unlockFreeViewAtBottom]
  );

  useEffect(() => {
    if (isFreeView) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY >= 6 && isNearBottom()) {
        stepSegment(1);
      } else if (e.deltaY <= -6 && window.scrollY <= 8) {
        stepSegment(-1);
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
      const swipeDistance = touchStartYRef.current - endY;
      touchStartYRef.current = null;
      if (swipeDistance > 28 && isNearBottom()) {
        stepSegment(1);
      } else if (swipeDistance < -28 && window.scrollY <= 8) {
        stepSegment(-1);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      const isTextInput =
        target instanceof HTMLElement &&
        (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
      if (isTextInput) return;

      const isInteractive =
        target instanceof HTMLElement && ['BUTTON', 'A'].includes(target.tagName);
      if (e.key === ' ' && isInteractive) return;

      if (['ArrowDown', 'PageDown', ' '].includes(e.key) && isNearBottom()) {
        if (e.key === ' ') e.preventDefault();
        stepSegment(1);
      } else if (['ArrowUp', 'PageUp'].includes(e.key) && window.scrollY <= 8) {
        stepSegment(-1);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFreeView, stepSegment]);

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    if (!isFreeView && tab !== activeTab) {
      setActiveSegment(3);
    }
  };

  const handleExploreWorks = () => {
    setActiveTab('works');
    if (isFreeView) {
      document.getElementById('portfolio-tabs')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    lastStepAtRef.current = Date.now();
    setActiveSegment(3);
    scrollInstantTo(0);
  };

  const handleNavigateSection = useCallback(
    (target: PortfolioSectionTarget) => {
      if (target === 'works' || target === 'experience' || target === 'education') {
        setActiveTab(target);
        if (isFreeView) {
          document.getElementById('portfolio-tabs')?.scrollIntoView({ behavior: 'smooth' });
        } else {
          lastStepAtRef.current = Date.now();
          setActiveSegment(3);
          scrollInstantTo(0);
        }
        return;
      }

      if (target === 'heatmap') {
        if (isFreeView) {
          document.getElementById('github-heatmap')?.scrollIntoView({ behavior: 'smooth' });
        } else {
          lastStepAtRef.current = Date.now();
          setActiveSegment(2);
          scrollInstantTo(0);
        }
        return;
      }

      if (target === 'tech') {
        if (isFreeView) {
          document.getElementById('tech-loadout')?.scrollIntoView({ behavior: 'smooth' });
        } else {
          lastStepAtRef.current = Date.now();
          setActiveSegment(3 + (activeTab === 'works' ? projects.length : 1));
          scrollInstantTo(0);
        }
      }
    },
    [isFreeView, activeTab, projects.length]
  );

  useEffect(() => {
    const handleGlobalShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalShortcut);
    return () => window.removeEventListener('keydown', handleGlobalShortcut);
  }, []);

  const renderPortfolioTabsHeader = () => (
    <div className="flex items-end gap-9 border-b border-[#cfe2f5] dark:border-[#182b4a] overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden select-none transition-colors">
      {(['works', 'experience', 'education'] as const).map((tab) => (
        <button
          key={tab}
          type="button"
          onClick={() => handleTabChange(tab)}
          className={`relative font-hegarty text-2xl pt-1 pb-3.5 transition-colors cursor-pointer leading-snug capitalize shrink-0 ${
            activeTab === tab
              ? 'text-[#0c192c] dark:text-[#f0f7ff]'
              : 'text-[#577399] dark:text-[#7e9bc2] hover:text-[#0284c7] dark:hover:text-[#38bdf8]'
          }`}
        >
          {t.tabs[tab]}
          {activeTab === tab && (
            <motion.span
              layoutId="activeTabUnderline"
              className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#2563eb] via-[#00d9ff] to-[#2dd4bf]"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
            />
          )}
        </button>
      ))}
    </div>
  );

  const renderFocusedSegment = () => {
    if (activeSegment === 0) {
      return <HeroSection onExploreWorks={handleExploreWorks} />;
    }

    let content: React.ReactNode = null;

    if (activeSegment === 1) {
      content = <TechnicalMetrics onOpenCommandPalette={() => setIsCommandOpen(true)} />;
    } else if (activeSegment === 2) {
      content = (
        <RevealOnScroll delay={40} direction="none" className="w-full">
          <section aria-label={t.heatmap.ariaLabel} className="w-full">
            <GithubHeatmap />
          </section>
        </RevealOnScroll>
      );
    } else if (activeSegment >= 3 && activeSegment < techSegmentIndex) {
      const workIndex = activeSegment - 3;
      const focusedProjects = projects[workIndex] ? [projects[workIndex]] : projects.slice(0, 1);

      content = (
        <section id="portfolio-tabs" className="space-y-8 scroll-mt-24 w-full">
          {renderPortfolioTabsHeader()}
          <div className="pt-2">
            <Suspense
              fallback={
                <div className="h-64 rounded-3xl bg-white/50 dark:bg-[#0a1222]/50 animate-pulse" />
              }
            >
              <AnimatePresence mode="wait">
                {activeTab === 'works' && (
                  <ProjectShowcase
                    key={`work-segment-${focusedProjects[0]?.id ?? workIndex}`}
                    projects={focusedProjects}
                    onSelectProject={setSelectedProjectId}
                  />
                )}

                {activeTab === 'experience' && (
                  <TimelineSection key="experience-timeline" type="experience" />
                )}

                {activeTab === 'education' && (
                  <TimelineSection key="education-timeline" type="education" />
                )}
              </AnimatePresence>
            </Suspense>
          </div>
        </section>
      );
    } else if (activeSegment === techSegmentIndex) {
      content = (
        <RevealOnScroll distance={24} delay={50}>
          <section aria-label={t.techLoadout.ariaLabel} className="w-full">
            <Suspense
              fallback={
                <div className="h-[460px] rounded-2xl sm:rounded-3xl bg-[#f7fbff] dark:bg-[#081020]" />
              }
            >
              <ViceLoadoutCard />
            </Suspense>
          </section>
        </RevealOnScroll>
      );
    }

    return (
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 lg:px-10 min-h-[calc(100svh-72px)] flex flex-col justify-center py-8 pb-20">
        {content}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f4f9ff] dark:bg-[#050914] text-[#0c192c] dark:text-[#f0f7ff] selection:bg-[#cceeff] selection:text-[#0369a1] dark:selection:bg-[#00d9ff]/30 dark:selection:text-[#67e8f9] relative transition-colors duration-200">
      {/* Subtle Static Aurora Borealis Horizon Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[460px] z-0 bg-[radial-gradient(ellipse_85%_55%_at_50%_-10%,rgba(14,165,233,0.12),rgba(20,184,166,0.06),transparent)] dark:bg-[radial-gradient(ellipse_85%_60%_at_50%_-10%,rgba(0,217,255,0.16),rgba(37,99,235,0.14),transparent)]"
      />

      {/* 0. Top Thin Scroll Progress Bar */}
      <ScrollProgress />

      {/* 1. Sticky Header with Novandi's brand logo, Theme Toggle & Language Switcher */}
      <header className="sticky top-0 z-50 bg-[#f4f9ff]/95 dark:bg-[#050914]/95 sm:bg-[#f4f9ff]/80 sm:dark:bg-[#050914]/80 sm:backdrop-blur-[18px] border-b border-[#cfe2f5] dark:border-[#182b4a] transition-colors duration-200">
        <nav className="max-w-[1180px] mx-auto px-5 sm:px-8 lg:px-10 h-[72px] flex items-center justify-between select-none">
          <a
            href="/"
            className="font-hegarty text-[30px] sm:text-[32px] text-[#0c192c] dark:text-[#f0f7ff] stroke-title no-underline hover:opacity-85 transition-opacity flex items-center gap-2"
            aria-label={t.nav.homeAria}
          >
            <motion.span
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, ease: SEGMENT_EASE }}
            >
              novan.arm
            </motion.span>
          </a>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Interactive Theme Toggle Button */}
            <ThemeToggle />

            {/* Interactive Language Switcher Toggle */}
            <div
              className="relative grid grid-cols-2 p-1 bg-[#eaf4ff] dark:bg-[#0c1528] rounded-full border border-[#cfe2f5] dark:border-[#1b3154] text-xs font-space transition-colors select-none"
              role="group"
              aria-label={t.nav.langSwitchAria}
            >
              {/* Sliding indicator pill: uses pure relative X transform, completely immune to sticky header scroll offset */}
              <motion.span
                className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] bg-gradient-to-r from-[#2563eb] to-[#0891b2] rounded-full shadow-xs pointer-events-none"
                initial={false}
                animate={{
                  x: language === 'id' ? 0 : '100%',
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 35 }}
              />

              {(['id', 'en'] as const).map((langKey) => (
                <button
                  key={langKey}
                  type="button"
                  onClick={() => setLanguage(langKey)}
                  className={`relative z-10 px-3 py-1 min-w-[38px] text-center rounded-full font-bold transition-colors duration-200 cursor-pointer uppercase select-none ${
                    language === langKey
                      ? 'text-white'
                      : 'text-[#577399] dark:text-[#8fb0d8] hover:text-[#0c192c] dark:hover:text-white'
                  }`}
                  title={langKey === 'id' ? 'Bahasa Indonesia' : 'English'}
                >
                  {langKey}
                </button>
              ))}
            </div>
          </div>
        </nav>
      </header>

      {/* 2. Main Page Shell */}
      {!isFreeView ? (
        <main className="relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSegment}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -16 }}
              transition={{ duration: 0.32, ease: SEGMENT_EASE }}
            >
              {renderFocusedSegment()}
            </motion.div>
          </AnimatePresence>
        </main>
      ) : (
        <>
          <main className="relative z-10 pb-20 space-y-12 sm:space-y-16">
            {/* ── HERO SECTION: Full-Bleed Editorial First Screen ── */}
            <HeroSection onExploreWorks={handleExploreWorks} />

            <div className="max-w-[1180px] mx-auto px-5 sm:px-8 lg:px-10 space-y-12 sm:space-y-16">
              {/* ── INTERACTIVE BENTO OVERVIEW ── */}
              <TechnicalMetrics onOpenCommandPalette={() => setIsCommandOpen(true)} />

              {/* ── GITHUB CONTRIBUTION HEATMAP ── */}
              <RevealOnScroll delay={40} direction="none" className="w-full">
                <section id="github-heatmap" aria-label={t.heatmap.ariaLabel} className="w-full scroll-mt-24">
                  <GithubHeatmap />
                </section>
              </RevealOnScroll>

              {/* ── PORTFOLIO TABS NAVIGATION ── */}
              <section id="portfolio-tabs" className="space-y-8 scroll-mt-24">
                {renderPortfolioTabsHeader()}

                {/* Dynamic Tab Panels */}
                <div className="pt-2">
                  <Suspense
                    fallback={
                      <div className="h-64 rounded-3xl bg-white/50 dark:bg-[#0a1222]/50 animate-pulse" />
                    }
                  >
                    <AnimatePresence mode="wait">
                      {activeTab === 'works' && (
                        <ProjectShowcase
                          key="works-showcase"
                          projects={projects}
                          onSelectProject={setSelectedProjectId}
                        />
                      )}

                      {activeTab === 'experience' && (
                        <TimelineSection key="experience-timeline" type="experience" />
                      )}

                      {activeTab === 'education' && (
                        <TimelineSection key="education-timeline" type="education" />
                      )}
                    </AnimatePresence>
                  </Suspense>
                </div>
              </section>

              {/* ── INTERACTIVE VICE STACK LOADOUT WHEEL ── */}
              <RevealOnScroll distance={24} delay={50}>
                <section id="tech-loadout" aria-label={t.techLoadout.ariaLabel} className="scroll-mt-24">
                  <Suspense
                    fallback={
                      <div className="h-[460px] rounded-2xl sm:rounded-3xl bg-[#f7fbff] dark:bg-[#081020]" />
                    }
                  >
                    <ViceLoadoutCard />
                  </Suspense>
                </section>
              </RevealOnScroll>

              {/* ── GIANT BRAND WORDMARK FOOTER TYPOGRAPHY ── */}
              <RevealOnScroll distance={20} delay={60} duration={750}>
                <section className="py-4 select-none flex justify-center overflow-x-clip">
                  <p className="novan-glossy-wordmark font-hegarty text-[clamp(64px,18vw,165px)] text-center leading-[1.05] tracking-[-0.04em] whitespace-nowrap m-0 flex justify-center">
                    {'novan'.split('').map((char, cIdx) => (
                      <motion.span
                        key={cIdx}
                        style={{ '--char-index': cIdx } as React.CSSProperties}
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 22, scale: 0.96 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.45,
                          delay: cIdx * 0.06,
                          ease: SEGMENT_EASE,
                        }}
                        whileHover={{
                          scale: 1.05,
                          color: '#00d9ff',
                          y: -4,
                          transition: { duration: 0.2 },
                        }}
                        className="novan-glossy-char inline-block cursor-default"
                      >
                        {char}
                      </motion.span>
                    ))}
                  </p>
                </section>
              </RevealOnScroll>
            </div>
          </main>

          {/* ── DARK FOOTER BAR ── */}
          <footer
            className="relative z-10 w-full bg-[#071121] dark:bg-[#03060d] border-t border-[#00d9ff]/20 text-[#f0f7ff] py-8 sm:h-[135px] select-none flex items-center transition-colors"
          >
            <div className="max-w-[1180px] w-full mx-auto px-5 sm:px-8 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="font-hegarty text-sm sm:text-[0.95rem] text-[#f0f7ff] flex items-center gap-4 m-0">
                <span>@novandi ahmad ramdhan</span>
                <span aria-hidden="true" className="text-[#00d9ff]">•</span>
                <span>{t.footer.rights}</span>
              </p>

              <nav className="flex items-center gap-6 font-hegarty text-base sm:text-[1.15rem]" aria-label={t.footer.navAria}>
                <motion.a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="text-[#60a5fa] hover:underline no-underline inline-block transition-transform"
                >
                  github
                </motion.a>
                <motion.a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="text-[#22d3ee] hover:underline no-underline inline-block transition-transform"
                >
                  linkedin
                </motion.a>
                <motion.a
                  href={profile.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="text-[#2dd4bf] hover:underline no-underline inline-block transition-transform"
                >
                  instagram
                </motion.a>
                <motion.a
                  href={getMailtoUrl(profile.email)}
                  onClick={(e) => handleSmartEmailClick(e, profile.email)}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="text-[#93c5fd] hover:underline no-underline inline-block transition-transform"
                >
                  email
                </motion.a>
              </nav>
            </div>
          </footer>
        </>
      )}

      {/* ── SIMPLE BOTTOM SCROLL NAVIGATION (NO NUMBERS, NO BACKGROUND) ── */}
      <AnimatePresence>
        {!isFreeView && (
          <motion.button
            type="button"
            onClick={() => stepSegment(1)}
            aria-label={t.nav.scrollMoreAria}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
            transition={{ duration: 0.2, ease: SEGMENT_EASE }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 inline-flex flex-col items-center gap-0.5 bg-transparent border-0 p-1 text-[#3b5578] dark:text-[#9cc0e6] hover:text-[#0284c7] dark:hover:text-[#38bdf8] font-space text-xs font-medium tracking-wide cursor-pointer transition-colors select-none"
          >
            <span>{t.nav.scrollMore}</span>
            <ChevronDown className="w-4 h-4 animate-bounce" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── MODAL CASE STUDY FOR DEEP ENGINEERING VERIFICATION ── */}
      <Suspense fallback={null}>
        <AnimatePresence>
          {activeProject && (
            <CaseStudyModal
              key={activeProject.id}
              project={activeProject}
              onClose={() => setSelectedProjectId(null)}
            />
          )}
        </AnimatePresence>
      </Suspense>

      {/* ── GLOBAL COMMAND PALETTE (CTRL+K / CMD+K) ── */}
      {isCommandOpen && (
        <CommandPalette
          isOpen={isCommandOpen}
          onClose={() => setIsCommandOpen(false)}
          onSelectProject={setSelectedProjectId}
          onNavigateSection={handleNavigateSection}
        />
      )}
    </div>
  );
};
