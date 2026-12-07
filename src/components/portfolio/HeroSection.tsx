import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../context/useLanguage';
import { TiltCard } from '../TiltCard';
import { Magnetic } from '../MagneticButton';
import { SocialPill } from '../SocialPill';
import { GitHubIcon, InstagramIcon, LinkedInIcon } from '../Icons';
import { getMailtoUrl, handleSmartEmailClick } from '../../utils/email';
import { ViceAmbientBackdrop } from '../ViceAmbientBackdrop';
import { ViceHorizonSilhouette } from '../ViceFrameAccents';
import { ScrambleText } from '../ScrambleText';

interface HeroSectionProps {
  onExploreWorks: () => void;
}

const heroContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const heroItemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

const heroPhotoVariants = {
  hidden: { opacity: 0, scale: 0.94, y: 14 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.75,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreWorks,
}) => {
  const { profile, t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative w-full -mt-[73px] pt-[73px] bg-gradient-to-b from-[#f7fbff] via-[#f7fbff]/65 to-transparent dark:from-[#081020] dark:via-[#081020]/75 dark:to-transparent overflow-hidden transition-colors">
      {/* Interactive Aurora Borealis Backdrop & Horizon that dissolve softly toward the bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          maskImage: 'linear-gradient(to bottom, black 54%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 54%, transparent 100%)',
        }}
      >
        <ViceAmbientBackdrop />

        {/* Subtle Northern Horizon & Pine Ridge softly framing the aurora sky */}
        <ViceHorizonSilhouette className="absolute inset-x-0 bottom-0 h-44 sm:h-56 z-0 opacity-50 dark:opacity-80" />
      </div>

      <div className="relative z-10 max-w-[1180px] mx-auto px-5 sm:px-8 lg:px-10 pt-8 pb-14 sm:pt-10 sm:pb-16 lg:pt-12 lg:pb-20 xl:pt-14 xl:pb-20">
      <motion.div
        variants={heroContainerVariants}
        initial={shouldReduceMotion ? false : 'hidden'}
        animate="visible"
        className="flex flex-col-reverse lg:flex-row items-center lg:items-start justify-between gap-8 sm:gap-10 lg:gap-12 xl:gap-16"
      >
        {/* Left Column: Discipline Pill, Editorial Headline, Bio, and Magnetic CTAs */}
        <div className="flex-1 space-y-6 text-left w-full">
          {/* Technical Status & Availability Badges */}
          <motion.div variants={heroItemVariants} className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0ea5e9]/10 dark:bg-white/[0.06] border border-[#0ea5e9]/25 dark:border-[#38bdf8]/35 font-space text-xs font-semibold text-[#0f2942] dark:text-[#e6f3ff] tracking-wide transition-colors">
              <span className="w-2 h-2 rounded-full bg-[#0284c7] dark:bg-[#38bdf8]" />
              <span>{t.hero.discipline}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/45 text-teal-800 dark:text-teal-300 border border-teal-300/70 dark:border-teal-500/35 font-space text-xs font-semibold transition-colors">
              <span className="w-1.5 h-1.5 rounded-full bg-[#14b8a6] dark:bg-[#2dd4bf]" />
              <span>{t.hero.statusAvailable}</span>
            </span>
          </motion.div>

          {/* Main Headline with Oversized Editorial Typography + Subtle Aurora Kicker */}
          <motion.div variants={heroItemVariants} className="space-y-1.5">
            <p className="font-hegarty text-2xl sm:text-3xl m-0 inline-block">
              <ScrambleText
                key={t.hero.helloIm}
                text={t.hero.helloIm}
                className="aurora-gradient-text"
                duration={600}
              />
            </p>
            <h1 className="font-hegarty text-4xl sm:text-5xl md:text-6xl xl:text-[4.25rem] text-[#0c192c] dark:text-[#f0f7ff] stroke-title m-0 tracking-tight leading-[1.04] transition-colors">
              {t.hero.name.split(' ').map((word, wIdx) => (
                <motion.span
                  key={wIdx}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.12 + wIdx * 0.08,
                    ease: [0.16, 1, 0.3, 1] as const,
                  }}
                  className="inline-block mr-3 hover:text-[#0284c7] dark:hover:text-[#38bdf8] transition-colors cursor-default"
                >
                  {word}
                </motion.span>
              ))}
            </h1>
          </motion.div>

          {/* Narrative Bio Paragraph with Integrated Verified Social Channels */}
          <div className="relative max-w-[720px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-6 -inset-y-4 bg-[radial-gradient(ellipse_at_45%_50%,rgba(247,251,255,0.68)_0%,rgba(247,251,255,0.3)_55%,transparent_82%)] dark:bg-[radial-gradient(ellipse_at_45%_50%,rgba(5,10,22,0.62)_0%,rgba(5,10,22,0.28)_55%,transparent_82%)]"
            />
            <motion.p
              variants={heroItemVariants}
              className="relative font-space text-base sm:text-lg text-[#081324] dark:text-[#f8fbff] [text-shadow:0_1px_10px_rgba(247,251,255,0.9)] dark:[text-shadow:0_1px_2px_rgba(3,7,18,0.9),0_2px_16px_rgba(4,9,20,0.85)] font-medium leading-[1.8] m-0 transition-colors"
            >
            <ScrambleText
              key={`before-${t.hero.leadBefore}`}
              text={t.hero.leadBefore}
              delay={120}
              duration={750}
            />{' '}
            <span className="text-[#28466b] dark:text-[#cce2fa]">
              <ScrambleText
                key={`muted-${t.hero.leadMuted}`}
                text={t.hero.leadMuted}
                delay={220}
                duration={950}
              />
            </span>{' '}
            <ScrambleText
              key={`share-${t.hero.leadShare}`}
              text={t.hero.leadShare}
              delay={320}
              duration={650}
            />{' '}
            <SocialPill
              href={profile.instagramUrl}
              icon={<InstagramIcon className="w-3.5 h-3.5" />}
              label="instagram"
              variant="instagram"
              tilt={-1.2}
            />{' '}
            <ScrambleText
              key={`and-${t.hero.and}`}
              text={t.hero.and}
              delay={360}
              duration={500}
            />{' '}
            <SocialPill
              href={profile.linkedinUrl}
              icon={<LinkedInIcon className="w-3.5 h-3.5" />}
              label="linkedin"
              variant="linkedin"
              tilt={1.2}
            />
            <ScrambleText
              key={`keep-${t.hero.leadKeep}`}
              text={t.hero.leadKeep}
              delay={380}
              duration={700}
            />{' '}
            <SocialPill
              href={profile.githubUrl}
              icon={<GitHubIcon className="w-3.5 h-3.5" />}
              label="github"
              variant="github"
              tilt={1.8}
            />
            .
            </motion.p>
          </div>

          {/* Primary Call-to-Actions with Magnetic Physics */}
          <motion.div variants={heroItemVariants} className="pt-2 flex flex-wrap items-center gap-4">
            <Magnetic strength={0.3}>
              <button
                type="button"
                onClick={onExploreWorks}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-[#2563eb] to-[#0891b2] dark:from-[#0284c7] dark:to-[#14b8a6] hover:brightness-110 text-white font-hegarty text-sm sm:text-base transition-all duration-200 cursor-pointer shadow-lg shadow-[#0ea5e9]/25 hover:shadow-[#00d9ff]/35 hover:shadow-xl active:scale-95 group"
              >
                <span>{t.hero.exploreWorks}</span>
                <ArrowDown className="w-4 h-4 text-white transition-transform duration-200 group-hover:translate-y-0.5" />
              </button>
            </Magnetic>

            <Magnetic strength={0.25}>
              <a
                href={getMailtoUrl(profile.email)}
                onClick={(e) => handleSmartEmailClick(e, profile.email)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white dark:bg-[#0d1930] hover:bg-[#eaf4ff] hover:dark:bg-[#142544] border border-[#cfe2f5] dark:border-[#243d66] hover:border-[#0ea5e9]/50 dark:hover:border-[#38bdf8]/50 text-[#0c192c] dark:text-[#f0f7ff] font-hegarty text-sm sm:text-base transition-all duration-200 cursor-pointer shadow-xs active:scale-95"
              >
                <span>{t.hero.contactMe}</span>
                <ArrowUpRight className="w-4 h-4 text-[#577399] dark:text-[#8fb0d8]" />
              </a>
            </Magnetic>
          </motion.div>
        </div>

        {/* Right Column: Prominent 3D Tilt Portrait Card */}
        <motion.div variants={heroPhotoVariants} className="shrink-0 relative group">
          <TiltCard maxTilt={8} scale={1.03}>
            <div className="relative">
              {/* Subtle Aurora Glow Ring behind portrait */}
              <div className="absolute -inset-1.5 bg-gradient-to-tr from-[#2563eb]/45 via-[#00d9ff]/35 to-[#2dd4bf]/45 rounded-[28px] sm:rounded-[36px] blur-sm opacity-70 group-hover:opacity-100 transition-opacity duration-500" />

              {/* Main Portrait Frame */}
              <div className="relative w-52 h-68 sm:w-64 sm:h-80 lg:w-72 lg:h-92 xl:w-80 xl:h-100 rounded-2xl sm:rounded-3xl overflow-hidden border-[3px] border-white dark:border-[#1e355c] shadow-[0_20px_45px_rgba(14,165,233,0.18)] ring-1 ring-[#0ea5e9]/15 dark:ring-white/10 bg-[#eaf4ff] dark:bg-[#091224] transition-colors">
                <picture className="block w-full h-full">
                  <source srcSet="/profile.webp" type="image/webp" />
                  <img
                    src="/profile.jpg"
                    alt={profile.name}
                    className="w-full h-full object-cover object-top saturate-[0.92] transition-transform duration-700 group-hover:scale-105"
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                  />
                </picture>

                {/* Soft edge-only radial dusk vignette so portrait edges blend cleanly into dark Aurora cards */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_52%,rgba(12,25,44,0.2)_85%,rgba(8,16,32,0.44)_100%)] dark:bg-[radial-gradient(ellipse_at_50%_40%,transparent_50%,rgba(8,16,32,0.42)_84%,rgba(5,9,20,0.78)_100%)]"
                />

                {/* Bottom Floating Identity Chip */}
                <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 p-3 rounded-xl bg-white/95 dark:bg-[#0a1324]/95 sm:backdrop-blur-md border border-[#cfe2f5] dark:border-[#1e355c] shadow-sm flex items-center justify-between transition-colors">
                  <div className="font-space text-xs font-bold text-[#0c192c] dark:text-[#f0f7ff] leading-tight">
                    <div>{profile.location}</div>
                    <div className="text-[10px] font-normal text-[#577399] dark:text-[#8fb0d8]">
                      Universitas Gunadarma
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TiltCard>
        </motion.div>
      </motion.div>
      </div>
    </section>
  );
};
