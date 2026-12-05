import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { X, ArrowLeft, GitBranch, ArrowUpRight, CheckCircle2, BookOpen } from 'lucide-react';
import type { ProjectItem } from '../data/projects';
import { useLanguage } from '../context/useLanguage';
import { RevealOnScroll } from './RevealOnScroll';
import { TechPill } from './TechPill';

interface CaseStudyModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export const CaseStudyModal: React.FC<CaseStudyModalProps> = ({ project, onClose }) => {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const modalContainerRef = useRef<HTMLDivElement | null>(null);

  // Lock body scroll, avoid layout shift, and handle Escape / Tab focus trap
  useEffect(() => {
    if (!project) return;

    previousFocusRef.current = document.activeElement as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab') {
        const container = modalContainerRef.current;
        if (!container) return;

        const focusableElements = container.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

        if (focusableElements.length === 0) {
          e.preventDefault();
          return;
        }

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement || !container.contains(document.activeElement)) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement || !container.contains(document.activeElement)) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    window.addEventListener('keydown', handleKeyDown);

    // Initial focus on close button
    const timer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 40);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [project, onClose]);

  if (!project) return null;

  const { caseStudy } = project;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] as const }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#030712]/80 backdrop-blur-md overflow-y-auto flex justify-center p-2 sm:p-5 md:p-8 cursor-pointer"
    >
      <motion.div
        ref={modalContainerRef}
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] as const }}
        className="bg-[#f4f9ff] dark:bg-[#081020] text-[#0c192c] dark:text-[#f0f7ff] w-full max-w-5xl xl:max-w-6xl min-h-screen sm:min-h-fit sm:rounded-3xl border border-[#cfe2f5] dark:border-[#1c3052] shadow-2xl overflow-hidden flex flex-col my-auto cursor-default transition-colors"
      >
        {/* Sticky Top Action Bar */}
        <div className="sticky top-0 z-30 bg-[#f4f9ff]/92 dark:bg-[#081020]/92 backdrop-blur-md px-5 sm:px-10 py-4 border-b border-[#cfe2f5] dark:border-[#182b4a] flex items-center justify-between transition-colors">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 font-hegarty text-sm sm:text-base text-[#577399] dark:text-[#8fb0d8] hover:text-[#0c192c] hover:dark:text-white px-3.5 py-1.5 rounded-full hover:bg-[#eaf4ff] hover:dark:bg-[#11203a] active:scale-95 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.modal.backToWorks}</span>
          </button>

          <div className="flex items-center gap-2.5">
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-hegarty text-xs sm:text-sm bg-gradient-to-r from-[#2563eb] to-[#0891b2] hover:brightness-110 text-white px-3.5 py-1.5 rounded-full active:scale-95 transition-all shadow-xs"
              >
                <span>{t.modal.liveSite}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 font-hegarty text-xs sm:text-sm text-[#0284c7] dark:text-[#38bdf8] hover:text-[#0c192c] hover:dark:text-white px-3.5 py-1.5 rounded-full border border-[#0ea5e9]/35 hover:border-[#0ea5e9] hover:bg-[#eaf4ff] hover:dark:bg-[#11203a] active:scale-95 transition-all"
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>github</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#eaf4ff] dark:bg-[#11203a] hover:bg-[#d8ecff] hover:dark:bg-[#192e52] text-[#2c4466] dark:text-[#c7dbf0] hover:text-[#0c192c] hover:dark:text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#00d9ff]"
              aria-label={t.modal.closeAria}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Case Study Content Body */}
        <div className="p-6 sm:p-8 md:p-12 xl:p-14 space-y-12 max-w-4xl xl:max-w-5xl mx-auto w-full">
          
          {/* Header Banner */}
          <RevealOnScroll delay={0}>
            <div className="space-y-4 border-b border-[#cfe2f5] dark:border-[#182b4a] pb-8 transition-colors">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-space text-xs font-semibold px-3 py-1 rounded-full bg-[#0ea5e9]/12 text-[#0284c7] dark:text-[#38bdf8] border border-[#0ea5e9]/30 tracking-wide uppercase">
                  {project.categoryLabel}
                </span>
                <span className="font-dm-sans italic font-bold text-base sm:text-lg text-[#577399] dark:text-[#2dd4bf]">
                  {project.year}
                </span>
              </div>

              <h1 id="case-study-title" className="font-hegarty text-3xl sm:text-4xl md:text-5xl text-[#0c192c] dark:text-[#f0f7ff] leading-[1.05] tracking-tight transition-colors">
                {project.title}
              </h1>

              <p className="font-space font-medium text-base sm:text-lg text-[#2c4466] dark:text-[#c7dbf0] leading-relaxed transition-colors">
                {project.subtitle}
              </p>

              {project.academicContext && (
                <div className="text-xs sm:text-sm font-space text-[#2c4466] dark:text-[#c7dbf0] bg-white dark:bg-[#0b1529] p-4 rounded-2xl border border-[#cfe2f5] dark:border-[#182b4a] flex items-start gap-3 transition-colors">
                  <BookOpen className="w-4 h-4 text-[#0284c7] dark:text-[#38bdf8] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{project.academicContext}</span>
                </div>
              )}

              {/* Quick Repository & Live Site Links */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#2563eb] to-[#0891b2] hover:brightness-110 text-white font-hegarty text-sm rounded-full transition-all active:scale-95 shadow-sm"
                  >
                    <span>{t.modal.visitLiveSite}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
                {project.githubUrl ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0c192c] dark:bg-[#11203a] hover:bg-[#0284c7] hover:dark:bg-[#0ea5e9] text-white font-hegarty text-sm rounded-full transition-all active:scale-95 shadow-sm"
                  >
                    <GitBranch className="w-4 h-4" />
                    <span>{t.modal.inspectGithubRepo}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                ) : (
                  !project.demoUrl && (
                    <span className="font-space text-xs text-[#577399] dark:text-[#8fb0d8] bg-[#eaf4ff] dark:bg-[#11203a] px-3.5 py-1.5 rounded-full border border-[#cfe2f5] dark:border-[#1e355c]">
                      {t.modal.sourceAcademic}
                    </span>
                  )
                )}
              </div>
            </div>
          </RevealOnScroll>

          {/* 1. Problem Statement & Motivation */}
          <RevealOnScroll delay={0}>
            <section className="space-y-3.5">
              <div className="flex items-center gap-2.5 font-hegarty text-xl sm:text-2xl text-[#0c192c] dark:text-[#f0f7ff]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0ea5e9] dark:bg-[#00d9ff] shrink-0" />
                <span>{t.modal.sec01Title}</span>
              </div>
              <div className="bg-white dark:bg-[#0b1529] hover:dark:bg-[#0f1c35] transition-colors border border-[#cfe2f5] dark:border-[#182b4a] rounded-2xl p-6 sm:p-7 space-y-2.5 shadow-[0_2px_8px_rgba(14,165,233,0.03)]">
                <h3 className="font-geist font-semibold text-base sm:text-lg text-[#0c192c] dark:text-[#f0f7ff]">
                  {t.modal.sec01Sub}
                </h3>
                <p className="font-space font-medium text-sm sm:text-base text-[#2c4466] dark:text-[#c7dbf0] leading-relaxed">
                  {caseStudy.problemStatement}
                </p>
              </div>
            </section>
          </RevealOnScroll>

          {/* 2. Objectives & Scope */}
          <RevealOnScroll delay={0}>
            <section className="space-y-3.5">
              <div className="flex items-center gap-2.5 font-hegarty text-xl sm:text-2xl text-[#0c192c] dark:text-[#f0f7ff]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0ea5e9] dark:bg-[#00d9ff] shrink-0" />
                <span>{t.modal.sec02Title}</span>
              </div>
              <div className="bg-white dark:bg-[#0b1529] hover:dark:bg-[#0f1c35] transition-colors border border-[#cfe2f5] dark:border-[#182b4a] rounded-2xl p-6 sm:p-7 space-y-3 shadow-[0_2px_8px_rgba(14,165,233,0.03)]">
                <ul className="space-y-3 text-sm sm:text-base text-[#2c4466] dark:text-[#c7dbf0]">
                  {caseStudy.objectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#0284c7] dark:text-[#2dd4bf] shrink-0 mt-0.5" />
                      <span className="font-space font-medium leading-relaxed">{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </RevealOnScroll>

          {/* 3. My Role and Contributions */}
          <RevealOnScroll delay={0}>
            <section className="space-y-3.5">
              <div className="flex items-center gap-2.5 font-hegarty text-xl sm:text-2xl text-[#0c192c] dark:text-[#f0f7ff]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0ea5e9] dark:bg-[#00d9ff] shrink-0" />
                <span>{t.modal.sec03Title}</span>
              </div>
              <div className="bg-white dark:bg-[#0b1529] hover:dark:bg-[#0f1c35] transition-colors border border-[#cfe2f5] dark:border-[#182b4a] rounded-2xl p-6 sm:p-7 space-y-2.5 shadow-[0_2px_8px_rgba(14,165,233,0.03)]">
                <p className="font-space font-medium text-sm sm:text-base text-[#2c4466] dark:text-[#c7dbf0] leading-relaxed">
                  {caseStudy.roleAndContributions}
                </p>
              </div>
            </section>
          </RevealOnScroll>

          {/* 4. Technical Stack Breakdown */}
          <RevealOnScroll delay={0}>
            <section className="space-y-3.5">
              <div className="flex items-center gap-2.5 font-hegarty text-xl sm:text-2xl text-[#0c192c] dark:text-[#f0f7ff]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0ea5e9] dark:bg-[#00d9ff] shrink-0" />
                <span>{t.modal.sec04Title}</span>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-1">
                {project.techStack.map((tech) => (
                  <TechPill key={tech} name={tech} size="base" />
                ))}
              </div>
            </section>
          </RevealOnScroll>

          {/* 5. System Architecture & Processing Pipeline */}
          <RevealOnScroll delay={0}>
            <section className="space-y-3.5">
              <div className="flex items-center gap-2.5 font-hegarty text-xl sm:text-2xl text-[#0c192c] dark:text-[#f0f7ff]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0ea5e9] dark:bg-[#00d9ff] shrink-0" />
                <span>{t.modal.sec05Title}</span>
              </div>
              <div className="bg-white dark:bg-[#0b1529] hover:dark:bg-[#0f1c35] transition-colors border border-[#cfe2f5] dark:border-[#182b4a] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_2px_8px_rgba(14,165,233,0.03)]">
                <p className="font-space font-medium text-sm sm:text-base text-[#2c4466] dark:text-[#c7dbf0] leading-relaxed">
                  {caseStudy.systemArchitecture.overview}
                </p>
                <div className="space-y-3 pt-1">
                  {caseStudy.systemArchitecture.steps.map((st, i) => (
                    <div key={i} className="p-4 sm:p-5 rounded-xl bg-[#f7fbff] dark:bg-[#0e1b33] border border-[#cfe2f5] dark:border-[#1c3257] space-y-1.5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                      <div className="font-hegarty text-base sm:text-lg text-[#0c192c] dark:text-[#f0f7ff] flex items-center gap-2">
                        <span className="font-space font-bold text-xs px-2 py-0.5 rounded-full bg-[#eaf4ff] dark:bg-[#142544] text-[#0284c7] dark:text-[#38bdf8] border border-[#0ea5e9]/25">
                          {i + 1}
                        </span>
                        <span>{st.step}</span>
                      </div>
                      <div className="font-space text-xs sm:text-sm text-[#577399] dark:text-[#8fb0d8] leading-relaxed pl-7">
                        {st.description}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </RevealOnScroll>

          {/* 6. Implementation Decisions & Code Highlights */}
          <RevealOnScroll delay={0}>
            <section className="space-y-3.5">
              <div className="flex items-center gap-2.5 font-hegarty text-xl sm:text-2xl text-[#0c192c] dark:text-[#f0f7ff]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0ea5e9] dark:bg-[#00d9ff] shrink-0" />
                <span>{t.modal.sec06Title}</span>
              </div>
              <div className="space-y-4">
                {caseStudy.implementationDecisions.map((dec, i) => (
                  <div key={i} className="bg-white dark:bg-[#0b1529] hover:dark:bg-[#0f1c35] transition-colors border border-[#cfe2f5] dark:border-[#182b4a] rounded-2xl p-6 sm:p-7 space-y-3.5 shadow-[0_2px_8px_rgba(14,165,233,0.03)]">
                    <h4 className="font-hegarty text-lg sm:text-xl text-[#0c192c] dark:text-[#f0f7ff]">
                      {dec.title}
                    </h4>
                    <p className="font-space font-medium text-sm sm:text-base text-[#2c4466] dark:text-[#c7dbf0] leading-relaxed">
                      {dec.rationale}
                    </p>
                    {dec.technicalCode && (
                      <div className="rounded-xl overflow-hidden border border-[#1b3154] bg-[#040914] shadow-inner mt-2">
                        <div className="flex items-center justify-between px-4 py-2.5 bg-[#091224] border-b border-[#1b3154]">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]" />
                            <span className="w-2.5 h-2.5 rounded-full bg-[#00d9ff]" />
                            <span className="w-2.5 h-2.5 rounded-full bg-[#2dd4bf]" />
                          </div>
                          <span className="font-space text-xs text-[#8fb0d8] font-medium">{t.modal.codeSnippetLabel}</span>
                        </div>
                        <pre className="p-4 sm:p-5 font-mono text-xs sm:text-[13px] text-[#f0f7ff] overflow-x-auto leading-relaxed">
                          <code>{dec.technicalCode}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </RevealOnScroll>

          {/* 7. Empirical Results & Validation */}
          <RevealOnScroll delay={0}>
            <section className="space-y-3.5">
              <div className="flex items-center gap-2.5 font-hegarty text-xl sm:text-2xl text-[#0c192c] dark:text-[#f0f7ff]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0ea5e9] dark:bg-[#00d9ff] shrink-0" />
                <span>{t.modal.sec07Title}</span>
              </div>
              <div className="bg-white dark:bg-[#0b1529] hover:dark:bg-[#0f1c35] transition-colors border border-[#cfe2f5] dark:border-[#182b4a] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_2px_8px_rgba(14,165,233,0.03)]">
                <p className="font-space font-medium text-sm sm:text-base text-[#2c4466] dark:text-[#c7dbf0] leading-relaxed">
                  {caseStudy.empiricalResults.summary}
                </p>
                
                <div className="rounded-2xl border border-[#cfe2f5] dark:border-[#1c3257] overflow-hidden bg-[#f7fbff] dark:bg-[#0e1b33] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                  <table className="w-full text-left font-space text-xs sm:text-sm">
                    <thead className="bg-[#eaf4ff] dark:bg-[#11203a] border-b border-[#cfe2f5] dark:border-[#1e355c]">
                      <tr>
                        <th className="p-3.5 sm:p-4 font-hegarty text-sm text-[#0c192c] dark:text-[#f0f7ff]">{t.modal.colMetric}</th>
                        <th className="p-3.5 sm:p-4 font-hegarty text-sm text-[#0c192c] dark:text-[#f0f7ff]">{t.modal.colOutput}</th>
                        <th className="p-3.5 sm:p-4 font-hegarty text-sm text-[#577399] dark:text-[#8fb0d8] hidden sm:table-cell">{t.modal.colBenchmark}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e3eef9] dark:divide-[#182b4a]">
                      {caseStudy.empiricalResults.metrics.map((m, i) => (
                        <tr key={i} className="hover:bg-[#eef7ff] hover:dark:bg-[#132544]/60 transition-colors">
                          <td className="p-3.5 sm:p-4 font-medium text-[#0c192c] dark:text-[#f0f7ff]">{m.label}</td>
                          <td className="p-3.5 sm:p-4">
                            <span className="font-bold text-[#0284c7] dark:text-[#38bdf8] bg-[#0ea5e9]/12 px-2.5 py-1 rounded-full border border-[#0ea5e9]/30 inline-block">
                              {m.value}
                            </span>
                          </td>
                          <td className="p-3.5 sm:p-4 text-[#577399] dark:text-[#8fb0d8] hidden sm:table-cell">{m.benchmark || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </RevealOnScroll>

          {/* 8. Limitations and Future Improvements */}
          <RevealOnScroll delay={0}>
            <section className="space-y-3.5">
              <div className="flex items-center gap-2.5 font-hegarty text-xl sm:text-2xl text-[#0c192c] dark:text-[#f0f7ff]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0ea5e9] dark:bg-[#00d9ff] shrink-0" />
                <span>{t.modal.sec08Title}</span>
              </div>
              <div className="bg-white dark:bg-[#0b1529] hover:dark:bg-[#0f1c35] transition-colors border border-[#cfe2f5] dark:border-[#182b4a] rounded-2xl p-6 sm:p-7 space-y-3 shadow-[0_2px_8px_rgba(14,165,233,0.03)]">
                <ul className="space-y-2.5 text-sm sm:text-base text-[#2c4466] dark:text-[#c7dbf0]">
                  {caseStudy.limitationsAndFutureWork.map((lim, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="w-2 h-2 rounded-full bg-[#0ea5e9] dark:bg-[#2dd4bf] shrink-0 mt-2" />
                      <span className="font-space font-medium leading-relaxed">{lim}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </RevealOnScroll>

          {/* 9. Technical References */}
          {caseStudy.references && caseStudy.references.length > 0 && (
            <RevealOnScroll delay={0}>
              <section className="space-y-3 pt-2">
                <div className="flex items-center gap-2 font-hegarty text-base sm:text-lg text-[#577399] dark:text-[#8fb0d8]">
                  <span>{t.modal.secRefTitle}</span>
                </div>
                <ul className="space-y-2 text-xs sm:text-sm font-space text-[#577399] dark:text-[#8fb0d8] pl-4 border-l-2 border-[#0ea5e9]/40">
                  {caseStudy.references.map((ref, i) => (
                    <li key={i}>
                      {ref.split(/(https?:\/\/[^\s)]+)/g).map((part, pIdx) =>
                        /^https?:\/\//.test(part) ? (
                          <a
                            key={pIdx}
                            href={part}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#0284c7] dark:text-[#38bdf8] hover:underline break-all"
                          >
                            {part}
                          </a>
                        ) : (
                          <React.Fragment key={pIdx}>{part}</React.Fragment>
                        )
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            </RevealOnScroll>
          )}

          {/* Bottom Action Footer */}
          <RevealOnScroll delay={0}>
            <div className="pt-8 border-t border-[#cfe2f5] dark:border-[#182b4a] flex flex-col sm:flex-row justify-between items-center gap-4 transition-colors">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0c192c] dark:bg-[#11203a] hover:bg-[#0284c7] text-white font-hegarty text-base rounded-full transition-all active:scale-95 shadow-sm cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t.modal.backToWorks}</span>
              </button>

              <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center gap-3">
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[#2563eb] to-[#0891b2] hover:brightness-110 text-white font-hegarty text-base rounded-full transition-all active:scale-95 shadow-sm cursor-pointer"
                  >
                    <span>{t.modal.visitLiveSite}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 border border-[#cfe2f5] dark:border-[#1e355c] hover:border-[#0ea5e9] hover:bg-[#eaf4ff] hover:dark:bg-[#11203a] text-[#1e3a5f] dark:text-[#d2e4f8] hover:dark:text-white font-hegarty text-base rounded-full transition-all active:scale-95 cursor-pointer"
                  >
                    <GitBranch className="w-4 h-4" />
                    <span>{t.modal.githubRepo}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </RevealOnScroll>

        </div>
      </motion.div>
    </motion.div>
  );
};
