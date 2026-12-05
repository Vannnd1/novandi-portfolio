import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, BookOpen, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../context/useLanguage';
import type { ExperienceLink } from '../../data/profile';
import { RevealOnScroll } from '../RevealOnScroll';
import { ScrambleText } from '../ScrambleText';

interface TimelineSectionProps {
  type: 'experience' | 'education';
}

interface NormalizedTimelineEntry {
  key: string;
  institution: string;
  period: string;
  badgeText: string;
  score?: string;
  description: string;
  highlights?: string[];
  links?: ExperienceLink[];
}

export const TimelineSection: React.FC<TimelineSectionProps> = ({ type }) => {
  const { profile } = useLanguage();

  const entries: NormalizedTimelineEntry[] =
    type === 'experience'
      ? profile.experience.map((exp, idx) => ({
          key: `exp-${idx}`,
          institution: exp.institution,
          period: exp.period,
          badgeText: exp.role,
          description: exp.description,
          highlights: exp.highlights,
          links: exp.links,
        }))
      : profile.education.map((edu, idx) => ({
          key: `edu-${idx}`,
          institution: edu.institution,
          period: edu.period,
          badgeText: edu.degree,
          score: edu.score,
          description: edu.description,
        }));

  return (
    <motion.div
      key={type}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] as const }}
      className="space-y-10"
    >
      <div className="relative pl-7 sm:pl-9 ml-2 sm:ml-4 space-y-12 transition-colors">
        {/* Clean vertical Aurora Borealis gradient rail */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-2 bottom-2 w-[2px] rounded-full bg-gradient-to-b from-[#2563eb]/55 via-[#00d9ff]/45 to-[#2dd4bf]/25"
        />

        {entries.map((entry, idx) => (
          <RevealOnScroll key={entry.key} delay={idx * 60} distance={18}>
            <div className="relative group p-6 sm:p-8 rounded-2xl bg-white/85 dark:bg-[#0a1222]/90 hover:bg-white hover:dark:bg-[#0f1a30] border border-[#cfe2f5] dark:border-[#182b4a] hover:border-[#0ea5e9]/45 hover:dark:border-[#38bdf8]/45 transition-all duration-300 hover:shadow-md">
              {/* Animated Timeline Node centered directly on the vertical rail */}
              <span className="absolute -left-[34px] sm:-left-[42px] top-7 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#0ea5e9] to-[#2dd4bf] ring-4 ring-[#f4f9ff] dark:ring-[#050914] shadow-xs" />

              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-2">
                <h3 className="font-hegarty text-2xl sm:text-3xl md:text-4xl text-[#0c192c] dark:text-[#f0f7ff] m-0 leading-tight transition-colors">
                  {entry.institution}
                </h3>
                <time className="font-dm-sans italic font-bold text-xl sm:text-2xl text-[#0284c7] dark:text-[#38bdf8] shrink-0">
                  {entry.period}
                </time>
              </div>

              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-block px-3 py-1 rounded-full bg-[#eaf4ff] dark:bg-[#11203a] text-[#243b59] dark:text-[#d2e4f8] border border-[#cfe2f5] dark:border-[#1e355c] font-geist font-semibold text-sm transition-colors">
                  {entry.badgeText}
                </span>
                {entry.score && (
                  <span className="inline-block px-3 py-1 rounded-full bg-[#0ea5e9]/12 text-[#0284c7] dark:text-[#38bdf8] border border-[#0ea5e9]/30 font-geist font-bold text-sm">
                    {entry.score}
                  </span>
                )}
              </div>

              <p className="font-space font-medium text-base text-[#2c4466] dark:text-[#8fb0d8] leading-[1.65] m-0 transition-colors">
                <ScrambleText
                  key={entry.description}
                  text={entry.description}
                  duration={850}
                  triggerOnView
                />
              </p>

              {entry.highlights && entry.highlights.length > 0 && (
                <ul className="font-space text-sm text-[#2c4466] dark:text-[#c7dbf0] space-y-2.5 mt-4 pt-3 border-t border-[#cfe2f5]/80 dark:border-[#182b4a] transition-colors">
                  {entry.highlights.map((h, hIdx) => (
                    <li key={hIdx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#0284c7] dark:text-[#2dd4bf] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">
                        <ScrambleText
                          key={h}
                          text={h}
                          delay={80 + hIdx * 60}
                          duration={750}
                          triggerOnView
                        />
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {entry.links && entry.links.length > 0 && (
                <div
                  className={`flex flex-wrap gap-2.5 ${
                    entry.highlights && entry.highlights.length > 0
                      ? 'mt-4'
                      : 'mt-4 pt-3 border-t border-[#cfe2f5]/80 dark:border-[#182b4a]'
                  }`}
                >
                  {entry.links.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#eaf4ff] dark:bg-[#11203a] hover:bg-[#0284c7] hover:dark:bg-[#0ea5e9] text-[#0f2942] dark:text-[#d9ecff] hover:text-white border border-[#cfe2f5] dark:border-[#1e355c] hover:border-[#0284c7] dark:hover:border-[#0ea5e9] font-geist font-semibold text-xs sm:text-sm transition-all duration-200 active:scale-95 shadow-2xs focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#00d9ff]"
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      <span>{link.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </RevealOnScroll>
        ))}
      </div>
    </motion.div>
  );
};
